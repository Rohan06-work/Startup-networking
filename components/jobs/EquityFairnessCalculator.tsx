"use client";

import React from "react";
import { PieChart, TrendingUp, AlertCircle, CheckCircle2, ChevronRight } from "lucide-react";

interface EquityFairnessCalculatorProps {
  equityMin?: number | null;
  equityMax?: number | null;
  salaryMax?: number | null;
  stage?: string | null;
  roleType?: string;
}

export function EquityFairnessCalculator({
  equityMin,
  equityMax,
  salaryMax,
  stage,
  roleType = "full-time",
}: EquityFairnessCalculatorProps) {
  if (!equityMax || equityMax <= 0 || roleType !== "full-time") return null;

  const getBenchmark = (stg: string) => {
    switch (stg?.toLowerCase()) {
      case "idea":
      case "pre-seed":
        return { expectedMin: 1.0, expectedMax: 5.0, label: "Founding Engineer (1-5%)" };
      case "seed":
        return { expectedMin: 0.5, expectedMax: 2.0, label: "Early Engineer (0.5-2%)" };
      case "series-a":
        return { expectedMin: 0.1, expectedMax: 0.5, label: "Core Engineer (0.1-0.5%)" };
      case "series-b":
      case "growth":
        return { expectedMin: 0.01, expectedMax: 0.1, label: "Growth Stage (0.01-0.1%)" };
      default:
        return { expectedMin: 0.5, expectedMax: 2.0, label: "Standard Seed (0.5-2%)" };
    }
  };

  const benchmark = getBenchmark(stage || "seed");
  const actualEquity = equityMax;

  let assessment = "Fair Market";
  let colorClass = "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400";
  let Icon = CheckCircle2;

  if (actualEquity < benchmark.expectedMin) {
    assessment = "Below Market";
    colorClass = "bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400";
    Icon = AlertCircle;
  } else if (actualEquity >= benchmark.expectedMax) {
    assessment = "Highly Generous";
    colorClass = "bg-indigo-500/10 border-indigo-500/20 text-indigo-600 dark:text-indigo-400";
    Icon = TrendingUp;
  }

  return (
    <div className="rounded-2xl border border-border/70 bg-card/60 p-5 mt-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <PieChart className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-display text-sm font-black text-foreground">Equity Fairness Check</h3>
        </div>
        <div className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${colorClass}`}>
          <Icon className="h-3 w-3" />
          {assessment}
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-sm">
        <div className="flex flex-col gap-1 p-3 rounded-xl bg-muted/30 border border-border">
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Market Benchmark</span>
          <span className="font-bold text-foreground">{benchmark.expectedMin}% - {benchmark.expectedMax}%</span>
          <span className="text-xs font-medium text-muted-foreground">{benchmark.label} for {stage || "Seed"}</span>
        </div>

        <ChevronRight className="h-5 w-5 text-muted-foreground" />

        <div className={`flex flex-col gap-1 p-3 rounded-xl border ${colorClass.replace("text-", "").replace("dark:text-", "")} bg-background`}>
          <span className="text-[10px] font-black uppercase tracking-widest opacity-80">This Offer (Max)</span>
          <span className="font-bold text-lg leading-none mt-0.5">{actualEquity}%</span>
          <span className="text-xs font-medium opacity-80">Subject to vesting</span>
        </div>
      </div>

      {assessment === "Below Market" && (
        <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
          The proposed equity is lower than standard benchmarks for a {stage || "Seed"} stage startup. 
          Ensure you negotiate for a higher base salary ({salaryMax ? `$${Math.round(salaryMax/1000)}k offered` : "No salary listed"}) to offset the equity difference.
        </p>
      )}
    </div>
  );
}
