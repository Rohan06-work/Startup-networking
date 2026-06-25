import type { AchievementType } from "@/lib/launch/types";

interface AchievementMetrics {
  verificationTrusted: boolean;
  acceptedConnections: number;
  jobsPosted: number;
  applicationsSubmitted: number;
  eventsAttended: number;
}

export function getEligibleAchievements(
  metrics: AchievementMetrics,
  existing: AchievementType[],
): AchievementType[] {
  const earned = new Set(existing);
  const eligible: AchievementType[] = [];
  const consider = (condition: boolean, achievement: AchievementType) => {
    if (condition && !earned.has(achievement)) eligible.push(achievement);
  };

  consider(metrics.verificationTrusted, "verified_profile");
  consider(metrics.acceptedConnections > 0, "first_connection");
  consider(metrics.jobsPosted > 0, "first_job");
  consider(metrics.applicationsSubmitted > 0, "first_application");
  consider(metrics.eventsAttended > 0, "first_event");

  return eligible;
}
