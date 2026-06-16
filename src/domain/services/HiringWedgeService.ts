type Role = "founder" | "investor" | "candidate";
type Stage = "idea" | "pre-seed" | "seed" | "series-a" | "series-b" | "growth" | null;
type JobType = "full-time" | "part-time" | "contract" | "internship";
export type AvailabilityMode = "cofounder" | "founding_engineer" | "fractional" | "advisor" | "intern" | "full_time";
export type PipelineSource = "match" | "application" | "manual" | "intro";
export type PipelineStage = "matched" | "shortlisted" | "contacted" | "applied" | "reviewing" | "interview" | "offer" | "hired" | "archived";
export type MatchFeedbackVerdict = "helpful" | "not_helpful" | "incorrect";
export type EquityFairnessLabel = "conservative" | "market-aligned" | "aggressive upside" | "insufficient data";

export interface ProofOfWorkInput {
  role: Role;
  launchesCount?: number;
  successfulHiresCount?: number;
  endorsementsCount?: number;
  collaborationsCount?: number;
  repoCount?: number;
  demoCount?: number;
  referenceCount?: number;
  buildStreakDays?: number;
  openSourcePoints?: number;
  jobResponseCount?: number | null;
}

export interface ScoreBreakdownItem {
  count: number;
  multiplier: number;
  points: number;
}

export interface ProofOfWorkScore {
  score: number;
  label: string;
  reasons: string[];
  breakdown: Record<
    | "launches"
    | "successfulHires"
    | "endorsements"
    | "collaborations"
    | "repositories"
    | "demos"
    | "references"
    | "buildStreak"
    | "openSource"
    | "jobResponsiveness",
    ScoreBreakdownItem
  >;
}

export interface JobQualityInput {
  description?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  equityMin?: number | null;
  equityMax?: number | null;
  tagsCount?: number;
  startupProofScore?: number | null;
  founderResponseCount?: number | null;
}

export interface JobQualityScore {
  score: number;
  label: "low-signal" | "promising" | "high-signal";
  reasons: string[];
}

export interface EquityFairnessInput {
  stage: Stage;
  jobType: JobType;
  salaryMin?: number | null;
  salaryMax?: number | null;
  equityMin?: number | null;
  equityMax?: number | null;
}

export interface EquityFairnessScore {
  label: EquityFairnessLabel;
  reasons: string[];
}

export interface TrustedConnectorInput {
  id: string;
  mutualConnectionCount?: number;
  mutualStartupCount?: number;
  endorsementCount?: number;
  completedIntroCount?: number;
}

export interface TrustedConnectorScore extends TrustedConnectorInput {
  score: number;
  reasons: string[];
}

export interface SkillGapResult {
  matched: string[];
  missing: string[];
  bonus: string[];
  gapScore: number; // 0-1
}

export interface CultureFitResult {
  score: number;
  reasons: string[];
}

export type TierBadge = 'diamond' | 'gold' | 'silver' | 'bronze' | 'newcomer';

export function calculateProofOfWorkScore(input: ProofOfWorkInput): ProofOfWorkScore {
  const multipliers = input.role === "candidate"
    ? {
        launches: 16,
        successfulHires: 4,
        endorsements: 13,
        collaborations: 16,
        repositories: 18,
        demos: 18,
        references: 15,
        buildStreak: 2,
        openSource: 1.4,
        jobResponsiveness: 3,
      }
    : {
        launches: 28,
        successfulHires: 30,
        endorsements: 12,
        collaborations: 20,
        repositories: 10,
        demos: 12,
        references: 12,
        buildStreak: 1.5,
        openSource: 1,
        jobResponsiveness: 7,
      };

  const breakdown = {
    launches: item(input.launchesCount, multipliers.launches),
    successfulHires: item(input.successfulHiresCount, multipliers.successfulHires),
    endorsements: item(input.endorsementsCount, multipliers.endorsements),
    collaborations: item(input.collaborationsCount, multipliers.collaborations),
    repositories: item(input.repoCount, multipliers.repositories),
    demos: item(input.demoCount, multipliers.demos),
    references: item(input.referenceCount, multipliers.references),
    buildStreak: item(Math.min(input.buildStreakDays ?? 0, 45), multipliers.buildStreak),
    openSource: item(Math.min(input.openSourcePoints ?? 0, 150), multipliers.openSource),
    jobResponsiveness: item(input.jobResponseCount ?? 0, multipliers.jobResponsiveness),
  };

  const score = Math.round(Object.values(breakdown).reduce((sum, part) => sum + part.points, 0));
  const reasons = compactReasons([
    (input.launchesCount ?? 0) > 0 ? "Launch history proves this builder ships in public" : "",
    (input.repoCount ?? 0) + (input.demoCount ?? 0) >= 3 ? "Repository and demo evidence indicate practical shipping ability" : "",
    (input.endorsementsCount ?? 0) + (input.referenceCount ?? 0) >= 3 ? "References and endorsements add collaboration trust" : "",
    (input.jobResponseCount ?? 0) > 0 ? "Hiring responsiveness is backed by platform activity" : "",
  ]);

  return {
    score,
    label: score >= 260 ? "elite proof" : score >= 160 ? "strong proof" : score >= 70 ? "emerging proof" : "early signal",
    reasons,
    breakdown,
  };
}

