"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/app.types";
import { syncAchievements } from "@/lib/actions/achievement.actions";

function isAdminEmail(email: string | null | undefined): boolean {
  const normalizeEmail = (value: string) => {
    const normalized = value.trim().toLowerCase();
    const [local, domain] = normalized.split("@");
    if (!local || !domain) return normalized;
    if (domain === "gmail.com" || domain === "googlemail.com") {
      const localNoPlus = local.split("+")[0].replace(/\./g, "");
      return `${localNoPlus}@gmail.com`;
    }
    return normalized;
  };

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((value) => normalizeEmail(value))
    .filter(Boolean);
  const normalizedUser = normalizeEmail(email || "");
  return adminEmails.length > 0 && adminEmails.includes(normalizedUser);
}

async function assertAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminEmail(user.email)) {
    return { supabase, error: "Admin access required" };
  }

  return { supabase, error: null };
}

export async function setStartupPublished(
  startupId: string,
  isPublished: boolean
): Promise<ActionResult<{ startupId: string; isPublished: boolean }>> {
  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };

  const { error: updateError } = await (supabase as any)
    .from("startups")
    .update({ is_published: isPublished, updated_at: new Date().toISOString() })
    .eq("id", startupId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/startups");
  revalidatePath("/startups");
  return { data: { startupId, isPublished }, error: null };
}

export async function setJobStatus(
  jobId: string,
  status: "draft" | "open" | "closed"
): Promise<ActionResult<{ jobId: string; status: "draft" | "open" | "closed" }>> {
  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };

  const { error: updateError } = await (supabase as any)
    .from("jobs")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", jobId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/jobs");
  revalidatePath("/jobs");
  return { data: { jobId, status }, error: null };
}

export async function setUserRole(
  profileId: string,
  role: "founder" | "investor" | "candidate"
): Promise<ActionResult<{ profileId: string; role: "founder" | "investor" | "candidate" }>> {
  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };

  const { error: updateError } = await (supabase as any)
    .from("profiles")
    .update({ role, updated_at: new Date().toISOString() })
    .eq("id", profileId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/founders");
  revalidatePath("/founders");
  return { data: { profileId, role }, error: null };
}

export async function setUserOpenToConnect(
  profileId: string,
  openToConnect: boolean
): Promise<ActionResult<{ profileId: string; openToConnect: boolean }>> {
  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };

  const { error: updateError } = await (supabase as any)
    .from("profiles")
    .update({ open_to_connect: openToConnect, updated_at: new Date().toISOString() })
    .eq("id", profileId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/founders");
  revalidatePath("/founders");
  return { data: { profileId, openToConnect }, error: null };
}

export async function setUserBillingTier(
  profileId: string,
  billingTier: "builder" | "founder" | "recruiter"
): Promise<ActionResult<{ profileId: string; billingTier: "builder" | "founder" | "recruiter" }>> {
  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };

  const adminClient = (await createAdminClient()) as any;
  const { error: updateError } = await adminClient
    .from("profiles")
    .update({ billing_tier: billingTier, updated_at: new Date().toISOString() })
    .eq("id", profileId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/founders");
  revalidatePath("/founders");
  return { data: { profileId, billingTier }, error: null };
}

export async function reviewVerification(
  reviewId: string,
  profileId: string,
  decision: "approved" | "rejected",
  reason?: string,
): Promise<ActionResult<{ profileId: string; decision: "approved" | "rejected" }>> {
  const parsedReviewId = reviewId.match(/^[0-9a-f-]{36}$/i);
  const parsedProfileId = profileId.match(/^[0-9a-f-]{36}$/i);
  if (!parsedReviewId || !parsedProfileId) {
    return { data: null, error: "Invalid review" };
  }

  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const admin = (await createAdminClient()) as any;
  const reviewedAt = new Date().toISOString();

  const { error: reviewError } = await admin
    .from("verification_reviews")
    .update({
      status: decision,
      reason: reason?.slice(0, 1000) || null,
      reviewed_by: user!.id,
      reviewed_at: reviewedAt,
      updated_at: reviewedAt,
    })
    .eq("id", reviewId)
    .eq("profile_id", profileId)
    .eq("status", "pending");
  if (reviewError) return { data: null, error: "Unable to update review" };

  const { error: profileError } = await admin
    .from("profiles")
    .update({
      verification_status: decision === "approved" ? "trusted" : "rejected",
      updated_at: reviewedAt,
    })
    .eq("id", profileId);
  if (profileError) return { data: null, error: "Unable to update profile" };

  await admin.from("moderation_audit_log").insert({
    actor_id: user!.id,
    action: `verification_${decision}`,
    target_type: "profile",
    target_id: profileId,
    metadata: { review_id: reviewId },
  });
  if (decision === "approved") await syncAchievements(profileId);

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/founders");
  return { data: { profileId, decision }, error: null };
}

