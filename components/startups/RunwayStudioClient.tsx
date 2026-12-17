"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calculator,
  Check,
  Copy,
  Database,
  Flame,
  Handshake,
  Lightbulb,
  PiggyBank,
  Rocket,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { RunwayCalculatorService, type RunwayInput } from "@/lib/services/RunwayCalculatorService";
import { EquityCalculatorService } from "@/lib/services/EquityCalculatorService";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils/helpers";

export interface RunwayRealStartupContext {
  startupId: string;
  startupName: string;
  stage: string | null;
  teamSize: number;
  fundingRaisedLabel: string | null;
  openRolesCount: number;
  avgMonthlyHireCostFromJobs: number;
  verifiedMrrUsd: number;
}

interface RunwayStudioClientProps {
  startups?: RunwayRealStartupContext[];
  verifiedMrrUsd?: number;
}

function buildInitialInput(
  startup?: RunwayRealStartupContext | null,
  verifiedMrrUsd = 0,
): RunwayInput {
  return {
    cashBalance: 0,
    monthlyGrossBurn: 0,
    monthlyRevenue: startup?.verifiedMrrUsd ?? verifiedMrrUsd,
    monthlyRevenueGrowthPct: 0,
    plannedHiresCount: startup?.openRolesCount ?? 0,
    avgHireMonthlyCost: startup?.avgMonthlyHireCostFromJobs ?? 0,
    raiseAmount: 0,
    preMoneyValuation: 0,
    founderEquityPct: 100,
  };
}

