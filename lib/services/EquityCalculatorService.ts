/**
 * EquityCalculatorService.ts
 * Wellfound & Otta style startup equity exit payout modeling.
 * Formula:
 *   EstimatedPayout = ValuationTarget * (EquityPercentage / 100) * DilutionFactor
 * Default dilution factor: 0.80 (accounting for ongoing future rounds).
 */

export interface ExitScenario {
  targetValuation: number; // e.g. 25_000_000, 50_000_000, 100_000_000, 250_000_000, 500_000_000
  label: string; // "$25M Seed Exit", "$100M Series B Acquisition", etc.
  estimatedPayout: number; // in USD
  effectiveDilution: number;
}

export interface EquityCalculationInput {
  equityPct: number; // e.g. 0.5 for 0.5%
  strikePrice?: number; // optional exercise price
  totalSharesGranted?: number;
  dilutionFactor?: number; // default: 0.80 (20% future dilution)
  customValuation?: number; // optional interactive slider valuation
}

export interface EquityCalculationResult {
  equityPct: number;
  dilutionFactor: number;
  standardScenarios: ExitScenario[];
  customPayout?: {
    valuation: number;
    payout: number;
  };
}

export class EquityCalculatorService {
  public static readonly DEFAULT_DILUTION_FACTOR = 0.80; // 20% estimated dilution

  public static readonly TARGET_VALUATIONS = [
    { targetValuation: 25_000_000, label: "$25M (Tuck-in / Seed Exit)" },
    { targetValuation: 50_000_000, label: "$50M (Series A Scale)" },
    { targetValuation: 100_000_000, label: "$100M (Strategic Acquisition)" },
    { targetValuation: 250_000_000, label: "$250M (Category Leader)" },
    { targetValuation: 500_000_000, label: "$500M (Pre-IPO / Decacorn Track)" },
  ];

  public static calculatePayout(
    valuation: number,
    equityPct: number,
    dilutionFactor: number = EquityCalculatorService.DEFAULT_DILUTION_FACTOR
  ): number {
    if (valuation <= 0 || equityPct <= 0) return 0;
    const decimalEquity = equityPct / 100;
    return Math.round(valuation * decimalEquity * dilutionFactor);
  }

  public static runAnalysis(input: EquityCalculationInput): EquityCalculationResult {
    const dilution = input.dilutionFactor ?? EquityCalculatorService.DEFAULT_DILUTION_FACTOR;
    const equity = input.equityPct;

    const standardScenarios: ExitScenario[] = EquityCalculatorService.TARGET_VALUATIONS.map(
      (v) => ({
        targetValuation: v.targetValuation,
        label: v.label,
        estimatedPayout: EquityCalculatorService.calculatePayout(v.targetValuation, equity, dilution),
        effectiveDilution: dilution,
      })
    );

    let customPayout: { valuation: number; payout: number } | undefined;
    if (input.customValuation && input.customValuation > 0) {
      customPayout = {
        valuation: input.customValuation,
        payout: EquityCalculatorService.calculatePayout(input.customValuation, equity, dilution),
      };
    }

    return {
      equityPct: equity,
      dilutionFactor: dilution,
      standardScenarios,
      customPayout,
    };
  }
}