export async function resolveModerationReport(
  reportId: string,
  decision: "resolved" | "dismissed",
  note?: string,
): Promise<ActionResult<{ reportId: string; decision: "resolved" | "dismissed" }>> {
  if (!reportId.match(/^[0-9a-f-]{36}$/i)) {
    return { data: null, error: "Invalid report" };
  }

  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const admin = (await createAdminClient()) as any;
  const reviewedAt = new Date().toISOString();
  const { data: report, error: reportError } = await admin
    .from("moderation_reports")
    .update({
      status: decision,
      resolution_note: note?.slice(0, 1000) || null,
      reviewed_by: user!.id,
      reviewed_at: reviewedAt,
    })
    .eq("id", reportId)
    .in("status", ["open", "reviewing"])
    .select("target_type, target_id")
    .single();
  if (reportError) return { data: null, error: "Unable to resolve report" };

  if (decision === "resolved") {
    if (report.target_type === "post") {
      await admin.from("posts").delete().eq("id", report.target_id);
      revalidatePath("/dashboard/feed");
      revalidatePath("/dashboard");
    } else if (report.target_type === "comment") {
      await admin.from("comments").delete().eq("id", report.target_id);
      revalidatePath("/dashboard/feed");
    } else if (report.target_type === "profile") {
      await admin
        .from("profiles")
        .update({
          verification_status: "rejected",
          updated_at: reviewedAt,
        })
        .eq("id", report.target_id);
      revalidatePath("/dashboard/founders");
      revalidatePath("/founders");
    } else if (report.target_type === "job") {
      await admin
        .from("jobs")
        .update({
          status: "closed",
          updated_at: reviewedAt,
        })
        .eq("id", report.target_id);
      revalidatePath("/dashboard/jobs");
      revalidatePath("/jobs");
    } else if (report.target_type === "startup") {
      await admin
        .from("startups")
        .update({
          is_published: false,
          updated_at: reviewedAt,
        })
        .eq("id", report.target_id);
      revalidatePath("/dashboard/startups");
      revalidatePath("/startups");
    } else if (report.target_type === "event") {
      await admin
        .from("events")
        .update({
          status: "cancelled",
          updated_at: reviewedAt,
        })
        .eq("id", report.target_id);
      revalidatePath("/dashboard/events");
      revalidatePath("/events");
    }
  }

  await admin.from("moderation_audit_log").insert({
    actor_id: user!.id,
    action: `report_${decision}`,
    target_type: report.target_type,
    target_id: report.target_id,
    metadata: { report_id: reportId },
  });

  revalidatePath("/dashboard/admin");
  return { data: { reportId, decision }, error: null };
}

export async function toggleFeatureFlag(
  key: string,
  enabled: boolean
): Promise<ActionResult<{ key: string; enabled: boolean }>> {
  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };

  const { error: updateError } = await (supabase as any)
    .from("feature_flags")
    .update({ enabled, updated_at: new Date().toISOString() })
    .eq("key", key);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  return { data: { key, enabled }, error: null };
}

export async function updateUserSubscriptionDetails(
  profileId: string,
  updates: {
    billing_tier: "builder" | "founder" | "recruiter";
    subscription_status: string;
    stripe_customer_id: string;
    stripe_subscription_id: string;
  }
): Promise<ActionResult<{ profileId: string }>> {
  if (!profileId.match(/^[0-9a-f-]{36}$/i)) {
    return { data: null, error: "Invalid profile ID" };
  }

  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };

  const { data: { user: adminUser } } = await supabase.auth.getUser();
  const adminClient = (await createAdminClient()) as any;

  const { error: updateError } = await adminClient
    .from("profiles")
    .update({
      billing_tier: updates.billing_tier,
      subscription_status: updates.subscription_status || null,
      stripe_customer_id: updates.stripe_customer_id || null,
      stripe_subscription_id: updates.stripe_subscription_id || null,
      updated_at: new Date().toISOString()
    })
    .eq("id", profileId);

  if (updateError) return { data: null, error: updateError.message };

  // Log in moderation audit log
  await adminClient.from("moderation_audit_log").insert({
    actor_id: adminUser?.id || null,
    action: updates.subscription_status === "gifted" || updates.subscription_status === "lifetime" ? "subscription_giveaway" : "subscription_update",
    target_type: "profile",
    target_id: profileId,
    metadata: {
      billing_tier: updates.billing_tier,
      subscription_status: updates.subscription_status,
      stripe_customer_id: updates.stripe_customer_id,
      stripe_subscription_id: updates.stripe_subscription_id
    }
  });

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/founders");
  revalidatePath("/founders");
  return { data: { profileId }, error: null };
}

export async function reportSystemIssue(
  title: string,
  description: string,
  severity: "low" | "medium" | "high" | "critical"
): Promise<ActionResult<{ issueId: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: "Must be logged in to report an issue" };
  }

  const { data, error } = await supabase
    .from("system_issues")
    .insert({
      reporter_id: user.id,
      title: title.slice(0, 200),
      description: description.slice(0, 5000),
      severity,
      status: "open"
    })
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  revalidatePath("/dashboard/admin");
  return { data: { issueId: data.id }, error: null };
}

