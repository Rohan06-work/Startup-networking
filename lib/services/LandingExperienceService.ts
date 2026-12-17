import { EquityCalculatorService } from "@/lib/services/EquityCalculatorService";
import {
  LANDING_PERSONAS,
  SYNERGY_MATRIX,
  type CurrencyCode,
  type LandingPersonaId,
  type MatchCandidateSeed,
  type PersonaProfile,
  type SimulatorGoalId,
  type SimulatorRoleId,
  type SimulatorStageId,
  type SynergyRoleId,
} from "@/lib/services/landing-catalogs";

export {
  LANDING_PERSONAS,
  type CurrencyCode,
  type LandingPersonaId,
  type MatchCandidateSeed,
  type PersonaProfile,
  type SimulatorGoalId,
  type SimulatorRoleId,
  type SimulatorStageId,
  type SynergyRoleId,
};

export interface SimulatedMatch {
  id: string;
  name: string;
  stage: string;
  stageKey: SimulatorStageId;
  score: number;
  tags: string[];
  roleNeeded: string;
  goalAffinity: SimulatorGoalId[];
  rationale: string;
  velocitySignal: string;
  introEta: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface TeamSynergyResult {
  score: number;
  tierLabel: "High Catalyst" | "Strong Match" | "Balanced Loop" | "Redundancy Caution";
  title: string;
  analysis: string;
  warning: string;
  missingCapability: string;
  recommendedSplit: string;
  breakdown: {
    execution: number;
    distribution: number;
    complementarity: number;
  };
  actionHref: string;
}

export interface ReadinessAuditInput {
  stage: SimulatorStageId;
  hasTechnicalCoFounder: boolean;
  hasDistributionLead: boolean;
  shipsWeekly: boolean;
  disclosesEquity: boolean;
}

export interface ReadinessAuditResult {
  score: number;
  grade: "Investor Ready" | "High Momentum" | "Building Foundation";
  nextUnlock: string;
  recommendedTool: {
    label: string;
    href: string;
  };
}

export function simulateEcosystemMatches(params: {
  role: SimulatorRoleId;
  goal: SimulatorGoalId;
  stage?: SimulatorStageId | "all";
  candidates?: MatchCandidateSeed[];
}): SimulatedMatch[] {
  const { role, goal, stage = "all", candidates = [] } = params;
  if (candidates.length === 0) return [];

  const scored = candidates.map((seed) => {
    const roleMatch = seed.roles[0] === role ? 6 : seed.roles.includes(role) ? 3 : -8;
    const goalMatch = seed.goalAffinity[0] === goal ? 5 : seed.goalAffinity.includes(goal) ? 2 : -5;
    const stageMatch = stage === "all" ? 0 : seed.stageKey === stage ? 4 : -3;
    const finalScore = Math.max(72, Math.min(99, seed.baseScore + roleMatch + goalMatch + stageMatch));

    const rationaleParts: string[] = [];
    if (seed.roles.includes(role)) rationaleParts.push("Role fit");
    if (seed.goalAffinity.includes(goal)) rationaleParts.push(`Aligned for "${goal}"`);
    if (stage !== "all" && seed.stageKey === stage) rationaleParts.push(`Matches ${stage} stage`);

    const ctaLabel =
      goal === "Hire Early Engineers"
        ? "Inspect Role & Equity"
        : goal === "Raise Seed Capital"
          ? "Preview Deal Signal"
          : goal === "Validate Pitch Idea"
            ? "Run Pitch Check"
            : "Request Warm Intro";

    return {
      id: seed.id,
      name: seed.name,
      stage: seed.stage,
      stageKey: seed.stageKey,
      score: finalScore,
      tags: seed.tags,
      roleNeeded: seed.roleNeeded,
      goalAffinity: seed.goalAffinity,
      rationale: rationaleParts.length > 0 ? rationaleParts.join(" • ") : "High-velocity ecosystem signal",
      velocitySignal: seed.velocitySignal,
      introEta: seed.introEta,
      ctaLabel,
      ctaHref: seed.ctaHref,
    } satisfies SimulatedMatch;
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, 3);
}

export function evaluateTeamSynergy(params: {
  yourRole: SynergyRoleId;
  partnerRole: SynergyRoleId;
}): TeamSynergyResult {
  const { yourRole, partnerRole } = params;
  const cell = SYNERGY_MATRIX[yourRole][partnerRole];

  const score = Math.round(
    cell.complementarity * 0.48 + cell.execution * 0.27 + cell.distribution * 0.25,
  );

  const tierLabel: TeamSynergyResult["tierLabel"] =
    score >= 90
      ? "High Catalyst"
      : score >= 80
        ? "Strong Match"
        : score >= 70
          ? "Balanced Loop"
          : "Redundancy Caution";

  const isSameRole = yourRole === partnerRole;
  const analysis = isSameRole
    ? `Both founders index heavily on the same core lane (${yourRole.toUpperCase()}). Execution depth is strong, but without clear ownership splits you risk leaving ${cell.missingCapability.toLowerCase()} uncovered.`
    : `${cell.title} balances shipping capacity (${cell.execution}/100) with market distribution (${cell.distribution}/100), giving your early team strong resilience against single-lane bottlenecks.`;

  const warning = isSameRole
    ? `Priority risk: ${cell.missingCapability}. Formalize a 30-day co-founder trial with explicit lane boundaries.`
    : `Watchout: As you scale past Seed, proactively close the gap in ${cell.missingCapability}.`;

  return {
    score,
    tierLabel,
    title: cell.title,
    analysis,
    warning,
    missingCapability: cell.missingCapability,
    recommendedSplit: cell.recommendedSplit,
    breakdown: {
      execution: cell.execution,
      distribution: cell.distribution,
      complementarity: cell.complementarity,
    },
    actionHref: `/founders?role=${encodeURIComponent(partnerRole)}&synergy=${score}`,
  };
}

export function formatCompensationBand(
  min: number | null,
  max: number | null,
  currency: CurrencyCode = "USD",
): string {
  if (!min && !max) return "Transparent Band";

  const convert = (usdValue: number) => {
    if (currency === "INR") {
      const inrValue = usdValue >= 500000 ? usdValue : usdValue * 84;
      return `₹${(inrValue / 100000).toFixed(1)}L`;
    }
    if (usdValue >= 1000) {
      return `$${Math.round(usdValue / 1000)}k`;
    }
    return `$${usdValue}`;
  };

  if (min && max) return `${convert(min)} – ${convert(max)}`;
  if (min) return `From ${convert(min)}`;
  if (max) return `Up to ${convert(max)}`;
  return "Transparent Band";
}

export function projectOpportunityPayout(
  equityMin: number | null,
  equityMax: number | null,
  targetValuation = 100_000_000,
  currency: CurrencyCode = "USD",
): { midpointEquity: number; estimatedPayout: number; formattedPayout: string } | null {
  const midpoint =
    equityMin && equityMax
      ? (equityMin + equityMax) / 2
      : equityMin || equityMax || 0;

  if (midpoint <= 0) return null;

  const estimatedPayout = EquityCalculatorService.calculatePayout(
    targetValuation,
    midpoint,
  );

  let formattedPayout: string;
  if (currency === "INR") {
    const inrPayout = estimatedPayout * 83;
    const crores = inrPayout / 10_000_000;
    formattedPayout =
      crores >= 1
        ? `₹${crores.toFixed(2)}Cr`
        : `₹${Math.round(inrPayout / 100_000)}L`;
  } else {
    formattedPayout =
      estimatedPayout >= 1_000_000
        ? `$${(estimatedPayout / 1_000_000).toFixed(2)}M`
        : `$${Math.round(estimatedPayout / 1000)}k`;
  }

  return {
    midpointEquity: Number(midpoint.toFixed(2)),
    estimatedPayout,
    formattedPayout,
  };
}

export function evaluateLandingReadiness(input: ReadinessAuditInput): ReadinessAuditResult {
  let score = 32;
  if (input.hasTechnicalCoFounder) score += 20;
  if (input.hasDistributionLead) score += 20;
  if (input.shipsWeekly) score += 16;
  if (input.disclosesEquity) score += 12;

  const stageBonus: Record<SimulatorStageId, number> = {
    idea: 0,
    "pre-seed": 3,
    seed: 5,
    "series-a": 7,
  };
  score = Math.min(100, score + stageBonus[input.stage]);

  const grade: ReadinessAuditResult["grade"] =
    score >= 82 ? "Investor Ready" : score >= 60 ? "High Momentum" : "Building Foundation";

  let nextUnlock = "Publish a weekly build log to compound investor & talent trust.";
  let recommendedTool = { label: "Start Build Log", href: "/dashboard/build-log" };

  if (!input.hasTechnicalCoFounder || !input.hasDistributionLead) {
    nextUnlock = "Balance your founding team via the Co-Founder Synergy Engine.";
    recommendedTool = { label: "Find Co-Founder Match", href: "/founders" };
  } else if (!input.disclosesEquity) {
    nextUnlock = "Benchmark role equity & salary bands before opening your hiring pipeline.";
    recommendedTool = { label: "Explore Transparent Jobs", href: "/jobs" };
  } else if (input.stage === "pre-seed" || input.stage === "seed") {
    nextUnlock = "Model 18-month hiring burn and dilution in Runway Studio.";
    recommendedTool = { label: "Open Runway Studio", href: "/dashboard/runway" };
  }

  return {
    score,
    grade,
    nextUnlock,
    recommendedTool,
  };
}
