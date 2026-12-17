export interface SignalMatch {
  key: string;
  weight: number;
  score: number | null; // 0..1 when observed, null when missing
  reason?: string;
}

export interface DirectionResult {
  score: number | null;
  coverage: number; // 0..1 fraction of total weight with known signals
  reasons: string[];
}

export interface MatchEligibility {
  aOpen: boolean;
  bOpen: boolean;
  notBlocked: boolean;
}

export interface ReciprocalScore {
  score: number | null; // 0..100 when valid, null when ineligible or insufficient data
  aToB: DirectionResult;
  bToA: DirectionResult;
  status: "scored" | "insufficient_data" | "ineligible";
}

export function scoreDirection(
  signals: SignalMatch[],
  minimumCoverage = 0.5
): DirectionResult {
  const totalWeight = signals.reduce((acc, s) => acc + Math.max(0, s.weight), 0);
  if (totalWeight <= 0) {
    return { score: null, coverage: 0, reasons: ["No matching criteria defined."] };
  }

  let knownWeight = 0;
  let weightedSum = 0;
  const reasons: string[] = [];

  for (const sig of signals) {
    const w = Math.max(0, sig.weight);
    if (sig.score == null || w === 0) continue;
    const clamped = Math.max(0, Math.min(1, sig.score));
    knownWeight += w;
    weightedSum += w * clamped;
    if (sig.reason) reasons.push(sig.reason);
  }

  const coverage = knownWeight / totalWeight;
  if (coverage < minimumCoverage || knownWeight === 0) {
    return {
      score: null,
      coverage: Number(coverage.toFixed(2)),
      reasons: reasons.length
        ? reasons
        : ["Profile signal coverage too low for a confident match score."],
    };
  }

  return {
    score: weightedSum / knownWeight,
    coverage: Number(coverage.toFixed(2)),
    reasons,
  };
}

export function scoreReciprocal(
  eligibility: MatchEligibility,
  aToB: DirectionResult,
  bToA: DirectionResult
): ReciprocalScore {
  if (!eligibility.aOpen || !eligibility.bOpen || !eligibility.notBlocked) {
    return { score: null, aToB, bToA, status: "ineligible" };
  }
  if (aToB.score == null || bToA.score == null) {
    return { score: null, aToB, bToA, status: "insufficient_data" };
  }
  const combined = Math.sqrt(Math.max(0, aToB.score) * Math.max(0, bToA.score));
  return {
    score: Math.round(combined * 100),
    aToB,
    bToA,
    status: "scored",
  };
}
