export type EducationPedigreeTier = "tier1plus" | "tier1" | "tier2";

export interface CutshortProfileSignals {
  educationPedigree: {
    tier: EducationPedigreeTier;
    label: string; // e.g. "IIT Delhi / BITS Pilani"
  };
  workQuality: "high" | "medium" | "standard";
  startupExperience: "funded_startup" | "bootstrapped" | "early_stage" | "enterprise";
  entrepreneurship: "founder" | "early_employee" | "operator";
  jobTenure: "stable" | "moderate" | "short_tenure";
  velocityPercentile?: number; // e.g. 95 (Top 5% velocity)
}

export interface CandidateNoticePeriod {
  status: "immediate" | "15_days" | "30_days" | "60_days";
  days: number;
  label: string;
  hasOfferInHand?: boolean;
  currentCtc?: string; // e.g. "$140,000" or "₹24 LPA"
  expectedCtc?: string; // e.g. "$165,000" or "₹32 LPA"
  equityMinPercent?: number; // e.g. 0.5%
}

export interface TrustScoreBreakdown {
  overallScore: number; // 300 to 900 scale
  tier: "elite" | "high" | "moderate" | "low"; // elite: >800, high: 700-799, moderate: 600-699
  showUpRatePercent: number; // e.g. 98%
  responseSpeedHours: number; // e.g. 2.4 hrs
  verifiedNoticePeriod: boolean;
  offerIntegrityScore: number; // 1-100
}

/**
 * Computes a standardized Cutshort-style Trust Score (300-900)
 */
export function calculateTrustScore(params: {
  showUpRate?: number;
  responseSpeedHours?: number;
  verifiedGithub?: boolean;
  verifiedEmail?: boolean;
  tenureYears?: number;
}): TrustScoreBreakdown {
  let score = 550; // base score

  if (params.verifiedEmail) score += 50;
  if (params.verifiedGithub) score += 70;
  
  const showUp = params.showUpRate ?? 95;
  if (showUp >= 95) score += 100;
  else if (showUp >= 85) score += 50;
  else score -= 80;

  const responseHours = params.responseSpeedHours ?? 6;
  if (responseHours <= 6) score += 80;
  else if (responseHours <= 24) score += 40;
  else score -= 40;

  const tenure = params.tenureYears ?? 2;
  if (tenure >= 2.5) score += 50;
  else if (tenure >= 1.5) score += 20;

  const boundedScore = Math.max(300, Math.min(900, Math.round(score)));
  
  let tier: "elite" | "high" | "moderate" | "low" = "moderate";
  if (boundedScore >= 780) tier = "elite";
  else if (boundedScore >= 680) tier = "high";
  else if (boundedScore < 550) tier = "low";

  return {
    overallScore: boundedScore,
    tier,
    showUpRatePercent: showUp,
    responseSpeedHours: responseHours,
    verifiedNoticePeriod: true,
    offerIntegrityScore: Math.round((boundedScore / 900) * 100),
  };
}
