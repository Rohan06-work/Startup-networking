"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building,
  ShieldCheck,
  Zap,
  TrendingUp,
  DollarSign,
  Award,
  Sparkles,
  ArrowRight,
  Send,
  Users,
  MapPin,
  Clock,
  Compass
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { Button } from "@/components/ui/button";
import { EquityCalculatorService } from "@/lib/services/EquityCalculatorService";

export interface JobEquityDossierCardProps {
  id: string;
  title: string;
  startupName: string;
  startupLogo?: string;
  location: string;
  isRemote?: boolean;
  salaryMin: number;
  salaryMax: number;
  equityPct: number; // e.g. 0.5%
  runwayMonths?: number;
  runwayTier?: "OVER_18_MO" | "FROM_12_TO_18_MO" | "UNDER_12_MO" | "BOOTSTRAPPED_PROFITABLE";
  investors?: string[]; // e.g. ["Sequoia", "YC", "Founders Fund"]
  warmIntroName?: string;
  warmIntroRole?: string;
  matchScore?: number; // 0 to 100
  tags?: string[];
  onApplyClick?: (jobId: string) => void;
}

export function JobEquityDossierCard({
  id,
  title,
  startupName,
  startupLogo,
  location,
  isRemote = true,
  salaryMin = 0,
  salaryMax = 0,
  equityPct = 0,
  runwayMonths,
  runwayTier,
  investors = [],
  warmIntroName,
  warmIntroRole,
  matchScore,
  tags = [],
  onApplyClick,
}: JobEquityDossierCardProps) {
  const [sliderValuation, setSliderValuation] = useState<number>(100_000_000); // $100M default

  const estimatedPayout = EquityCalculatorService.calculatePayout(sliderValuation, equityPct, 0.8);
  const payoutAt50M = EquityCalculatorService.calculatePayout(50_000_000, equityPct, 0.8);
  const payoutAt250M = EquityCalculatorService.calculatePayout(250_000_000, equityPct, 0.8);

  const runwayLabel =
    runwayTier === "BOOTSTRAPPED_PROFITABLE"
      ? "Profitable / Bootstrapped"
      : runwayTier === "OVER_18_MO" && runwayMonths
      ? `Runway: >${runwayMonths} Mo`
      : runwayMonths
      ? `Runway: ${runwayMonths} Mo`
      : null;

  return (
    <div className="group relative rounded-3xl border border-slate-200/80 bg-card/90 dark:border-white/[0.08] dark:bg-card/70 p-6 backdrop-blur-xl transition-all duration-300 hover:border-indigo-500/40 hover:shadow-[0_8px_30px_rgba(79,70,229,0.12)] text-left flex flex-col justify-between gap-5">
      {/* ── Top Header & Match Indicator ── */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            {typeof matchScore === "number" && (
              <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full mb-1">
                <Sparkles className="h-3 w-3" />
                {matchScore}% Career Synergy
              </span>
            )}
            <Link href={`/dashboard/jobs/${id}`}>
              <h3 className="font-display font-black text-lg sm:text-xl text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                {title}
              </h3>
            </Link>
            <p className="text-xs font-bold text-muted-foreground mt-0.5">
              {startupName} • {isRemote ? "Remote" : location}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400">
              ${(salaryMin / 1000).toFixed(0)}k – ${(salaryMax / 1000).toFixed(0)}k
            </p>
            <p className="text-[10px] font-bold text-muted-foreground">
              +{equityPct}% Equity
            </p>
          </div>
        </div>

        {/* ── VC Pedigree & Runway Health Badges (Otta Benchmark) ── */}
        {(runwayLabel || (investors && investors.length > 0) || warmIntroName) && (
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          {/* Runway Radar Pill */}
          {runwayLabel && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              <ShieldCheck className="h-3 w-3" />
              {runwayLabel}
            </span>
          )}

          {/* VC Investors Pill */}
          {investors && investors.length > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
              Backed by {investors.join(", ")}
            </span>
          )}

          {/* Warm Intro Pill */}
          {warmIntroName && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
              <Compass className="h-3 w-3" />
              Connected via {warmIntroName}
            </span>
          )}
        </div>
        )}

        {/* ── Interactive Equity Exit Simulator (Wellfound Benchmark) ── */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-card/60 p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-indigo-500" />
              <span className="text-[11px] font-black uppercase tracking-wider text-foreground">
                Equity Exit Simulator ({equityPct}%)
              </span>
            </div>
            <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">
              ${(estimatedPayout / 1000).toLocaleString()}k Payout
            </span>
          </div>

          <p className="text-[10px] text-muted-foreground font-medium mb-3">
            Simulated exit at <strong>${(sliderValuation / 1_000_000).toFixed(0)}M valuation</strong> (with 20% estimated round dilution).
          </p>

          <input
            type="range"
            min={10_000_000}
            max={500_000_000}
            step={10_000_000}
            value={sliderValuation}
            onChange={(e) => setSliderValuation(Number(e.target.value))}
            className="w-full h-1.5 bg-slate-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-indigo-600 mb-3"
          />

          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            <div className="p-2 rounded-xl bg-white dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700">
              <p className="text-[9px] font-bold text-muted-foreground uppercase">$50M Series A Exit</p>
              <p className="text-xs font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                ${(payoutAt50M / 1000).toFixed(0)}k
              </p>
            </div>
            <div className="p-2 rounded-xl bg-white dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700">
              <p className="text-[9px] font-bold text-muted-foreground uppercase">$250M Category Leader</p>
              <p className="text-xs font-black text-indigo-600 dark:text-indigo-400 mt-0.5">
                ${(payoutAt250M / 1000).toFixed(0)}k
              </p>
            </div>
          </div>
        </div>

        {/* ── Skills ── */}
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-zinc-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* ── Bottom Actions ── */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
        <Link
          href={`/dashboard/jobs/${id}`}
          className="text-xs font-bold text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
        >
          Full Job Dossier <ArrowRight className="h-3 w-3" />
        </Link>

        <Button
          onClick={() => onApplyClick && onApplyClick(id)}
          size="sm"
          className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider shadow-md shadow-indigo-500/20 flex items-center gap-1.5 active:scale-95"
        >
          <Send className="h-3 w-3" />
          Apply With 1-Click
        </Button>
      </div>
    </div>
  );
}
