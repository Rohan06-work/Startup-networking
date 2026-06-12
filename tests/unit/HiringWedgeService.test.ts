import { describe, expect, it } from "vitest";
import {
  calculateEquityFairness,
  calculateJobQuality,
  calculateProofOfWorkScore,
  rankTrustedConnectors,
} from "@/src/domain/services/HiringWedgeService";

describe("HiringWedgeService", () => {
  it("weights founder proof-of-work around launches, hires, and execution evidence", () => {
    const score = calculateProofOfWorkScore({
      role: "founder",
      launchesCount: 3,
      successfulHiresCount: 2,
      endorsementsCount: 4,
      collaborationsCount: 3,
      repoCount: 2,
      demoCount: 2,
      referenceCount: 2,
      buildStreakDays: 12,
      openSourcePoints: 40,
      jobResponseCount: 5,
    });

    expect(score.score).toBeGreaterThan(180);
    expect(score.breakdown.launches.points).toBeGreaterThan(score.breakdown.repositories.points);
    expect(score.reasons).toContain("Launch history proves this builder ships in public");
  });

  it("weights candidate proof-of-work around shipped projects, repos, and references", () => {
    const score = calculateProofOfWorkScore({
      role: "candidate",
      launchesCount: 1,
      successfulHiresCount: 0,
      endorsementsCount: 2,
      collaborationsCount: 1,
      repoCount: 5,
      demoCount: 4,
      referenceCount: 3,
      buildStreakDays: 8,
      openSourcePoints: 90,
      jobResponseCount: 0,
    });

    expect(score.score).toBeGreaterThan(150);
    expect(score.breakdown.repositories.points).toBeGreaterThan(score.breakdown.successfulHires.points);
    expect(score.reasons).toContain("Repository and demo evidence indicate practical shipping ability");
  });

  it("grades transparent jobs higher than unclear listings", () => {
    const transparent = calculateJobQuality({
      description: "Own React, TypeScript, API design, deployment, analytics, and customer-facing product delivery for an early product team.",
      salaryMin: 90000,
      salaryMax: 140000,
      equityMin: 0.4,
      equityMax: 1.2,
      tagsCount: 5,
      startupProofScore: 180,
      founderResponseCount: 4,
    });

    const unclear = calculateJobQuality({
      description: "We need a developer.",
      salaryMin: null,
      salaryMax: null,
      equityMin: null,
      equityMax: null,
      tagsCount: 0,
      startupProofScore: 0,
      founderResponseCount: null,
    });

    expect(transparent.score).toBeGreaterThan(unclear.score);
    expect(transparent.reasons).toContain("Compensation is transparent");
    expect(unclear.reasons).toContain("Founder response history is not established yet");
  });

  it("labels equity fairness with deterministic heuristics", () => {
    expect(
      calculateEquityFairness({
        stage: "pre-seed",
        jobType: "full-time",
        salaryMin: 60000,
        salaryMax: 90000,
        equityMin: 0.7,
        equityMax: 1.6,
      }).label
    ).toBe("market-aligned");

    expect(
      calculateEquityFairness({
        stage: "seed",
        jobType: "full-time",
        salaryMin: 150000,
        salaryMax: 190000,
        equityMin: 0.01,
        equityMax: 0.05,
      }).label
    ).toBe("conservative");
  });

  it("ranks trusted connectors using graph, endorsement, and intro signals", () => {
    const ranked = rankTrustedConnectors([
      {
        id: "low",
        mutualConnectionCount: 1,
        mutualStartupCount: 0,
        endorsementCount: 0,
        completedIntroCount: 0,
      },
      {
        id: "high",
        mutualConnectionCount: 4,
        mutualStartupCount: 2,
        endorsementCount: 3,
        completedIntroCount: 2,
      },
    ]);

    expect(ranked[0].id).toBe("high");
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score);
  });
});
