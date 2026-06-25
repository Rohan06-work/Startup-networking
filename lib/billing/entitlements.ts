import type { BillingTier } from "@/lib/launch/types";

export type EntitlementFeature =
  | "networking"
  | "advanced_analytics"
  | "premium_intros"
  | "recruiter_workflows";

export interface PlanEntitlements {
  dailyMessages: number;
  aiQueries: number;
  jobPosts: number;
  advancedAnalytics: boolean;
  premiumIntros: boolean;
  recruiterWorkflows: boolean;
}

const ENTITLEMENTS: Record<BillingTier, PlanEntitlements> = {
  builder: {
    dailyMessages: 5,
    aiQueries: 3,
    jobPosts: 0,
    advancedAnalytics: false,
    premiumIntros: false,
    recruiterWorkflows: false,
  },
  founder: {
    dailyMessages: -1,
    aiQueries: -1,
    jobPosts: -1,
    advancedAnalytics: true,
    premiumIntros: true,
    recruiterWorkflows: false,
  },
  recruiter: {
    dailyMessages: -1,
    aiQueries: -1,
    jobPosts: -1,
    advancedAnalytics: true,
    premiumIntros: true,
    recruiterWorkflows: true,
  },
};

export function getPlanEntitlements(tier: BillingTier): PlanEntitlements {
  return ENTITLEMENTS[tier];
}

export function canUseFeature(
  tier: BillingTier,
  feature: EntitlementFeature,
): boolean {
  if (feature === "networking") return true;
  const plan = getPlanEntitlements(tier);
  if (feature === "advanced_analytics") return plan.advancedAnalytics;
  if (feature === "premium_intros") return plan.premiumIntros;
  return plan.recruiterWorkflows;
}

export function normalizeSubscriptionTier(
  requestedTier: BillingTier,
  subscriptionStatus: string | null,
): BillingTier {
  if (
    subscriptionStatus === "active" ||
    subscriptionStatus === "trialing"
  ) {
    return requestedTier;
  }
  return "builder";
}
