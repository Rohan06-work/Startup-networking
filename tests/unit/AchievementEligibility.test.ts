import { describe, expect, it } from "vitest";
import { getEligibleAchievements } from "@/lib/launch/achievements";

describe("achievement eligibility", () => {
  it("awards constructive milestones once", () => {
    expect(
      getEligibleAchievements(
        {
          verificationTrusted: true,
          acceptedConnections: 1,
          jobsPosted: 1,
          applicationsSubmitted: 1,
          eventsAttended: 1,
        },
        ["first_connection"],
      ),
    ).toEqual([
      "verified_profile",
      "first_job",
      "first_application",
      "first_event",
    ]);
  });

  it("does not award achievements for raw post volume or spend", () => {
    expect(
      getEligibleAchievements(
        {
          verificationTrusted: false,
          acceptedConnections: 0,
          jobsPosted: 0,
          applicationsSubmitted: 0,
          eventsAttended: 0,
        },
        [],
      ),
    ).toEqual([]);
  });
});