function formatUsd(amount: number): string {
  if (Math.abs(amount) >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M`;
  }
  return `$${amount.toLocaleString("en-US")}`;
}

export function RunwayStudioClient({
  startups = [],
  verifiedMrrUsd = 0,
}: RunwayStudioClientProps) {
  const [selectedStartupId, setSelectedStartupId] = useState<string>(
    startups[0]?.startupId ?? "",
  );
  const activeStartup = startups.find((s) => s.startupId === selectedStartupId) ?? null;

  const [input, setInput] = useState<RunwayInput>(() =>
    buildInitialInput(activeStartup, verifiedMrrUsd),
  );
  const [copied, setCopied] = useState(false);

  const hasOperatingInputs = input.cashBalance > 0 || input.monthlyGrossBurn > 0 || input.plannedHiresCount > 0;

  const analysis = useMemo(() => RunwayCalculatorService.analyze(input), [input]);
  const equityScenarios = useMemo(
    () =>
      EquityCalculatorService.runAnalysis({
        equityPct: analysis.postRoundFounderEquityPct,
        dilutionFactor: 0.8,
      }).standardScenarios,
    [analysis.postRoundFounderEquityPct],
  );

  const updateField = <K extends keyof RunwayInput>(key: K, value: RunwayInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const handleSelectStartup = (startupId: string) => {
    setSelectedStartupId(startupId);
    const found = startups.find((s) => s.startupId === startupId) ?? null;
    setInput(buildInitialInput(found, verifiedMrrUsd));
  };

  const handleReset = () => {
    setInput(buildInitialInput(activeStartup, verifiedMrrUsd));
  };

  const maxChartValue = useMemo(() => {
    return Math.max(...analysis.projection.map((p) => p.cash), input.cashBalance, 1);
  }, [analysis.projection, input.cashBalance]);

  const handleCopySummary = async () => {
    const summary = [
      `StartupSync Runway & Equity Brief${activeStartup ? ` — ${activeStartup.startupName}` : ""}`,
      `• Cash on hand: ${formatUsd(input.cashBalance)}`,
      `• Effective monthly burn (incl. ${input.plannedHiresCount} planned hires): ${formatUsd(analysis.effectiveMonthlyBurn)}/mo`,
      `• Current MRR: ${formatUsd(input.monthlyRevenue)}/mo (+${input.monthlyRevenueGrowthPct}% MoM)`,
      `• Net burn: ${formatUsd(analysis.currentNetBurn)}/mo`,
      `• Runway: ${hasOperatingInputs ? analysis.zeroCashLabel : "Not modeled yet"}`,
      `• Planned raise: ${formatUsd(input.raiseAmount)} @ ${formatUsd(input.preMoneyValuation)} pre (${analysis.roundDilutionPct}% dilution)`,
      `• Post-round founder stake: ${analysis.postRoundFounderEquityPct}% | Post-round runway: ${analysis.postRoundRunwayMonths >= 36 ? "36+ mos" : `${analysis.postRoundRunwayMonths} mos`}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      toast({ title: "Runway brief copied to clipboard" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Unable to copy summary", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      {/* Live DB Sync Strip (Real records only, zero synthetic presets) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground">
            <Database className="h-3.5 w-3.5 text-blue-500" />
            <span>
              {activeStartup
                ? `Synced: ${activeStartup.startupName}`
                : "No published startup linked yet — enter your exact figures below"}
            </span>
          </div>

          {startups.length > 1 && (
            <select
              aria-label="Select startup"
              value={selectedStartupId}
              onChange={(e) => handleSelectStartup(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground"
            >
              {startups.map((s) => (
                <option key={s.startupId} value={s.startupId}>
                  {s.startupName}
                </option>
              ))}
            </select>
          )}

          {activeStartup && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>{activeStartup.openRolesCount} open roles</span>
              <span>·</span>
              <span>
                {activeStartup.avgMonthlyHireCostFromJobs > 0
                  ? `Avg job band ${formatUsd(activeStartup.avgMonthlyHireCostFromJobs)}/mo`
                  : "No job salary bands set"}
              </span>
              {activeStartup.verifiedMrrUsd > 0 && (
                <>
                  <span>·</span>
                  <span>Verified MRR {formatUsd(activeStartup.verifiedMrrUsd)}</span>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="rounded-xl font-semibold text-xs gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopySummary}
            className="rounded-xl font-semibold text-xs gap-1.5"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied Brief" : "Copy Brief"}
          </Button>
        </div>
      </div>

      {/* Live KPI Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Runway Horizon</span>
            <PiggyBank className="h-4 w-4 text-blue-500" />
          </div>
          <p className="mt-3 font-display text-3xl font-black text-foreground tabular-nums">
            {!hasOperatingInputs
              ? "—"
              : analysis.defaultAlive
              ? "36+ mos"
              : `${analysis.runwayMonths} mos`}
          </p>
          <p
            className={cn(
              "mt-1 text-xs font-semibold",
              !hasOperatingInputs
                ? "text-muted-foreground"
                : analysis.defaultAlive
                ? "text-emerald-600 dark:text-emerald-400"
                : analysis.runwayMonths < 9
                ? "text-rose-600 dark:text-rose-400"
                : "text-amber-600 dark:text-amber-400",
            )}
          >
            {!hasOperatingInputs ? "Enter cash & monthly burn below" : analysis.zeroCashLabel}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Monthly Net Burn</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-3 font-display text-3xl font-black text-foreground tabular-nums">
            {analysis.currentNetBurn <= 0
              ? `+$${Math.abs(analysis.currentNetBurn).toLocaleString()}`
              : formatUsd(analysis.currentNetBurn)}
          </p>
          <p className="mt-1 text-xs font-medium text-muted-foreground">
            Gross {formatUsd(analysis.effectiveMonthlyBurn)}/mo · MRR {formatUsd(input.monthlyRevenue)}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Post-Round Runway</span>
            <Rocket className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-3 font-display text-3xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
            {!hasOperatingInputs && input.raiseAmount === 0
              ? "—"
              : analysis.postRoundRunwayMonths >= 36
              ? "36+ mos"
              : `${analysis.postRoundRunwayMonths} mos`}
          </p>
          <p className="mt-1 text-xs font-medium text-muted-foreground">
            Pro-forma cash {formatUsd(analysis.postRoundCashBalance)}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Post-Round Ownership</span>
            <ShieldCheck className="h-4 w-4 text-blue-500" />
          </div>
          <p className="mt-3 font-display text-3xl font-black text-foreground tabular-nums">
            {analysis.postRoundFounderEquityPct}%
          </p>
          <p className="mt-1 text-xs font-medium text-muted-foreground">
            {analysis.roundDilutionPct}% round dilution @ {formatUsd(analysis.postMoneyValuation)} post
          </p>
        </div>
      </div>

      {/* Main Modeling Workspace */}
      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Controls Column */}
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-sm space-y-6">
          <div className="border-b border-border pb-4">
            <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
              <Calculator className="h-5 w-5 text-blue-500" />
              Operating &amp; Capital Inputs
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Enter your actual bank balance, monthly expenses, MRR, open roles, and planned round terms.
            </p>
          </div>

          <div className="space-y-5">
            {/* Cash Balance */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3 text-xs font-semibold">
                <label htmlFor="runway-cash" className="text-foreground">Cash in Bank (USD)</label>
                <input
                  id="runway-cash"
                  type="number"
                  min={0}
                  step={1000}
                  value={input.cashBalance}
                  onChange={(e) => updateField("cashBalance", Math.max(0, Number(e.target.value) || 0))}
                  className="w-32 rounded-lg border border-border bg-background px-2.5 py-1 text-right font-mono text-xs text-foreground"
                />
              </div>
              <Slider
                min={0}
                max={3_000_000}
                step={10_000}
                value={[Math.min(3_000_000, input.cashBalance)]}
                onValueChange={([val]) => updateField("cashBalance", val)}
              />
            </div>

            {/* Monthly Gross Burn */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3 text-xs font-semibold">
                <label htmlFor="runway-burn" className="text-foreground">Baseline Monthly Burn (USD)</label>
                <input
                  id="runway-burn"
                  type="number"
                  min={0}
                  step={500}
                  value={input.monthlyGrossBurn}
                  onChange={(e) => updateField("monthlyGrossBurn", Math.max(0, Number(e.target.value) || 0))}
                  className="w-32 rounded-lg border border-border bg-background px-2.5 py-1 text-right font-mono text-xs text-foreground"
                />
              </div>
              <Slider
                min={0}
                max={150_000}
                step={1_000}
                value={[Math.min(150_000, input.monthlyGrossBurn)]}
                onValueChange={([val]) => updateField("monthlyGrossBurn", val)}
              />
            </div>

            {/* MRR & Growth */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <label htmlFor="runway-mrr" className="text-foreground">Current MRR</label>
                  <input
                    id="runway-mrr"
                    type="number"
                    min={0}
                    step={500}
                    value={input.monthlyRevenue}
                    onChange={(e) => updateField("monthlyRevenue", Math.max(0, Number(e.target.value) || 0))}
                    className="w-24 rounded-lg border border-border bg-background px-2 py-1 text-right font-mono text-xs text-foreground"
                  />
                </div>
                <Slider
                  min={0}
                  max={100_000}
                  step={500}
                  value={[Math.min(100_000, input.monthlyRevenue)]}
                  onValueChange={([val]) => updateField("monthlyRevenue", val)}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-foreground">MoM MRR Growth</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">{input.monthlyRevenueGrowthPct}%</span>
                </div>
                <Slider
                  min={0}
                  max={35}
                  step={1}
                  value={[input.monthlyRevenueGrowthPct]}
                  onValueChange={([val]) => updateField("monthlyRevenueGrowthPct", val)}
                />
              </div>
            </div>

            {/* Planned Hires */}
            <div className="grid gap-4 sm:grid-cols-2 rounded-2xl border border-border bg-background p-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-foreground">
                    <Users className="h-3.5 w-3.5 text-blue-500" /> Planned Hires
                  </span>
                  <span className="font-mono text-foreground">{input.plannedHiresCount}</span>
                </div>
                <Slider
                  min={0}
                  max={15}
                  step={1}
                  value={[Math.min(15, input.plannedHiresCount)]}
                  onValueChange={([val]) => updateField("plannedHiresCount", val)}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <label htmlFor="runway-hire-cost" className="text-foreground">Cost / Hire (mo)</label>
                  <input
                    id="runway-hire-cost"
                    type="number"
                    min={0}
                    step={500}
                    value={input.avgHireMonthlyCost}
                    onChange={(e) => updateField("avgHireMonthlyCost", Math.max(0, Number(e.target.value) || 0))}
                    className="w-24 rounded-lg border border-border bg-card px-2 py-1 text-right font-mono text-xs text-foreground"
                  />
                </div>
                <Slider
                  min={0}
                  max={25_000}
                  step={500}
                  value={[Math.min(25_000, input.avgHireMonthlyCost)]}
                  onValueChange={([val]) => updateField("avgHireMonthlyCost", val)}
                />
              </div>
            </div>

            {/* Fundraising & Dilution */}
            <div className="space-y-4 rounded-2xl border border-border bg-background p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Next Round Dilution Simulator
              </p>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <label htmlFor="runway-raise" className="text-foreground">Target Raise Amount</label>
                  <input
                    id="runway-raise"
                    type="number"
                    min={0}
                    step={25_000}
                    value={input.raiseAmount}
                    onChange={(e) => updateField("raiseAmount", Math.max(0, Number(e.target.value) || 0))}
                    className="w-32 rounded-lg border border-border bg-card px-2.5 py-1 text-right font-mono text-xs text-foreground"
                  />
                </div>
                <Slider
                  min={0}
                  max={5_000_000}
                  step={50_000}
                  value={[Math.min(5_000_000, input.raiseAmount)]}
                  onValueChange={([val]) => updateField("raiseAmount", val)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <label htmlFor="runway-premoney" className="text-foreground">Pre-Money Valuation</label>
                    <input
                      id="runway-premoney"
                      type="number"
                      min={0}
                      step={100_000}
                      value={input.preMoneyValuation}
                      onChange={(e) => updateField("preMoneyValuation", Math.max(0, Number(e.target.value) || 0))}
                      className="w-28 rounded-lg border border-border bg-card px-2 py-1 text-right font-mono text-xs text-foreground"
                    />
                  </div>
                  <Slider
                    min={0}
                    max={30_000_000}
                    step={500_000}
                    value={[Math.min(30_000_000, input.preMoneyValuation)]}
                    onValueChange={([val]) => updateField("preMoneyValuation", val)}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-foreground">Current Ownership</span>
                    <span className="font-mono text-foreground">{input.founderEquityPct}%</span>
                  </div>
                  <Slider
                    min={5}
                    max={100}
                    step={1}
                    value={[input.founderEquityPct]}
                    onValueChange={([val]) => updateField("founderEquityPct", val)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Visualization & Exit Upside Column */}
        <div className="space-y-6">
          {/* 18-Month Cash Trajectory */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-base font-bold text-foreground flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-500" />
                  18-Month Cash Balance Forecast
                </h3>
                <p className="text-xs text-muted-foreground">
                  {!hasOperatingInputs
                    ? "Deterministic projection updates live from your entered figures."
                    : analysis.breakEvenMonth !== null
                    ? `Projected cash-flow break-even at Month ${analysis.breakEvenMonth}.`
                    : "Models compounding MRR against total monthly burn."}
                </p>
              </div>
              {hasOperatingInputs && (
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border",
                    analysis.defaultAlive
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                  )}
                >
                  {analysis.defaultAlive ? "Default Alive" : "Raise Window"}
                </span>
              )}
            </div>

            <div className="flex items-end gap-1.5 h-44 pt-4 border-b border-border pb-2">
              {analysis.projection.map((point) => {
                const heightPct = Math.max(4, Math.round((point.cash / maxChartValue) * 100));
                const isLow = point.cash > 0 && point.cash < analysis.effectiveMonthlyBurn * 3;
                return (
                  <div
                    key={point.monthIndex}
                    className="group relative flex-1 flex flex-col items-center justify-end h-full"
                    title={`${point.label}: Cash ${formatUsd(point.cash)} | MRR ${formatUsd(point.revenue)}`}
                  >
                    <div
                      style={{ height: `${point.cash === 0 ? 3 : heightPct}%` }}
                      className={cn(
                        "w-full rounded-t-md transition-[height,background-color] duration-200",
                        point.cash === 0
                          ? "bg-muted"
                          : isLow
                          ? "bg-amber-500/80 group-hover:bg-amber-500"
                          : "bg-blue-600 group-hover:bg-blue-500",
                      )}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-[10px] font-mono text-muted-foreground pt-2">
              <span>{analysis.projection[0]?.label}</span>
              <span>{analysis.projection[8]?.label}</span>
              <span>{analysis.projection[17]?.label}</span>
            </div>
          </div>

          {/* Post-Round Exit Value Scenarios */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-foreground">
                Post-Round Exit Payout Scenarios
              </h3>
              <p className="text-xs text-muted-foreground">
                Formula output for your {analysis.postRoundFounderEquityPct}% post-round stake (with a standard 20% future-round dilution factor).
              </p>
            </div>
            <div className="space-y-2.5">
              {equityScenarios.slice(0, 4).map((scenario) => (
                <div
                  key={scenario.targetValuation}
                  className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3"
                >
                  <div>
                    <p className="text-xs font-bold text-foreground">{scenario.label}</p>
                    <p className="text-[10px] text-muted-foreground">Exit Valuation: {formatUsd(scenario.targetValuation)}</p>
                  </div>
                  <span className="font-display text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {formatUsd(scenario.estimatedPayout)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link href="/dashboard/pitch-validator">
                <Button size="sm" variant="outline" className="rounded-xl text-xs font-semibold gap-1.5">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" /> Validate Pitch Deck
                </Button>
              </Link>
              <Link href="/dashboard/warm-intros">
                <Button size="sm" className="rounded-xl text-xs font-semibold gap-1.5">
                  <Handshake className="h-3.5 w-3.5" /> Request Investor Intros
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
