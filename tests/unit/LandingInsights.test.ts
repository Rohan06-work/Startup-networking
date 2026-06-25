import { describe, expect, it } from "vitest";
import { buildLandingSnapshot } from "@/lib/marketing/landing-insights";

describe("buildLandingSnapshot", () => {
  it("normalizes missing counts to zero", () => {
    expect(buildLandingSnapshot({})).toMatchObject({
      founders: 0,
      startups: 0,
      jobs: 0,
      community: 0,
      featuredStartups: 0,
      marketplaceScore: 0,
      status: "early",
    });
  });

  it("identifies the strongest marketplace signal", () => {
    expect(
      buildLandingSnapshot({
        founders: 12,
        startups: 4,
        jobs: 30,
        community: 40,
        featuredStartups: 3,
      }).strongestSignal,
    ).toBe("jobs");

    expect(
      buildLandingSnapshot({
        founders: 10,
        startups: 12,
        jobs: 2,
        community: 20,
      }).strongestSignal,
    ).toBe("startups");
  });
});
