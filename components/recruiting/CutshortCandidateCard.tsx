"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  Zap, 
  Award, 
  DollarSign, 
  Send, 
  ExternalLink, 
  CheckCircle2, 
  TrendingUp, 
  Building2,
  Code2
} from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { type CutshortProfileSignals, type CandidateNoticePeriod, type TrustScoreBreakdown } from "@/types/trust.types";
import { cn } from "@/lib/utils/helpers";

export interface CutshortCandidateProps {
  candidate: {
    id: string;
    fullName: string;
    username: string;
    avatarUrl?: string | null;
    headline: string;
    location?: string;
    skills: string[];
    matchScore: number;
    trustScore: TrustScoreBreakdown;
    noticePeriod: CandidateNoticePeriod;
    signals: CutshortProfileSignals;
  };
  onPitchCandidate?: (candidateId: string) => void;
}

export function CutshortCandidateCard({ candidate, onPitchCandidate }: CutshortCandidateProps) {
  const [hasPitched, setHasPitched] = useState(false);

  const trustColor = candidate.trustScore.overallScore >= 780
    ? "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300/80 dark:border-emerald-700/60 shadow-xs"
    : candidate.trustScore.overallScore >= 680
    ? "text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border-blue-300/80 dark:border-blue-700/60"
    : "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-300/80 dark:border-amber-700/60";

  const handlePitch = (e: React.MouseEvent) => {
    e.preventDefault();
    setHasPitched(true);
    onPitchCandidate?.(candidate.id);
  };

  return (
    <div className="group card-surface rounded-2xl p-5 sm:p-6 transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-glow-mint flex flex-col justify-between">
      <div>
        {/* Header: Avatar, Name, Trust Score */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <Avatar 
              src={candidate.avatarUrl || undefined} 
              name={candidate.fullName} 
              className="h-12 w-12 rounded-xl ring-2 ring-emerald-500/20 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 truncate">
                <Link 
                  href={`/dashboard/founders/${candidate.username}`}
                  className="font-bold text-base text-foreground hover:text-emerald-600 transition-colors truncate"
                >
                  {candidate.fullName}
                </Link>
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              </div>
              <p className="text-xs text-muted-foreground font-semibold truncate mt-0.5">
                {candidate.headline} {candidate.location ? `• ${candidate.location}` : ""}
              </p>
            </div>
          </div>

          {/* Cutshort-style Trust Score Badge (300-900) */}
          <div className={cn("shrink-0 px-3 py-1 rounded-xl border flex flex-col items-end", trustColor)}>
            <div className="flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-emerald-600" />
              <span className="text-xs font-black tracking-tight">{candidate.trustScore.overallScore}</span>
              <span className="text-[10px] font-bold text-muted-foreground">/ 900</span>
            </div>
            <span className="text-[9px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              {candidate.trustScore.tier} Trust
            </span>
          </div>
        </div>

        {/* Notice Period & Compensation Strip */}
        <div className="flex flex-wrap items-center gap-2 mb-3.5">
          {/* Notice Period Pill */}
          <span className={cn(
            "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border",
            candidate.noticePeriod.status === "immediate"
              ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300/80 dark:border-emerald-700/60 animate-pulse"
              : candidate.noticePeriod.status === "15_days"
              ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-300/80 dark:border-blue-700/60"
              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-border/70"
          )}>
            <Zap className="h-3 w-3 text-emerald-600" />
            {candidate.noticePeriod.label}
          </span>

          {/* Current vs Expected CTC */}
          {(candidate.noticePeriod.currentCtc || candidate.noticePeriod.expectedCtc) && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-border/70 text-muted-foreground">
              <DollarSign className="h-3 w-3 text-muted-foreground" />
              {candidate.noticePeriod.currentCtc && <span>{candidate.noticePeriod.currentCtc} ➔ </span>}
              <span className="font-bold text-foreground">{candidate.noticePeriod.expectedCtc}</span>
              {candidate.noticePeriod.equityMinPercent && (
                <span className="text-emerald-600 font-bold ml-1">+{candidate.noticePeriod.equityMinPercent}% Eq</span>
              )}
            </span>
          )}

          {/* AI Match Score Pill */}
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/60">
            <Sparkles className="h-3 w-3 text-purple-600" />
            {candidate.matchScore}% Synergy
          </span>
        </div>

        {/* Pre-Computed AI Profile Signals */}
        <div className="rounded-xl bg-slate-50/80 dark:bg-card/80 border border-border/60 p-3 mb-3.5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <Award className="h-3.5 w-3.5 text-amber-500 shrink-0" />
            <span>{candidate.signals.educationPedigree.label}</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>
              {candidate.signals.velocityPercentile 
                ? `Top ${100 - candidate.signals.velocityPercentile}% Velocity Builder (GitHub Verified)` 
                : "Active Open-Source Contributor"}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
            <Building2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
            <span>
              {candidate.signals.startupExperience === "funded_startup"
                ? "Prior High-Growth Venture Experience"
                : "Proven Full-Lifecycle Product Delivery"}
            </span>
          </div>
        </div>

        {/* Top Skills Pills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {candidate.skills.slice(0, 5).map((skill) => (
            <span
              key={skill}
              className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-border/60"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Footer: 48h SLA & Actions */}
      <div className="pt-3 border-t border-border/70 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
          <Clock className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
          <span>48h Response SLA Active</span>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/dashboard/founders/${candidate.username}`}>
            <Button size="sm" variant="outline" className="h-8 text-xs font-bold px-3">
              Proof-of-Work
            </Button>
          </Link>
          <Button
            size="sm"
            onClick={handlePitch}
            className={cn(
              "h-8 text-xs font-black px-3.5 transition-all",
              hasPitched
                ? "bg-emerald-600 text-white"
                : "bg-slate-900 text-white hover:bg-emerald-600 dark:bg-white dark:text-slate-900 dark:hover:bg-emerald-400"
            )}
          >
            {hasPitched ? (
              <>
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Pitched
              </>
            ) : (
              <>
                <Sparkles className="h-3 w-3 mr-1 text-emerald-400" />
                Pitch Candidate →
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
