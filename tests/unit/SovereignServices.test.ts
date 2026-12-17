import { describe, it, expect } from "vitest";
import { TrustScoreService } from "@/lib/services/TrustScoreService";
import { EquityCalculatorService } from "@/lib/services/EquityCalculatorService";
import { NetworkGraphWarmIntroService } from "@/lib/services/NetworkGraphWarmIntroService";
import { GeminiPitchSynthesizer } from "@/lib/services/GeminiPitchSynthesizer";

describe("TrustScoreService (Cutshort Benchmark)", () => {
  it("calculates baseline score within [300, 900] boundary", () => {
    const res = TrustScoreService.calculate({});
    expect(res.score).toBeGreaterThanOrEqual(300);
    expect(res.score).toBeLessThanOrEqual(900);
  });

  it("awards TRUSTED_ELITE badge for high completeness, git velocity, and fast response", () => {
    const res = TrustScoreService.calculate({
      profileCompletenessPct: 100,
      githubCommitsLast90Days: 250,
      prVelocityPercentile: 95,
      avgResponseTimeHours: 2,
      unansweredOutreachCount: 0,
      ghostingIncidents: 0,
    });
    expect(res.score).toBeGreaterThanOrEqual(750);
    expect(res.badgeStatus).toBe("TRUSTED_ELITE");
  });

  it("penalizes unresponsiveness and ghosting incidents heavily", () => {
    const res = TrustScoreService.calculate({
      profileCompletenessPct: 40,
      githubCommitsLast90Days: 10,
      prVelocityPercentile: 20,
      avgResponseTimeHours: 48,
      unansweredOutreachCount: 5,
      ghostingIncidents: 1,
    });
    expect(res.score).toBeLessThan(600);
    expect(res.badgeStatus).toBe("NEEDS_VERIFICATION");
  });
});

describe("EquityCalculatorService (Wellfound & Otta Benchmark)", () => {
  it("calculates realistic exit payouts with default 20% future dilution", () => {
    // 1% equity at $100M with 0.8 dilution = $800,000
    const payout = EquityCalculatorService.calculatePayout(100_000_000, 1.0, 0.8);
    expect(payout).toBe(800_000);
  });

  it("runs full analysis across standard valuation milestones", () => {
    const analysis = EquityCalculatorService.runAnalysis({
      equityPct: 0.5,
      customValuation: 150_000_000,
    });

    expect(analysis.standardScenarios.length).toBe(5);
    expect(analysis.standardScenarios.find((s) => s.targetValuation === 50_000_000)?.estimatedPayout).toBe(200_000);
    expect(analysis.customPayout?.payout).toBe(600_000);
  });
});

describe("NetworkGraphWarmIntroService", () => {
  it("identifies direct mutual 1-hop connections", () => {
    const nodes = [
      { id: "cand-1", name: "Alice", role: "Engineer", connectionIds: ["investor-1"] },
      { id: "founder-1", name: "Bob", role: "Founder", connectionIds: ["investor-1"] },
      { id: "investor-1", name: "Sarah Chen", role: "Angel", company: "Seed Fund", connectionIds: ["cand-1", "founder-1"] },
    ];

    const path = NetworkGraphWarmIntroService.findWarmIntroPath("cand-1", "founder-1", nodes);
    expect(path).not.toBeNull();
    expect(path?.degree).toBe(1);
    expect(path?.intermediaries[0].name).toBe("Sarah Chen");
  });
});

describe("GeminiPitchSynthesizer", () => {
  it("generates a structured personalized pitch", async () => {
    const res = await GeminiPitchSynthesizer.generatePitch({
      candidateName: "Alex Mercer",
      candidateHeadline: "Staff Distributed Systems Engineer",
      candidateTopSkills: ["Go", "Rust", "Next.js"],
      candidateProjects: [{ title: "Raft-KV", description: "Distributed Raft consensus KV store" }],
      startupName: "NexusAI",
      startupVision: "Autonomous workflow agents for enterprise security",
      roleTitle: "Founding Systems Architect",
      roleRequirements: ["Distributed systems", "Raft/Paxos", "Zero-latency networking"],
      equityOffer: "1.5% – 2.5%",
      salaryOffer: "$180k – $220k",
      founderName: "Elena Rostova",
    });

    expect(res.subject).toContain("NexusAI");
    expect(res.pitchBody).toContain("Alex");
    expect(res.pitchBody).toContain("NexusAI");
    expect(res.wordCount).toBeGreaterThan(50);
  });
});
