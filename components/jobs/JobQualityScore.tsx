"use client";

import React from "react";
import { ShieldCheck, Info, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface JobQualityScoreProps {
  salaryMin?: number | null;
  salaryMax?: number | null;
  equityMin?: number | null;
  equityMax?: number | null;
  descriptionLength: number;
  tagsCount: number;
}

export function JobQualityScore({
  salaryMin,
  salaryMax,
  equityMin,
  equityMax,
  descriptionLength,
  tagsCount,
}: JobQualityScoreProps) {
  let score = 0;
  const factors = [];

  const hasSalary = !!salaryMin && !!salaryMax;
  const hasEquity = !!equityMin && !!equityMax;
  
  if (hasSalary) {
    score += 30;
    factors.push({ label: "Explicit Salary Range", passed: true, points: 30 });
  } else {
    factors.push({ label: "Missing Salary Range", passed: false, points: 30 });
  }

  if (hasEquity) {
    score += 25;
    factors.push({ label: "Explicit Equity Range", passed: true, points: 25 });
  } else {
    factors.push({ label: "Missing Equity Range", passed: false, points: 25 });
  }

  if (descriptionLength > 200) {
    score += 25;
    factors.push({ label: "Detailed Role Description", passed: true, points: 25 });
  } else {
    factors.push({ label: "Brief Role Description", passed: false, points: 25 });
  }

  if (tagsCount >= 3) {
    score += 20;
    factors.push({ label: "Clear Tech Stack / Skills", passed: true, points: 20 });
  } else {
    factors.push({ label: "Missing Specific Skills", passed: false, points: 20 });
  }

  const getScoreColor = () => {
    if (score >= 80) return "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    if (score >= 50) return "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20";
    return "text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20";
  };

  const scoreLabel = score >= 80 ? "High Quality" : score >= 50 ? "Standard" : "Low Detail";

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={`cursor-help inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 transition-all hover:scale-105 ${getScoreColor()}`}>
            <ShieldCheck className="h-4 w-4" />
            <div className="flex flex-col text-left">
              <span className="text-[9px] font-black uppercase tracking-wider opacity-80 leading-none mb-0.5">Role Quality Score</span>
              <span className="text-sm font-black leading-none">{score}/100 <span className="opacity-70 font-semibold ml-1">· {scoreLabel}</span></span>
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="start" className="w-64 p-4 shadow-xl border-white/10 bg-card/80 dark:bg-card/80 backdrop-blur-xl rounded-2xl">
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h4 className="font-display font-bold text-foreground text-sm">Transparency Check</h4>
            </div>
            {factors.map((f, i) => (
              <div key={i} className="flex items-start justify-between gap-3 text-xs">
                <div className="flex items-start gap-2">
                  {f.passed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <span className={f.passed ? "text-zinc-200" : "text-zinc-400"}>{f.label}</span>
                </div>
                <span className={`font-mono text-[10px] ${f.passed ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-500"}`}>
                  {f.passed ? "+" : "0"}{f.points}
                </span>
              </div>
            ))}
            <div className="pt-2 border-t border-white/10 mt-2 text-[10px] text-zinc-500 leading-relaxed">
              We score jobs based on transparency. Roles that state upfront salary and equity attract 3x more qualified candidates.
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
