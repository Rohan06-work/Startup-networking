"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { calculateVerificationSignals } from "@/lib/launch/verification";
import { getProfileCompletion } from "@/lib/launch/policies";
import { hydrateProfileContacts } from "@/lib/profile/contact-methods";
import { isFeatureEnabled } from "@/lib/launch/feature-flags";

const reportSchema = z.object({
  targetType: z.enum(["profile", "startup", "job", "post", "comment", "message", "event"]),
  targetId: z.string().uuid(),
  reason: z.enum(["spam", "harassment", "fraud", "impersonation", "unsafe", "other"]),
  details: z.string().trim().max(2000).optional(),
});

export async function requestVerification() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required" };
  if (!(await isFeatureEnabled("verification_badges"))) {
    return { error: "Verification requests are temporarily unavailable" };
  }

  const limit = await checkRateLimit(`verification:${user.id}`, 2, 86_400);
  if (!limit.success) return { error: limit.error };

  const [{ data: profile }, { count: startupCount }, { count: tagsCount }] =
    await Promise.all([
      (supabase as any)
        .from("profiles")
        .select("*, contact_methods:profile_contact_methods(method, value, visibility)")
        .eq("id", user.id)
        .single(),
      supabase
        .from("startups")
        .select("id", { count: "exact", head: true })
        .eq("owner_id", user.id),
      supabase
        .from("profile_tags")
        .select("tag_id", { count: "exact", head: true })
        .eq("profile_id", user.id),
    ]);
  if (!profile) return { error: "Profile not found" };
  const hydratedProfile = hydrateProfileContacts(profile);

  const completion = getProfileCompletion({
    role: hydratedProfile.role,
    onboarding_goal: hydratedProfile.onboarding_goal,
    bio: hydratedProfile.bio,
    location: hydratedProfile.location,
    avatar_url: hydratedProfile.avatar_url,
    linkedin_url: hydratedProfile.linkedin_url,
    github_url: hydratedProfile.github_url,
    website: hydratedProfile.website,
    tagsCount: tagsCount ?? 0,
    startupCount: startupCount ?? 0,
  });
  const signals = calculateVerificationSignals({
    emailVerified: Boolean(user.email_confirmed_at),
    githubConnected: Boolean(hydratedProfile.github_url),
    websitePresent: Boolean(hydratedProfile.website),
    startupComplete: hydratedProfile.role !== "founder" || (startupCount ?? 0) > 0,
    profileComplete: completion.percent >= 75,
  });
  if (!signals.eligibleForReview) {
    return {
      error:
        "Add enough trust signals first: verified email plus a completed profile, GitHub, website, or startup.",
    };
  }

  const client = supabase as any;
  const { error: insertError } = await client.from("verification_reviews").insert({
    profile_id: user.id,
    status: "pending",
    evidence: { signals: signals.signals, score: signals.score },
  });
  if (insertError?.code === "23505") {
    return { error: "A verification review is already pending" };
  }
  if (insertError) return { error: "Unable to request verification" };

  await client
    .from("profiles")
    .update({
      verification_status: "pending",
      verification_score: signals.score,
    })
    .eq("id", user.id);

  revalidatePath("/dashboard/settings");
  return { success: true };
}

export async function reportContent(input: {
  targetType: "profile" | "startup" | "job" | "post" | "comment" | "message" | "event";
  targetId: string;
  reason: "spam" | "harassment" | "fraud" | "impersonation" | "unsafe" | "other";
  details?: string;
}) {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.errors[0].message };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required" };

  const limit = await checkRateLimit(`report:${user.id}`, 10, 3_600);
  if (!limit.success) return { error: limit.error };

  const { error } = await (supabase as any).from("moderation_reports").insert({
    reporter_id: user.id,
    target_type: parsed.data.targetType,
    target_id: parsed.data.targetId,
    reason: parsed.data.reason,
    details: parsed.data.details || null,
  });
  if (error?.code === "23505") return { error: "You already reported this item" };
  if (error) return { error: "Unable to submit report" };
  return { success: true };
}

export async function toggleBlockProfile(profileId: string) {
  const parsed = z.string().uuid().safeParse(profileId);
  if (!parsed.success) return { error: "Invalid profile" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required" };
  if (user.id === parsed.data) return { error: "You cannot block yourself" };

  const client = supabase as any;
  const { data: existing } = await client
    .from("profile_blocks")
    .select("blocked_id")
    .eq("blocker_id", user.id)
    .eq("blocked_id", parsed.data)
    .maybeSingle();

  if (existing) {
    const { error } = await client
      .from("profile_blocks")
      .delete()
      .eq("blocker_id", user.id)
      .eq("blocked_id", parsed.data);
    if (error) return { error: "Unable to unblock profile" };
    revalidatePath("/dashboard/founders");
    return { blocked: false };
  }

  const { error } = await client.from("profile_blocks").insert({
    blocker_id: user.id,
    blocked_id: parsed.data,
  });
  if (error) return { error: "Unable to block profile" };
  revalidatePath("/dashboard/founders");
  return { blocked: true };
}
