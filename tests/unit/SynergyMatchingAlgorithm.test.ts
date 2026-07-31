import { describe, it, expect } from "vitest";
import {
  computeFounderSynergy,
  calculateSkillsComplementarity,
  calculateTimezoneProximity,
  rankCandidatesBySynergy,
  type FounderProfile,
} from "@/lib/dsa/synergy-matching";

describe("Synergy Matching Algorithm (lib/dsa/synergy-matching.ts)", () => {
  const target: FounderProfile = {
    id: "f-1",
    name: "Alex Rivera",
    role: "technical",
    primarySkills: ["TypeScript", "Next.js", "Python", "AI"],
    secondarySkills: ["Docker", "PostgreSQL"],
    industryFocus: ["B2B SaaS", "AI"],
    stage: "prototype",
    commitment: "full_time",
    location: "San Francisco, USA",
    timezoneOffsetHours: -7,
    founderScore: 88,
    verified: true,
  };

  const businessCandidate: FounderProfile = {
    id: "f-2",
    name: "Elena Rostova",
    role: "business",
    primarySkills: ["Sales", "GTM", "Fundraising", "Product Strategy"],
    secondarySkills: ["Financial Modeling", "Marketing"],
    industryFocus: ["B2B SaaS"],
    stage: "prototype",
    commitment: "full_time",
    location: "New York, USA",
    timezoneOffsetHours: -4,
    founderScore: 92,
    verified: true,
  };

  const techCandidateSameSkills: FounderProfile = {
    id: "f-3",
    name: "Marcus Vance",
    role: "technical",
    primarySkills: ["TypeScript", "Next.js", "Python"],
    secondarySkills: ["Docker"],
    industryFocus: ["AI"],
    stage: "idea",
    commitment: "part_time",
    location: "Tokyo, Japan",
    timezoneOffsetHours: 9,
    founderScore: 50,
    verified: false,
  };

  it("calculates high skill complementarity between technical and business founders", () => {
    const { score, matchedSkills } = calculateSkillsComplementarity(target, businessCandidate);
    expect(score).toBeGreaterThanOrEqual(25);
    expect(matchedSkills).toEqual([]); // Completely non-overlapping, high complementarity
  });

  it("calculates timezone proximity correctly", () => {
    expect(calculateTimezoneProximity(-7, -4)).toBe(12); // 3 hrs diff
    expect(calculateTimezoneProximity(-7, 9)).toBe(2);  // 16 hrs diff
  });

  it("computes end-to-end founder synergy with business founder outranking technical founder", () => {
    const resultBusiness = computeFounderSynergy(target, businessCandidate);
    const resultTech = computeFounderSynergy(target, techCandidateSameSkills);

    expect(resultBusiness.totalScore).toBeGreaterThan(resultTech.totalScore);
    expect(resultBusiness.breakdown.skillsComplementarity).toBeGreaterThan(
      resultTech.breakdown.skillsComplementarity,
    );
    expect(resultBusiness.recommendedRoleGap).toBe("Business & Growth Lead");
  });

  it("ranks candidates in descending order of synergy score", () => {
    const candidates = [techCandidateSameSkills, businessCandidate];
    const ranked = rankCandidatesBySynergy(target, candidates);

    expect(ranked[0].candidateId).toBe("f-2");
    expect(ranked[1].candidateId).toBe("f-3");
  });
});