export function calculateJobQuality(input: JobQualityInput): JobQualityScore {
  const descriptionLength = (input.description ?? "").trim().length;
  const hasSalary = Boolean(input.salaryMin || input.salaryMax);
  const hasEquity = Boolean(input.equityMin || input.equityMax);
  const roleClarity = descriptionLength >= 450 ? 28 : descriptionLength >= 180 ? 18 : descriptionLength >= 80 ? 10 : 2;
  const stackSpecificity = Math.min(18, (input.tagsCount ?? 0) * 4);
  const compensation = (hasSalary ? 18 : 0) + (hasEquity ? 14 : 0);
  const startupCredibility = Math.min(18, Math.round((input.startupProofScore ?? 0) / 12));
  const responsiveness = input.founderResponseCount == null ? 0 : Math.min(12, input.founderResponseCount * 3);
  const score = clamp(roleClarity + stackSpecificity + compensation + startupCredibility + responsiveness, 0, 100);

  return {
    score,
    label: score >= 75 ? "high-signal" : score >= 45 ? "promising" : "low-signal",
    reasons: compactReasons([
      hasSalary || hasEquity ? "Compensation is transparent" : "Compensation needs more clarity",
      roleClarity >= 18 ? "Role outcomes are described clearly" : "Role scope is still light",
      stackSpecificity >= 12 ? "Stack and skill tags are specific" : "Stack signal is limited",
      startupCredibility >= 8 ? "Startup has proof-of-work momentum" : "",
      input.founderResponseCount == null ? "Founder response history is not established yet" : responsiveness > 0 ? "Founder responsiveness has platform signal" : "",
    ]),
  };
}

export function calculateEquityFairness(input: EquityFairnessInput): EquityFairnessScore {
  const maxEquity = input.equityMax ?? input.equityMin;
  if (!maxEquity || maxEquity <= 0) {
    return {
      label: "insufficient data",
      reasons: ["Equity is not listed, so fairness cannot be estimated"],
    };
  }

  const baseline = stageBaseline(input.stage);
  const salaryMax = input.salaryMax ?? input.salaryMin ?? 0;
  const salaryAdjustment = salaryMax >= 150000 ? -0.2 : salaryMax > 0 && salaryMax < 90000 ? 0.25 : 0;
  const typeAdjustment = input.jobType === "contract" || input.jobType === "part-time" ? -0.2 : input.jobType === "internship" ? -0.4 : 0;
  const expected = Math.max(0.05, baseline + salaryAdjustment + typeAdjustment);
  const ratio = maxEquity / expected;

  if (ratio < 0.55) {
    return {
      label: "conservative",
      reasons: ["Equity is modest for the stage and role shape", "Salary may be carrying more of the offer"],
    };
  }

  if (ratio > 1.8) {
    return {
      label: "aggressive upside",
      reasons: ["Equity is meaningfully above the internal stage heuristic", "Candidate should validate role scope and vesting terms"],
    };
  }

  return {
    label: "market-aligned",
    reasons: ["Equity sits within the internal stage and compensation heuristic", "Use this as a directional trust signal, not a market benchmark"],
  };
}

