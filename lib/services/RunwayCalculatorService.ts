export interface RunwayInput {
  cashBalance: number;
  monthlyGrossBurn: number;
  monthlyRevenue: number;
  monthlyRevenueGrowthPct: number;
  plannedHiresCount: number;
  avgHireMonthlyCost: number;
  raiseAmount: number;
  preMoneyValuation: number;
  founderEquityPct: number;
}

export interface MonthlyProjectionPoint {
  monthIndex: number;
  label: string;
  cash: number;
  revenue: number;
  burn: number;
  netBurn: number;
}

export interface RunwayAnalysisResult {
  effectiveMonthlyBurn: number;
  currentNetBurn: number;
  runwayMonths: number;
  defaultAlive: boolean;
  breakEvenMonth: number | null;
  zeroCashLabel: string;
  postMoneyValuation: number;
  roundDilutionPct: number;
  postRoundFounderEquityPct: number;
  postRoundCashBalance: number;
  postRoundRunwayMonths: number;
  projection: MonthlyProjectionPoint[];
}

const MAX_SIMULATION_MONTHS = 36;

function clampNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

function simulateRunwayMonths(
  startingCash: number,
  monthlyBurn: number,
  startingRevenue: number,
  monthlyGrowthRate: number,
): { months: number; defaultAlive: boolean; breakEvenMonth: number | null; points: MonthlyProjectionPoint[] } {
  let cash = clampNonNegative(startingCash);
  let revenue = clampNonNegative(startingRevenue);
  const burn = clampNonNegative(monthlyBurn);
  const growth = Math.max(-0.5, Math.min(1.0, monthlyGrowthRate));

  let breakEvenMonth: number | null = revenue >= burn ? 0 : null;
  let depletedAt: number | null = cash <= 0 && revenue < burn ? 0 : null;
  const points: MonthlyProjectionPoint[] = [];

  const now = new Date();
  for (let month = 1; month <= MAX_SIMULATION_MONTHS; month++) {
    const netBurn = burn - revenue;
    if (netBurn <= 0 && breakEvenMonth === null) {
      breakEvenMonth = month - 1;
    }

    const nextCash = cash - netBurn;
    if (nextCash <= 0 && depletedAt === null) {
      const fraction = netBurn > 0 ? Math.max(0, cash / netBurn) : 0;
      depletedAt = Number(((month - 1) + fraction).toFixed(1));
    }

    cash = Math.max(0, nextCash);

    if (month <= 18) {
      const pointDate = new Date(now.getFullYear(), now.getMonth() + month, 1);
      const label = pointDate.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      points.push({
        monthIndex: month,
        label,
        cash: Math.round(cash),
        revenue: Math.round(revenue),
        burn: Math.round(burn),
        netBurn: Math.round(netBurn),
      });
    }

    revenue = revenue * (1 + growth);
  }

  if (depletedAt === null) {
    return {
      months: MAX_SIMULATION_MONTHS,
      defaultAlive: breakEvenMonth !== null || cash > 0,
      breakEvenMonth,
      points,
    };
  }

  return {
    months: depletedAt,
    defaultAlive: false,
    breakEvenMonth: breakEvenMonth !== null && breakEvenMonth <= depletedAt ? breakEvenMonth : null,
    points,
  };
}

/**
 * Models startup cash runway, hiring burn impact, break-even trajectory,
 * and post-round equity dilution.
 */
export class RunwayCalculatorService {
  public static analyze(input: RunwayInput): RunwayAnalysisResult {
    const cashBalance = clampNonNegative(input.cashBalance);
    const baseBurn = clampNonNegative(input.monthlyGrossBurn);
    const hires = clampNonNegative(input.plannedHiresCount);
    const hireCost = clampNonNegative(input.avgHireMonthlyCost);
    const revenue = clampNonNegative(input.monthlyRevenue);
    const growthRate = Number.isFinite(input.monthlyRevenueGrowthPct)
      ? input.monthlyRevenueGrowthPct / 100
      : 0;

    const effectiveMonthlyBurn = baseBurn + hires * hireCost;
    const currentNetBurn = effectiveMonthlyBurn - revenue;

    const baseSim = simulateRunwayMonths(cashBalance, effectiveMonthlyBurn, revenue, growthRate);

    const raiseAmount = clampNonNegative(input.raiseAmount);
    const preMoneyValuation = clampNonNegative(input.preMoneyValuation);
    const postMoneyValuation = preMoneyValuation + raiseAmount;
    const roundDilutionPct =
      postMoneyValuation > 0 ? Number(((raiseAmount / postMoneyValuation) * 100).toFixed(2)) : 0;

    const founderEquity = Math.max(0, Math.min(100, input.founderEquityPct));
    const postRoundFounderEquityPct = Number(
      (founderEquity * (1 - roundDilutionPct / 100)).toFixed(2),
    );

    const postRoundCashBalance = cashBalance + raiseAmount;
    const postRoundSim = simulateRunwayMonths(
      postRoundCashBalance,
      effectiveMonthlyBurn,
      revenue,
      growthRate,
    );

    let zeroCashLabel = "Default Alive (36+ mos)";
    if (!baseSim.defaultAlive) {
      const target = new Date();
      target.setMonth(target.getMonth() + Math.round(baseSim.months));
      const monthStr = target.toLocaleDateString("en-US", { month: "short", year: "numeric" });
      zeroCashLabel = `${monthStr} (${baseSim.months} mos)`;
    }

    return {
      effectiveMonthlyBurn: Math.round(effectiveMonthlyBurn),
      currentNetBurn: Math.round(currentNetBurn),
      runwayMonths: baseSim.months,
      defaultAlive: baseSim.defaultAlive,
      breakEvenMonth: baseSim.breakEvenMonth,
      zeroCashLabel,
      postMoneyValuation: Math.round(postMoneyValuation),
      roundDilutionPct,
      postRoundFounderEquityPct,
      postRoundCashBalance: Math.round(postRoundCashBalance),
      postRoundRunwayMonths: postRoundSim.months,
      projection: baseSim.points,
    };
  }
}
