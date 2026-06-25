"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { getEligibleAchievements } from "@/lib/launch/achievements";
import type { AchievementType } from "@/lib/launch/types";
import { isFeatureEnabled } from "@/lib/launch/feature-flags";

export async function syncAchievements(profileId: string) {
  if (!(await isFeatureEnabled("achievements"))) return [];
  const admin = (await createAdminClient()) as any;
  const [
    { data: profile },
    { count: acceptedConnections },
    { data: ownedStartups },
    { count: applicationsSubmitted },
    { count: eventsAttended },
    { data: existingAchievements },
  ] = await Promise.all([
    admin
      .from("profiles")
      .select("verification_status")
      .eq("id", profileId)
      .single(),
    admin
      .from("connections")
      .select("id", { count: "exact", head: true })
      .eq("status", "accepted")
      .or(`requester_id.eq.${profileId},addressee_id.eq.${profileId}`),
    admin.from("startups").select("id").eq("owner_id", profileId),
    admin
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("applicant_id", profileId),
    admin
      .from("event_rsvps")
      .select("event_id", { count: "exact", head: true })
      .eq("profile_id", profileId)
      .in("status", ["going", "attended"]),
    admin
      .from("achievements")
      .select("achievement_type")
      .eq("profile_id", profileId),
  ]);

  const startupIds = (ownedStartups || []).map((startup: any) => startup.id);
  const { count: jobsPosted } =
    startupIds.length > 0
      ? await admin
          .from("jobs")
          .select("id", { count: "exact", head: true })
          .in("startup_id", startupIds)
      : { count: 0 };

  const eligible = getEligibleAchievements(
    {
      verificationTrusted: profile?.verification_status === "trusted",
      acceptedConnections: acceptedConnections ?? 0,
      jobsPosted: jobsPosted ?? 0,
      applicationsSubmitted: applicationsSubmitted ?? 0,
      eventsAttended: eventsAttended ?? 0,
    },
    (existingAchievements || []).map(
      (achievement: any) => achievement.achievement_type as AchievementType,
    ),
  );

  if (eligible.length > 0) {
    await admin.from("achievements").upsert(
      eligible.map((achievementType) => ({
        profile_id: profileId,
        achievement_type: achievementType,
      })),
      { onConflict: "profile_id,achievement_type", ignoreDuplicates: true },
    );
  }

  return eligible;
}
