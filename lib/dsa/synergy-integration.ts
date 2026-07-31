import { computeFounderSynergy, type FounderProfile, type SynergyMatchResult } from "./synergy-matching";
import type { FounderWithDetails } from "@/types/app.types";

/**
 * Maps raw DB profile to FounderProfile DSA interface
 */
export function mapToFounderProfile(raw: any): FounderProfile {
  const role = (raw.role || "technical").toLowerCase();
  const validRole: FounderProfile["role"] =
    role.includes("tech") || role.includes("eng") || role.includes("developer")
      ? "technical"
      : role.includes("biz") || role.includes("sales") || role.includes("founder")
      ? "business"
      : role.includes("product")
      ? "product"
      : role.includes("design")
      ? "design"
      : "marketing";

  const primarySkills = (raw.tags || []).map((t: any) => typeof t === "string" ? t : t.name || t.slug || "");
  const stageRaw = (raw.stage || "prototype").toLowerCase();
  const validStage: FounderProfile["stage"] =
    stageRaw.includes("idea")
      ? "idea"
      : stageRaw.includes("traction") || stageRaw.includes("growth")
      ? "early_traction"
      : stageRaw.includes("scale")
      ? "scaling"
      : "prototype";

  const commitmentRaw = (raw.commitment || "full_time").toLowerCase();
  const validCommitment: FounderProfile["commitment"] =
    commitmentRaw.includes("part") ? "part_time" : commitmentRaw.includes("explor") ? "exploring" : "full_time";

  return {
    id: raw.id,
    name: raw.full_name || raw.username || "Founder",
    role: validRole,
    primarySkills,
    secondarySkills: [],
    industryFocus: raw.industry_focus || ["B2B SaaS"],
    stage: validStage,
    commitment: validCommitment,
    location: raw.location || "Remote",
    timezoneOffsetHours: typeof raw.timezone_offset === "number" ? raw.timezone_offset : -7,
    founderScore: typeof raw.founder_score === "number" ? raw.founder_score : 75,
    verified: raw.verification_status === "trusted" || raw.is_verified === true,
  };
}

/**
 * Enriches founder candidates with calculated DSA synergy match scores
 */
export function attachSynergyToCandidates(
  targetRaw: any,
  candidates: FounderWithDetails[],
): (FounderWithDetails & { synergyResult?: SynergyMatchResult })[] {
  if (!targetRaw) {
    return candidates.map((c) => ({ ...c }));
  }

  const targetProfile = mapToFounderProfile(targetRaw);

  return candidates.map((candidate) => {
    const candidateProfile = mapToFounderProfile(candidate);
    const result = computeFounderSynergy(targetProfile, candidateProfile);
    return {
      ...candidate,
      synergyResult: result,
      // Pass normalized match score (0 to 1) for components expecting 0-1 range
      match_score: result.totalScore / 100,
    };
  });
}
