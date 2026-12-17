export type BillingPlanId = "builder" | "founder" | "recruiter";

export interface PlanDefinition {
  id: BillingPlanId;
  name: string;
  monthlyUsd: number;
  annualUsd: number;
  billingTrialDays: number;
  refundWindowDays: number;
}

export const BILLING_POLICY = {
  refundWindowDays: 14,
  billingTrialDays: 14,
  cofounderTrialAgreementDays: 30,
  refundSummary:
    "All paid subscriptions include a 14-day money-back guarantee on your initial charge and an eligible 14-day billing trial. After the 14-day refund window, fees are non-refundable except where required by law; cancellations take effect at the end of the current billing period.",
} as const;

export const PLAN_CATALOG: Record<BillingPlanId, PlanDefinition> = {
  builder: {
    id: "builder",
    name: "Builder",
    monthlyUsd: 0,
    annualUsd: 0,
    billingTrialDays: 0,
    refundWindowDays: 0,
  },
  founder: {
    id: "founder",
    name: "Founder",
    monthlyUsd: 19,
    annualUsd: 15,
    billingTrialDays: 14,
    refundWindowDays: 14,
  },
  recruiter: {
    id: "recruiter",
    name: "Recruiter / Scale",
    monthlyUsd: 79,
    annualUsd: 59,
    billingTrialDays: 14,
    refundWindowDays: 14,
  },
};
