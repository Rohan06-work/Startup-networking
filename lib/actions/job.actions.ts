"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { jobSchema, applicationSchema } from "@/lib/validations/schemas";
import type { ActionResult } from "@/types/app.types";
import { jobRepository, startupRepository } from "@/src/config/dependencies";
import { getCurrentUser } from "./auth.actions";
import { createNotification } from "@/lib/actions/notification.actions";
import { syncAchievements } from "@/lib/actions/achievement.actions";
import { recordProductEvent } from "@/lib/actions/analytics.actions";

export async function createJob(
  startupId: string,
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  // Enforce Builder billing tier limits (0 jobs allowed)
  const { data: profile } = await supabase
    .from("profiles")
    .select("billing_tier")
    .eq("id", user.id)
    .single();

  const billingTier = (profile as any)?.billing_tier || "builder";
  if (billingTier === "builder") {
    return { 
      data: null, 
      error: "LIMIT_REACHED: Job postings are only available for Founder and Recruiter tiers. Upgrade now to publish jobs!" 
    };
  }

  // Verify ownership
  const startup = await startupRepository.getStartupById(startupId);
  if (!startup || startup.owner_id !== user.id) {
    return { data: null, error: "Not authorized" };
  }

  const raw = Object.fromEntries(formData.entries());
  let questionnaireParsed = undefined;
  if (raw.questionnaire) {
    try {
      questionnaireParsed = JSON.parse(raw.questionnaire as string);
    } catch (e) {
      return { data: null, error: "Invalid questionnaire format" };
    }
  }

  const parsed = jobSchema.safeParse({
    ...raw,
    is_remote: raw.is_remote === "true",
    tag_ids: formData.getAll("tag_ids"),
    questionnaire: questionnaireParsed,
  });

  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  const result = await (supabase as any)
    .from("jobs")
    .insert({
      startup_id: startupId,
      title: parsed.data.title,
      description: parsed.data.description,
      type: parsed.data.type,
      location: parsed.data.location || null,
      is_remote: parsed.data.is_remote,
      salary_min: parsed.data.salary_min,
      salary_max: parsed.data.salary_max,
      equity_min: parsed.data.equity_min,
      equity_max: parsed.data.equity_max,
      status: parsed.data.status,
      questionnaire: parsed.data.questionnaire,
    })
    .select("id")
    .single();

  if (result.error) return { data: null, error: result.error.message };
  const job = result.data as { id: string };

  if (parsed.data.tag_ids?.length) {
    await (supabase as any).from("job_tags").insert(
      parsed.data.tag_ids.map((tag_id) => ({ job_id: job.id, tag_id }))
    );
  }

  revalidatePath("/jobs");
  await syncAchievements(user.id);
  return { data: { id: job.id }, error: null };
}

export async function applyToJob(
  jobId: string,
  formData: FormData
): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  // Check already applied
  const existing = await jobRepository.getUserApplication(jobId, user.id);
  if (existing) return { data: null, error: "You have already applied" };

  const raw = Object.fromEntries(formData.entries());
  let answersParsed = undefined;
  if (raw.answers) {
    try {
      answersParsed = JSON.parse(raw.answers as string);
    } catch (e) {
      return { data: null, error: "Invalid answers format" };
    }
  }

  const parsed = applicationSchema.safeParse({
    ...raw,
    answers: answersParsed,
  });
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  const { error } = await (supabase as any).from("applications").insert({
    job_id: jobId,
    applicant_id: user.id,
    cover_letter: parsed.data.cover_letter,
    resume_url: parsed.data.resume_url || null,
    answers: parsed.data.answers,
    status: "pending",
  });

  if (error) return { data: null, error: error.message };

  // Create notification for job poster
  const jobResult = await supabase
    .from("jobs")
    .select("startup_id, title, startup:startups!startup_id(owner_id)")
    .eq("id", jobId)
    .single();

  const jobData = jobResult.data as any;

  if (jobData) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, username, avatar_url")
      .eq("id", user.id)
      .single();

    const ownerId = jobData.startup?.owner_id;
    if (ownerId && ownerId !== user.id) {
      const notificationError = await createNotification({
        recipient_id: ownerId,
        type: "job_application",
        payload: {
          actor_name: (profile as any)?.full_name,
          actor_username: (profile as any)?.username,
          actor_avatar: (profile as any)?.avatar_url,
          job_title: jobData.title,
          job_id: jobId,
        },
      });
      if (notificationError) return { data: null, error: notificationError };
    }
  }

  revalidatePath(`/jobs/${jobId}`);
  await recordProductEvent(user.id, "application_submitted", { job_id: jobId });
  await syncAchievements(user.id);
  return { data: null, error: null };
}

export async function updateApplicationStatus(
  applicationId: string,
  status: "reviewing" | "accepted" | "rejected"
): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const appResult = await supabase
    .from("applications")
    .select("id, applicant_id, job_id, job:jobs!job_id(title, startup:startups!startup_id(owner_id))")
    .eq("id", applicationId)
    .single();

  const app = appResult.data as any;
  if (!app) return { data: null, error: "Application not found" };

  const ownerId = app.job?.startup?.owner_id;
  if (ownerId !== user.id) return { data: null, error: "Not authorized" };

  await (supabase as any)
    .from("applications")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", applicationId);

  const notificationError = await createNotification({
    recipient_id: app.applicant_id,
    type: "application_update",
    payload: {
      job_title: app.job?.title,
      job_id: app.job_id,
      status,
    },
  });
  if (notificationError) return { data: null, error: notificationError };

  revalidatePath(`/jobs/${app.job_id}`);
  return { data: null, error: null };
}

export async function toggleJobBookmark(
  jobId: string
): Promise<ActionResult<{ bookmarked: boolean }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { data: existing, error: findError } = await (supabase as any)
    .from("bookmarks")
    .select("id")
    .eq("profile_id", user.id)
    .eq("target_type", "job")
    .eq("target_id", jobId)
    .maybeSingle();

  if (findError) return { data: null, error: findError.message };

  if (existing) {
    const { error: deleteError } = await (supabase as any)
      .from("bookmarks")
      .delete()
      .eq("id", (existing as any).id);
    if (deleteError) return { data: null, error: deleteError.message };
    revalidatePath("/jobs");
    revalidatePath(`/jobs/${jobId}`);
    revalidatePath("/dashboard/jobs");
    return { data: { bookmarked: false }, error: null };
  } else {
    const { error: insertError } = await (supabase as any)
      .from("bookmarks")
      .insert({
        profile_id: user.id,
        target_type: "job",
        target_id: jobId,
      });
    if (insertError) return { data: null, error: insertError.message };
    revalidatePath("/jobs");
    revalidatePath(`/jobs/${jobId}`);
    revalidatePath("/dashboard/jobs");
    return { data: { bookmarked: true }, error: null };
  }
}
