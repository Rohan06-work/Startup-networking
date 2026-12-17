import { describe, expect, it } from "vitest";
import { RunwayCalculatorService } from "@/lib/services/RunwayCalculatorService";

describe("RunwayCalculatorService", () => {
  it("calculates runway months and hiring impact accurately", () => {
    const result = RunwayCalculatorService.analyze({
      cashBalance: 300_000,
      monthlyGrossBurn: 20_000,
      monthlyRevenue: 5_000,
      monthlyRevenueGrowthPct: 0,
      plannedHiresCount: 1,
      avgHireMonthlyCost: 10_000,
      raiseAmount: 500_000,
      preMoneyValuation: 4_500_000,
      founderEquityPct: 80,
    });

    // Burn = 20k + 10k = 30k, net burn = 25k/mo -> 300k / 25k = 12 months
    expect(result.effectiveMonthlyBurn).toBe(30_000);
    expect(result.currentNetBurn).toBe(25_000);
    expect(result.runwayMonths).toBe(12);
    expect(result.defaultAlive).toBe(false);
    expect(result.postMoneyValuation).toBe(5_000_000);
    expect(result.roundDilutionPct).toBe(10);
    expect(result.postRoundFounderEquityPct).toBe(72);
    expect(result.postRoundRunwayMonths).toBe(32);
    expect(result.projection).toHaveLength(18);
  });

  it("identifies default-alive startups when revenue compounds past burn", () => {
    const result = RunwayCalculatorService.analyze({
      cashBalance: 250_000,
      monthlyGrossBurn: 25_000,
      monthlyRevenue: 15_000,
      monthlyRevenueGrowthPct: 15,
      plannedHiresCount: 0,
      avgHireMonthlyCost: 8_000,
      raiseAmount: 0,
      preMoneyValuation: 3_000_000,
      founderEquityPct: 100,
    });

    expect(result.defaultAlive).toBe(true);
    expect(result.breakEvenMonth).not.toBeNull();
    expect(result.zeroCashLabel).toContain("Default Alive");
  });

  it("handles zero cash and zero valuation safely without NaN", () => {
    const result = RunwayCalculatorService.analyze({
      cashBalance: 0,
      monthlyGrossBurn: 10_000,
      monthlyRevenue: 0,
      monthlyRevenueGrowthPct: 0,
      plannedHiresCount: 0,
      avgHireMonthlyCost: 0,
      raiseAmount: 0,
      preMoneyValuation: 0,
      founderEquityPct: 50,
    });

    expect(result.runwayMonths).toBe(0);
    expect(result.roundDilutionPct).toBe(0);
    expect(result.postRoundFounderEquityPct).toBe(50);
  });
});
