"use client";

import React, { useState } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogTrigger
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { 
  TrendingUp, 
  DollarSign, 
  Sparkles, 
  ShieldCheck, 
  Info,
  Building2,
  Coins
} from "lucide-react";
import { cn, formatSalary } from "@/lib/utils/helpers";
import { inferCurrencyFromLocation, getCurrencySymbol } from "@/lib/money/compensation";

interface JobEquitySimulatorProps {
  jobTitle: string;
  startupName: string;
  equityPercent: number; // e.g. 1.0%
  baseSalary: number;
  location?: string | null;
  currency?: string;
  trigger?: React.ReactNode;
}

const EXIT_PRESETS = [
  { label: "$25M (Seed/A Exit)", value: 25_000_000 },
  { label: "$100M (Series B/C)", value: 100_000_000 },
  { label: "$500M (Growth/Unicorn)", value: 500_000_000 },
  { label: "$1B (IPO / Megadeal)", value: 1_000_000_000 },
];

export function JobEquitySimulator({
  jobTitle,
  startupName,
  equityPercent,
  baseSalary,
  location,
  currency,
  trigger
}: JobEquitySimulatorProps) {
  const [exitValuation, setExitValuation] = useState<number>(100_000_000); // default $100M
  const [estimatedDilutionPercent, setEstimatedDilutionPercent] = useState<number>(25); // 25% dilution

  const inferredCurrency = inferCurrencyFromLocation(location, currency);
  const symbol = currency || getCurrencySymbol(inferredCurrency);
  const locale = inferredCurrency === "INR" ? "en-IN" : "en-US";
  const baseSalaryDisplay =
    baseSalary > 0 ? `${formatSalary(baseSalary, baseSalary, location)}/yr` : "Undisclosed";

  const effectiveEquity = (equityPercent / 100) * ((100 - estimatedDilutionPercent) / 100);
  const projectedPayout = Math.round(exitValuation * effectiveEquity);
  const fourYearCash = baseSalary * 4;
  const totalFourYearValue = fourYearCash + projectedPayout;

  const formattedExit = `$${(exitValuation / 1_000_000).toFixed(0)}M`;
  const formattedPayout = `${symbol}${projectedPayout.toLocaleString(locale)}`;
  const formattedTotal = `${symbol}${totalFourYearValue.toLocaleString(locale)}`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <button className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 underline underline-offset-2 transition-colors cursor-pointer">
            <Coins className="h-3 w-3 shrink-0" />
            Simulate Exit Upside →
          </button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg rounded-3xl bg-card border-border/80 backdrop-blur-2xl p-6 sm:p-7 shadow-xl">
        <DialogHeader className="mb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 w-fit mb-2">
            <TrendingUp className="h-3 w-3" /> Wellfound-Style Equity Simulator
          </div>
          <DialogTitle className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Startup Equity Exit Calculator
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Project your estimated net financial return for <span className="font-bold text-foreground">{jobTitle}</span> at <span className="font-bold text-foreground">{startupName}</span>.
          </DialogDescription>
        </DialogHeader>

        {/* Current Compensation Basis */}
        <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-border/70 mb-5">
          <div>
            <span className="text-[11px] font-bold text-muted-foreground uppercase">Equity Offered</span>
            <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">
              {equityPercent.toFixed(2)}%
            </p>
          </div>
          <div>
            <span className="text-[11px] font-bold text-muted-foreground uppercase">Base Salary</span>
            <p className="text-lg font-black text-foreground">
              {baseSalaryDisplay}
            </p>
          </div>
        </div>

        {/* Valuation Slider */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-foreground">
              Target Exit Valuation
            </label>
            <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
              {formattedExit}
            </span>
          </div>

          <Slider
            min={10_000_000}
            max={1_000_000_000}
            step={5_000_000}
            value={[exitValuation]}
            onValueChange={(vals) => setExitValuation(vals[0])}
            className="w-full"
          />

          {/* Quick Presets */}
          <div className="flex flex-wrap gap-1.5">
            {EXIT_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => setExitValuation(preset.value)}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border",
                  exitValuation === preset.value
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                    : "bg-card text-muted-foreground hover:text-foreground border-border/70"
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground">
                Estimated Future Round Dilution
              </label>
              <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">
                {estimatedDilutionPercent}% dilution
              </span>
            </div>
            <Slider
              min={0}
              max={60}
              step={5}
              value={[estimatedDilutionPercent]}
              onValueChange={(vals) => setEstimatedDilutionPercent(vals[0])}
              className="w-full"
            />
          </div>
        </div>

        {/* Projected Outcome Card */}
        <div className="rounded-2xl bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/30 p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-muted-foreground">Estimated Net Equity Payout</span>
            <span className="text-xs text-muted-foreground font-semibold">After ~{estimatedDilutionPercent}% dilution</span>
          </div>
          <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
            {formattedPayout}
          </div>

          <div className="mt-3 pt-3 border-t border-emerald-500/20 flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-semibold">Total 4-Yr Financial Package (Cash + Equity):</span>
            <span className="font-black text-foreground">{formattedTotal}</span>
          </div>
        </div>

        {/* Explanatory Disclaimers */}
        <div className="flex items-start gap-2 text-[11px] text-muted-foreground leading-relaxed">
          <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
          <p>
            Assumes 4-year vesting with a 1-year cliff and ~{estimatedDilutionPercent}% cumulative dilution across follow-on rounds. Pre-tax estimate excluding strike-price cost and liquidation preferences.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