export async function updateIssueStatus(
  issueId: string,
  status: "open" | "investigating" | "resolved"
): Promise<ActionResult<{ issueId: string; status: string }>> {
  const { supabase, error: authError } = await assertAdmin();
  if (authError) return { data: null, error: authError };

  const adminClient = (await createAdminClient()) as any;
  const { error } = await adminClient
    .from("system_issues")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", issueId);

  if (error) {
    return { data: null, error: error.message };
  }

  revalidatePath("/dashboard/admin");
  return { data: { issueId, status }, error: null };
}

export async function upsertFeatureFlag(
  key: string,
  description: string,
  enabled: boolean,
): Promise<ActionResult<{ key: string; enabled: boolean }>> {
  const cleanKey = key
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!cleanKey) {
    return { data: null, error: "Feature flag key is required (letters, numbers, underscores)." };
  }

  const { error } = await assertAdmin();
  if (error) return { data: null, error };

  const adminClient = (await createAdminClient()) as any;
  const { error: upsertError } = await adminClient
    .from("feature_flags")
    .upsert(
      {
        key: cleanKey,
        description: description.trim().slice(0, 300) || null,
        enabled,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" },
    );

  if (upsertError) return { data: null, error: upsertError.message };

  revalidatePath("/dashboard/admin");
  return { data: { key: cleanKey, enabled }, error: null };
}

export async function setBountyStatus(
  bountyId: string,
  status: "open" | "closed" | "completed",
): Promise<ActionResult<{ bountyId: string; status: string }>> {
  const { error } = await assertAdmin();
  if (error) return { data: null, error };

  const adminClient = (await createAdminClient()) as any;
  const { error: updateError } = await adminClient
    .from("bounties")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", bountyId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/bounties");
  revalidatePath("/dashboard/challenges");
  revalidatePath("/");
  return { data: { bountyId, status }, error: null };
}

export async function setPartnershipStatus(
  partnershipId: string,
  status: "pending" | "in_discussion" | "accepted" | "declined" | "completed",
): Promise<ActionResult<{ partnershipId: string; status: string }>> {
  const { error } = await assertAdmin();
  if (error) return { data: null, error };

  const adminClient = (await createAdminClient()) as any;
  const { error: updateError } = await adminClient
    .from("startup_partnerships")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", partnershipId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/partnerships");
  return { data: { partnershipId, status }, error: null };
}

export async function setCofounderTrialStatus(
  trialId: string,
  status: string,
): Promise<ActionResult<{ trialId: string; status: string }>> {
  const { error } = await assertAdmin();
  if (error) return { data: null, error };

  const adminClient = (await createAdminClient()) as any;
  const { error: updateError } = await adminClient
    .from("cofounder_trials")
    .update({ status })
    .eq("id", trialId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/sandbox");
  return { data: { trialId, status }, error: null };
}

export async function setPlatformReviewPublished(
  reviewId: string,
  isPublished: boolean,
): Promise<ActionResult<{ reviewId: string; isPublished: boolean }>> {
  const { error } = await assertAdmin();
  if (error) return { data: null, error };

  const adminClient = (await createAdminClient()) as any;
  const { error: updateError } = await adminClient
    .from("platform_reviews")
    .update({ is_published: isPublished, updated_at: new Date().toISOString() })
    .eq("id", reviewId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/");
  return { data: { reviewId, isPublished }, error: null };
}

export async function deletePlatformReview(
  reviewId: string,
): Promise<ActionResult<{ reviewId: string }>> {
  const { error } = await assertAdmin();
  if (error) return { data: null, error };

  const adminClient = (await createAdminClient()) as any;
  const { error: deleteError } = await adminClient
    .from("platform_reviews")
    .delete()
    .eq("id", reviewId);

  if (deleteError) return { data: null, error: deleteError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/");
  return { data: { reviewId }, error: null };
}

export async function setEventStatus(
  eventId: string,
  status: "draft" | "published" | "cancelled" | "completed",
): Promise<ActionResult<{ eventId: string; status: string }>> {
  const { error } = await assertAdmin();
  if (error) return { data: null, error };

  const adminClient = (await createAdminClient()) as any;
  const { error: updateError } = await adminClient
    .from("events")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", eventId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/events");
  revalidatePath("/events");
  return { data: { eventId, status }, error: null };
}

export async function deleteLaunchEntry(
  launchId: string,
): Promise<ActionResult<{ launchId: string }>> {
  const { error } = await assertAdmin();
  if (error) return { data: null, error };

  const adminClient = (await createAdminClient()) as any;
  const { error: deleteError } = await adminClient
    .from("launches")
    .delete()
    .eq("id", launchId);

  if (deleteError) return { data: null, error: deleteError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/launches");
  revalidatePath("/");
  return { data: { launchId }, error: null };
}