export function rankTrustedConnectors(connectors: TrustedConnectorInput[]): TrustedConnectorScore[] {
  return connectors
    .map((connector) => {
      const score = clamp(
        (connector.mutualConnectionCount ?? 0) * 10 +
          (connector.mutualStartupCount ?? 0) * 16 +
          (connector.endorsementCount ?? 0) * 12 +
          (connector.completedIntroCount ?? 0) * 18,
        0,
        100
      );

      return {
        ...connector,
        score,
        reasons: compactReasons([
          (connector.mutualConnectionCount ?? 0) > 0 ? "Shared network overlap" : "",
          (connector.mutualStartupCount ?? 0) > 0 ? "Startup graph overlap" : "",
          (connector.endorsementCount ?? 0) > 0 ? "Endorsement trust signal" : "",
          (connector.completedIntroCount ?? 0) > 0 ? "Completed intro history" : "",
        ]),
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function availabilityFitScore(candidateMode?: AvailabilityMode | null, jobType?: JobType): number {
  if (!candidateMode) return 0.55;
  if (candidateMode === "founding_engineer" && jobType === "full-time") return 1;
  if (candidateMode === "full_time" && jobType === "full-time") return 0.95;
  if (candidateMode === "fractional" && (jobType === "contract" || jobType === "part-time")) return 0.95;
  if (candidateMode === "intern" && jobType === "internship") return 0.95;
  if (candidateMode === "cofounder" && jobType === "full-time") return 0.82;
  if (candidateMode === "advisor" && (jobType === "contract" || jobType === "part-time")) return 0.78;
  return 0.42;
}

export function analyzeSkillGap(candidateTags: string[] = [], jobTags: string[] = []): SkillGapResult {
  const cTags = candidateTags.map(t => t.toLowerCase().trim());
  const jTags = jobTags.map(t => t.toLowerCase().trim());

  const matched: string[] = [];
  const missing: string[] = [];
  const bonus: string[] = [];

  for (const jt of jTags) {
    // Check direct matching or partial matching
    const matchIndex = cTags.findIndex(ct => ct === jt || ct.includes(jt) || jt.includes(ct));
    if (matchIndex !== -1) {
      // Find the original tag capitalization from candidate
      matched.push(candidateTags[matchIndex]);
    } else {
      // Find original capitalization from job tags
      const originalJobTag = jobTags[jTags.indexOf(jt)];
      missing.push(originalJobTag);
    }
  }

  for (const ct of cTags) {
    const isMatched = jTags.some(jt => ct === jt || ct.includes(jt) || jt.includes(ct));
    if (!isMatched) {
      bonus.push(candidateTags[cTags.indexOf(ct)]);
    }
  }

  const denominator = matched.length + missing.length * 0.6;
  const gapScore = denominator === 0 ? 0 : matched.length / denominator;

  return {
    matched,
    missing,
    bonus,
    gapScore: Math.round(gapScore * 100) / 100
  };
}

export function estimateCultureFit(
  candidate: { bio?: string | null; tags?: string[]; remotePreference?: string },
  startup: { description?: string | null; tags?: string[]; stage?: string | null; location?: string | null }
): CultureFitResult {
  const reasons: string[] = [];
  let scoreSum = 0;
  let scoreWeights = 0;

  // 1. Bio / Description similarity
  if (candidate.bio && startup.description) {
    const cTokens = new Set(tokenize(candidate.bio));
    const sTokens = new Set(tokenize(startup.description));
    if (cTokens.size > 0 && sTokens.size > 0) {
      let overlap = 0;
      for (const t of cTokens) {
        if (sTokens.has(t)) overlap++;
      }
      const similarity = overlap / (cTokens.size + sTokens.size - overlap);
      
      scoreSum += similarity * 1.5; // weight 1.5
      scoreWeights += 1.5;

      if (similarity >= 0.15) {
        reasons.push("Strong bio language and interest alignment");
      }
    }
  }

  // 2. Tag overlap
  if (candidate.tags && candidate.tags.length > 0 && startup.tags && startup.tags.length > 0) {
    const cTags = candidate.tags.map(t => t.toLowerCase().trim());
    const sTags = startup.tags.map(t => t.toLowerCase().trim());
    let overlap = 0;
    for (const t of cTags) {
      if (sTags.some(st => t === st || t.includes(st) || st.includes(t))) overlap++;
    }
    const tagSimilarity = overlap / Math.max(1, cTags.length);
    scoreSum += tagSimilarity * 1.0;
    scoreWeights += 1.0;

    if (tagSimilarity >= 0.3) {
      reasons.push("Multiple shared industry tags");
    }
  }

  // 3. Stage Fit
  if (startup.stage) {
    let stageFit = 0.6;
    const descLower = (startup.description ?? "").toLowerCase();
    const bioLower = (candidate.bio ?? "").toLowerCase();

    const isEarlyStartup = startup.stage === "idea" || startup.stage === "pre-seed" || startup.stage === "seed";
    const userLikesEarly = bioLower.includes("early") || bioLower.includes("zero to one") || bioLower.includes("co-founder") || bioLower.includes("founding");
    const userLikesGrowth = bioLower.includes("scale") || bioLower.includes("growth") || bioLower.includes("series");

    if (isEarlyStartup) {
      if (userLikesEarly) stageFit = 0.95;
      else if (userLikesGrowth) stageFit = 0.4;
    } else {
      if (userLikesGrowth) stageFit = 0.95;
      else if (userLikesEarly) stageFit = 0.4;
    }

    scoreSum += stageFit * 0.8;
    scoreWeights += 0.8;

    if (stageFit >= 0.8) {
      reasons.push(`Preferred startup growth stage matches ${startup.stage}`);
    }
  }

  // 4. Remote/Location Fit
  if (candidate.remotePreference && startup.location) {
    let remoteFit = 0.5;
    const pref = candidate.remotePreference.toLowerCase();
    const loc = startup.location.toLowerCase();

    if (pref === "any") {
      remoteFit = 0.9;
    } else if (pref === "remote" && loc.includes("remote")) {
      remoteFit = 1.0;
      reasons.push("Both support remote collaboration");
    } else if (pref === "onsite" && !loc.includes("remote")) {
      remoteFit = 0.85;
      reasons.push("Onsite workplace preferences match");
    } else if (pref === "hybrid") {
      remoteFit = 0.8;
    }

    scoreSum += remoteFit * 0.7;
    scoreWeights += 0.7;
  }

  const finalScore = scoreWeights === 0 ? 0.5 : scoreSum / scoreWeights;
  if (reasons.length === 0) {
    reasons.push("Moderate general alignment with startup objectives");
  }

  return {
    score: Math.round(clamp(finalScore, 0, 1) * 100) / 100,
    reasons
  };
}

export function calculatePercentile(score: number, allScores: number[]): number {
  if (allScores.length === 0) return 100;
  const below = allScores.filter(s => s < score).length;
  const equal = allScores.filter(s => s === score).length;
  return ((below + 0.5 * equal) / allScores.length) * 100;
}

export function getTierBadge(percentile: number): { tier: TierBadge; emoji: string; label: string } {
  if (percentile >= 95) {
    return { tier: 'diamond', emoji: '💎', label: 'Diamond' };
  } else if (percentile >= 90) {
    return { tier: 'gold', emoji: '🥇', label: 'Gold' };
  } else if (percentile >= 75) {
    return { tier: 'silver', emoji: '🥈', label: 'Silver' };
  } else if (percentile >= 50) {
    return { tier: 'bronze', emoji: '🥉', label: 'Bronze' };
  } else {
    return { tier: 'newcomer', emoji: '🌱', label: 'Newcomer' };
  }
}

function item(value = 0, multiplier: number): ScoreBreakdownItem {
  const count = Math.max(0, value);
  return {
    count,
    multiplier,
    points: Math.round(count * multiplier),
  };
}

function stageBaseline(stage: Stage): number {
  if (stage === "idea") return 2.2;
  if (stage === "pre-seed") return 1.2;
  if (stage === "seed") return 0.55;
  if (stage === "series-a") return 0.25;
  if (stage === "series-b") return 0.14;
  if (stage === "growth") return 0.08;
  return 0.45;
}

function compactReasons(reasons: string[]): string[] {
  const compact = reasons.filter(Boolean);
  return compact.length > 0 ? compact : ["Early platform signal"];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function tokenize(value: string): string[] {
  const stopWords = new Set(["a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in", "is", "it", "of", "on", "or", "that", "the", "to", "with"]);
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#\s-]/g, " ")
    .split(/[\s-/]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 1 && !stopWords.has(token));
}
