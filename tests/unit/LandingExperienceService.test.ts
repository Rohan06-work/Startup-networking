import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  evaluateLandingReadiness,
  evaluateTeamSynergy,
  formatCompensationBand,
  projectOpportunityPayout,
  simulateEcosystemMatches,
} from "@/lib/services/LandingExperienceService";

describe("LandingExperienceService", () => {
  describe("simulateEcosystemMatches", () => {
    const sampleRealCandidates = [
      {
        id: "st-1",
        name: "Registered Venture One",
        stage: "Pre-seed",
        stageKey: "pre-seed" as const,
        baseScore: 88,
        roles: ["tech" as const, "product" as const],
        goalAffinity: ["Find Co-founder" as const, "Hire Early Engineers" as const],
        tags: ["TypeScript", "Next.js"],
        roleNeeded: "Technical Co-founder",
        velocitySignal: "Published startup",
        introEta: "Direct",
        ctaHref: "/startups/registered-one",
      },
      {
        id: "st-2",
        name: "Registered Venture Two",
        stage: "Seed",
        stageKey: "seed" as const,
        baseScore: 84,
        roles: ["growth" as const, "ceo" as const],
        goalAffinity: ["Raise Seed Capital" as const],
        tags: ["B2B", "SaaS"],
        roleNeeded: "Growth Lead",
        velocitySignal: "Published startup",
        introEta: "Direct",
        ctaHref: "/startups/registered-two",
      },
      {
        id: "st-3",
        name: "Registered Venture Three",
        stage: "Seed",
        stageKey: "seed" as const,
        baseScore: 82,
        roles: ["tech" as const],
        goalAffinity: ["Hire Early Engineers" as const],
        tags: ["Postgres", "React"],
        roleNeeded: "Founding Engineer",
        velocitySignal: "Open role",
        introEta: "Direct",
        ctaHref: "/jobs/st-3",
      },
    ];

    it("returns empty array when no real platform candidates are provided", () => {
      expect(
        simulateEcosystemMatches({ role: "tech", goal: "Find Co-founder", stage: "pre-seed" }),
      ).toEqual([]);
    });

    it("re-ranks real candidates deterministically when goal and stage change", () => {
      const cofounderMatches = simulateEcosystemMatches({
        role: "tech",
        goal: "Find Co-founder",
        stage: "pre-seed",
        candidates: sampleRealCandidates,
      });

      const hiringMatches = simulateEcosystemMatches({
        role: "tech",
        goal: "Hire Early Engineers",
        stage: "seed",
        candidates: sampleRealCandidates,
      });

      expect(cofounderMatches).toHaveLength(3);
      expect(hiringMatches).toHaveLength(3);
      expect(cofounderMatches[0].name).toBe("Registered Venture One");
      expect(cofounderMatches[0].ctaLabel).toBe("Request Warm Intro");
      expect(hiringMatches[0].ctaLabel).toBe("Inspect Role & Equity");
      expect(cofounderMatches[0].score).toBeGreaterThanOrEqual(cofounderMatches[1].score);
    });
  });

  describe("evaluateTeamSynergy", () => {
    it("scores complementary hacker + hustler pairing higher than duplicate roles", () => {
      const complementary = evaluateTeamSynergy({ yourRole: "dev", partnerRole: "gtm" });
      const duplicate = evaluateTeamSynergy({ yourRole: "dev", partnerRole: "dev" });

      expect(complementary.score).toBeGreaterThan(duplicate.score);
      expect(complementary.tierLabel).toBe("High Catalyst");
      expect(duplicate.tierLabel).toBe("Redundancy Caution");
      expect(complementary.actionHref).toContain("/founders?role=gtm");
    });
  });

  describe("formatCompensationBand & projectOpportunityPayout", () => {
    it("formats compensation bands cleanly in USD and INR", () => {
      expect(formatCompensationBand(140000, 180000, "USD")).toBe("$140k – $180k");
      expect(formatCompensationBand(140000, 180000, "INR")).toContain("₹");
      expect(formatCompensationBand(null, null, "USD")).toBe("Transparent Band");
    });

    it("projects 4-year equity exit payouts using EquityCalculatorService", () => {
      const payout = projectOpportunityPayout(1.0, 2.0, 100_000_000);
      expect(payout).not.toBeNull();
      // 1.5% midpoint * $100M * 0.8 dilution = $1.2M
      expect(payout?.midpointEquity).toBe(1.5);
      expect(payout?.estimatedPayout).toBe(1_200_000);
      expect(payout?.formattedPayout).toBe("$1.20M");

      const inrPayout = projectOpportunityPayout(1.0, 2.0, 100_000_000, "INR");
      expect(inrPayout?.formattedPayout).toBe("₹9.96Cr");
    });
  });

  describe("evaluateLandingReadiness", () => {
    it("recommends co-founder matching when distribution lead is missing", () => {
      const result = evaluateLandingReadiness({
        stage: "pre-seed",
        hasTechnicalCoFounder: true,
        hasDistributionLead: false,
        shipsWeekly: true,
        disclosesEquity: true,
      });

      expect(result.score).toBe(83);
      expect(result.grade).toBe("Investor Ready");
      expect(result.recommendedTool.href).toBe("/founders");
    });

    it("recommends Runway Studio when founding team and equity signals are in place", () => {
      const result = evaluateLandingReadiness({
        stage: "seed",
        hasTechnicalCoFounder: true,
        hasDistributionLead: true,
        shipsWeekly: true,
        disclosesEquity: true,
      });

      expect(result.score).toBe(100);
      expect(result.recommendedTool.href).toBe("/dashboard/runway");
    });
  });

  describe("landing page structural coordination", () => {
    it("wires coordinator provider, how-it-works anchor, and feature bento showcase", () => {
      const page = readFileSync(resolve(process.cwd(), "app/(marketing)/page.tsx"), "utf8");
      const featureSection = readFileSync(
        resolve(process.cwd(), "components/marketing/FeatureBentoSection.tsx"),
        "utf8",
      );

      expect(page).toContain("getLandingPageData()");
      expect(page).toContain("LandingCoordinatorProvider");
      expect(page).toContain('id="how-it-works"');
      expect(page).toContain("FeatureBentoSection");
      expect(featureSection).toContain("Startup Acceleration Hub");
      expect(featureSection).toContain("AI Match Engine");
      expect(featureSection).toContain("Verified Ecosystem");
    });
  });
});
