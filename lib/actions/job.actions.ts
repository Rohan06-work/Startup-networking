"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { jobSchema, applicationSchema } from "@/lib/validations/schemas";
import type { ActionResult } from "@/types/app.types";

export async function createJob(
  startupId: string,
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  // Verify ownership
  const { data: startup } = await supabase
    .from("startups")
    .select("id")
    .eq("id", startupId)
    .eq("owner_id", user.id)
    .single();

  if (!startup) return { data: null, error: "Not authorized" };

  const raw = Object.fromEntries(formData.entries());
  const parsed = jobSchema.safeParse({
    ...raw,
    is_remote: raw.is_remote === "true",
    tag_ids: formData.getAll("tag_ids"),
  });

  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  const { data: job, error } = await supabase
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
    })
    .select("id")
    .single();

  if (error) return { data: null, error: error.message };

  if (parsed.data.tag_ids?.length) {
    await supabase.from("job_tags").insert(
      parsed.data.tag_ids.map((tag_id) => ({ job_id: job.id, tag_id }))
    );
  }

  revalidatePath("/jobs");
  return { data: { id: job.id }, error: null };
}

export async function applyToJob(
  jobId: string,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  // Check already applied
  const { data: existing } = await supabase
    .from("applications")
    .select("id")
    .eq("job_id", jobId)
    .eq("applicant_id", user.id)
    .maybeSingle();

  if (existing) return { data: null, error: "You have already applied" };

  const raw = Object.fromEntries(formData.entries());
  const parsed = applicationSchema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  const { error } = await supabase.from("applications").insert({
    job_id: jobId,
    applicant_id: user.id,
    cover_letter: parsed.data.cover_letter,
    resume_url: parsed.data.resume_url || null,
    status: "pending",
  });

  if (error) return { data: null, error: error.message };

  // Create notification for job poster
  const { data: job } = await supabase
    .from("jobs")
    .select("startup_id, title, startup:startups!startup_id(owner_id)")
    .eq("id", jobId)
    .single();

  if (job) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, username, avatar_url")
      .eq("id", user.id)
      .single();

    const ownerId = (job.startup as { owner_id: string })?.owner_id;
    if (ownerId && ownerId !== user.id) {
      await supabase.from("notifications").insert({
        recipient_id: ownerId,
        type: "job_application",
        payload: {
          actor_name: profile?.full_name,
          actor_username: profile?.username,
          actor_avatar: profile?.avatar_url,
          job_title: job.title,
          job_id: jobId,
        },
      });
    }
  }

  revalidatePath(`/jobs/${jobId}`);
  return { data: undefined, error: null };
}

export async function updateApplicationStatus(
  applicationId: string,
  status: "reviewing" | "accepted" | "rejected"
): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { data: app } = await supabase
    .from("applications")
    .select("id, applicant_id, job_id, job:jobs!job_id(title, startup:startups!startup_id(owner_id))")
    .eq("id", applicationId)
    .single();

  if (!app) return { data: null, error: "Application not found" };

  const ownerId = ((app.job as { startup: { owner_id: string } })?.startup?.owner_id);
  if (ownerId !== user.id) return { data: null, error: "Not authorized" };

  await supabase
    .from("applications")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", applicationId);

  await supabase.from("notifications").insert({
    recipient_id: app.applicant_id,
    type: "application_update",
    payload: {
      job_title: (app.job as { title: string })?.title,
      job_id: app.job_id,
      status,
    },
  });

  revalidatePath(`/jobs/${app.job_id}`);
  return { data: undefined, error: null };
}
