import { describe, expect, it } from "vitest";
import {
  calculateVerificationSignals,
  verificationStatusFromReview,
} from "@/lib/launch/verification";
import {
  canUseFeature,
  getPlanEntitlements,
  normalizeSubscriptionTier,
} from "@/lib/billing/entitlements";

describe("verification signals", () => {
  it("scores layered account and ownership signals", () => {
    const result = calculateVerificationSignals({
      emailVerified: true,
      githubConnected: true,
      websitePresent: true,
      startupComplete: true,
      profileComplete: true,
    });

    expect(result.score).toBe(100);
    expect(result.eligibleForReview).toBe(true);
    expect(result.signals).toContain("email");
  });

  it("does not grant trusted status without admin approval", () => {
    expect(verificationStatusFromReview("pending")).toBe("pending");
    expect(verificationStatusFromReview("approved")).toBe("trusted");
    expect(verificationStatusFromReview("rejected")).toBe("rejected");
  });
});

describe("billing entitlements", () => {
  it("keeps core networking available on the free plan", () => {
    expect(canUseFeature("builder", "networking")).toBe(true);
    expect(canUseFeature("builder", "advanced_analytics")).toBe(false);
  });

  it("unlocks recruiter workflows only for recruiter accounts", () => {
    expect(canUseFeature("founder", "recruiter_workflows")).toBe(false);
    expect(canUseFeature("recruiter", "recruiter_workflows")).toBe(true);
  });

  it("downgrades inactive subscriptions to builder", () => {
    expect(normalizeSubscriptionTier("founder", "past_due")).toBe("builder");
    expect(normalizeSubscriptionTier("recruiter", "active")).toBe("recruiter");
  });

  it("provides stable usage limits for each plan", () => {
    expect(getPlanEntitlements("builder").dailyMessages).toBe(5);
    expect(getPlanEntitlements("founder").jobPosts).toBe(-1);
  });
});
