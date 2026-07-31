/**
 * Data Structures & Algorithms (DSA) Engine for StartupSync
 * Hybrid Matchmaking Algorithm for Founder-Cofounder & Investor-Founder Synergy Scoring.
 */

export interface FounderProfile {
  id: string;
  name: string;
  role: "technical" | "business" | "product" | "design" | "marketing";
  primarySkills: string[];
  secondarySkills: string[];
  industryFocus: string[];
  stage: "idea" | "prototype" | "early_traction" | "scaling";
  commitment: "full_time" | "part_time" | "exploring";
  location: string;
  timezoneOffsetHours: number; // e.g. -5 for EST, +5.5 for IST
  founderScore: number; // 0 - 100
  verified: boolean;
}

export interface SynergyMatchResult {
  candidateId: string;
  totalScore: number; // 0 - 100
  breakdown: {
    skillsComplementarity: number; // Max 35 pts
    stageAlignment: number;       // Max 20 pts
    commitmentFit: number;        // Max 15 pts
    timezoneProximity: number;    // Max 15 pts
    reputationBonus: number;      // Max 15 pts
  };
  matchedSkills: string[];
  recommendedRoleGap: string;
}

/**
 * Calculates Jaccard Similarity Index between two skill sets
 */
export function jaccardSimilarity(setA: Set<string>, setB: Set<string>): number {
  if (setA.size === 0 && setB.size === 0) return 0;
  const intersection = new Set([...setA].filter((x) => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return intersection.size / union.size;
}

/**
 * Calculates Complementarity Score between target and candidate skills.
 * Higher score when target's missing skills match candidate's primary skills.
 */
export function calculateSkillsComplementarity(
  target: FounderProfile,
  candidate: FounderProfile,
): { score: number; matchedSkills: string[] } {
  const targetSkills = new Set(
    [...target.primarySkills, ...target.secondarySkills].map((s) => s.toLowerCase()),
  );
  const candidateSkills = new Set(
    [...candidate.primarySkills, ...candidate.secondarySkills].map((s) => s.toLowerCase()),
  );

  // Skill overlap (similarity)
  const overlap = [...targetSkills].filter((s) => candidateSkills.has(s));

  // Role Complementarity Matrix (e.g. Technical Founder + Business/Marketing Founder = Highest Complementarity)
  let roleMatrixBonus = 0;
  if (
    (target.role === "technical" && (candidate.role === "business" || candidate.role === "product")) ||
    (target.role === "business" && candidate.role === "technical") ||
    (target.role === "design" && (candidate.role === "technical" || candidate.role === "business"))
  ) {
    roleMatrixBonus = 15;
  } else if (target.role !== candidate.role) {
    roleMatrixBonus = 10;
  } else {
    roleMatrixBonus = 5; // Same role has lower complementarity unless skills differ
  }

  // Unique skills candidate brings
  const uniqueCandidateSkills = [...candidateSkills].filter((s) => !targetSkills.has(s));
  const uniqueSkillBonus = Math.min(uniqueCandidateSkills.length * 4, 20);

  const rawScore = roleMatrixBonus + uniqueSkillBonus;
  const finalScore = Math.min(Math.round(rawScore), 35);

  return {
    score: finalScore,
    matchedSkills: overlap,
  };
}

/**
 * Calculates Timezone Proximity Score based on absolute hour difference
 */
export function calculateTimezoneProximity(tzA: number, tzB: number): number {
  const diff = Math.abs(tzA - tzB);
  if (diff <= 2) return 15;
  if (diff <= 4) return 12;
  if (diff <= 6) return 8;
  if (diff <= 9) return 4;
  return 2;
}

/**
 * Computes end-to-end multi-factor synergy match score between two founders
 */
export function computeFounderSynergy(
  target: FounderProfile,
  candidate: FounderProfile,
): SynergyMatchResult {
  // 1. Skills Complementarity (35 pts)
  const { score: skillsScore, matchedSkills } = calculateSkillsComplementarity(target, candidate);

  // 2. Stage Alignment (20 pts)
  let stageScore = 0;
  if (target.stage === candidate.stage) {
    stageScore = 20;
  } else if (
    (target.stage === "idea" && candidate.stage === "prototype") ||
    (target.stage === "prototype" && candidate.stage === "early_traction")
  ) {
    stageScore = 15;
  } else {
    stageScore = 8;
  }

  // 3. Commitment Fit (15 pts)
  let commitmentScore = 0;
  if (target.commitment === candidate.commitment) {
    commitmentScore = 15;
  } else if (
    (target.commitment === "full_time" && candidate.commitment === "part_time") ||
    (target.commitment === "part_time" && candidate.commitment === "exploring")
  ) {
    commitmentScore = 10;
  } else {
    commitmentScore = 5;
  }

  // 4. Timezone Proximity (15 pts)
  const timezoneScore = calculateTimezoneProximity(
    target.timezoneOffsetHours,
    candidate.timezoneOffsetHours,
  );

  // 5. Reputation & Verification Bonus (15 pts)
  const scoreFactor = Math.min(candidate.founderScore / 100, 1) * 10;
  const verificationBonus = candidate.verified ? 5 : 0;
  const reputationScore = Math.round(scoreFactor + verificationBonus);

  const totalScore = Math.min(
    skillsScore + stageScore + commitmentScore + timezoneScore + reputationScore,
    100,
  );

  const recommendedRoleGap =
    target.role === "technical"
      ? "Business & Growth Lead"
      : "Technical Architect & Co-Founder";

  return {
    candidateId: candidate.id,
    totalScore,
    breakdown: {
      skillsComplementarity: skillsScore,
      stageAlignment: stageScore,
      commitmentFit: commitmentScore,
      timezoneProximity: timezoneScore,
      reputationBonus: reputationScore,
    },
    matchedSkills,
    recommendedRoleGap: target.role === "technical" ? "Business & Growth Lead" : "Technical Architect",
  };
}

/**
 * Ranks candidates using Max-Heap / Priority Queue ordering by synergy score
 */
export function rankCandidatesBySynergy(
  target: FounderProfile,
  candidates: FounderProfile[],
  limit = 10,
): SynergyMatchResult[] {
  return candidates
    .filter((c) => c.id !== target.id)
    .map((candidate) => computeFounderSynergy(target, candidate))
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, limit);
}
