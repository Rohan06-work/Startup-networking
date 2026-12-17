"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Zap,
  DollarSign,
  Award,
  Sparkles,
  Clock,
  Send,
  ExternalLink,
  GitCommit,
  GraduationCap,
  Briefcase
} from "lucide-react";
import { cn, cleanImageSrc } from "@/lib/utils/helpers";
import { Button } from "@/components/ui/button";

export interface CandidateTalentCardProps {
  id: string;
  name: string;
  headline: string;
  avatarUrl?: string;
  trustScore?: number; // 300 to 900
  noticePeriodDays?: number; // 0 = immediate, 15, 30, etc.
  currentCtc?: string; // e.g. "$135,000"
  expectedCtc?: string; // e.g. "$160,000"
  minEquityPct?: number; // e.g. 0.5%
  topSkills?: string[];
  educationTier?: "TIER_1_PLUS" | "TIER_1" | "TIER_2";
  educationLabel?: string; // "IIT Delhi" / "Stanford"
  commitCountLast90Days?: number;
  prVelocityPercentile?: number; // e.g. 96
  matchScorePct?: number; // e.g. 94%
  responseSlaHours?: number; // e.g. 48
  onPitchAiClick?: (candidateId: string) => void;
}

export function CandidateTalentCard({
  id,
  name,
  headline,
  avatarUrl,
  trustScore = 840,
  noticePeriodDays = 0,
  currentCtc = "$135k",
  expectedCtc = "$165k",
  minEquityPct = 0.5,
  topSkills = ["Next.js 15", "TypeScript", "Postgres", "LangGraph"],
  educationTier = "TIER_1",
  educationLabel = "IIT Bombay / Top 1%",
  commitCountLast90Days = 482,
  prVelocityPercentile = 95,
  matchScorePct = 94,
  responseSlaHours = 48,
  onPitchAiClick,
}: CandidateTalentCardProps) {
  const isImmediate = noticePeriodDays === 0;

  return (
    <div className="group relative rounded-3xl border border-slate-200/80 bg-card/90 dark:border-white/[0.08] dark:bg-card/70 p-6 backdrop-blur-xl transition-all duration-300 hover:border-emerald-500/40 hover:shadow-[0_8px_30px_rgba(16,185,129,0.1)] text-left flex flex-col justify-between gap-5">
      {/* ── Top Row: Candidate Identity + Trust Score Pill ── */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/60 dark:border-indigo-800/40 flex items-center justify-center text-indigo-600 font-black text-sm">
              {avatarUrl ? (
                <Image
                  src={cleanImageSrc(avatarUrl)}
                  alt={name}
                  fill
                  className="object-cover"
                  unoptimized={cleanImageSrc(avatarUrl).startsWith("data:")}
                />
              ) : (
                name.charAt(0).toUpperCase()
              )}
            </div>

            <div>
              <Link href={`/dashboard/founders/${id}`}>
                <h3 className="font-display font-black text-base text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {name}
                </h3>
              </Link>
              <p className="text-xs text-muted-foreground font-semibold line-clamp-1">
                {headline}
              </p>
            </div>
          </div>

          {/* Cutshort 300-900 Trust Score Pill */}
          <div className="shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300/80 dark:border-emerald-700/60 text-emerald-700 dark:text-emerald-300 shadow-xs">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span className="text-xs font-black tracking-tight">{trustScore}</span>
            <span className="text-[10px] font-bold text-muted-foreground">/ 900 Trust</span>
          </div>
        </div>

        {/* ── Cutshort Status Chips (Notice Period, Compensation & Pedigree) ── */}
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          {/* Notice Period Chip */}
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider border",
              isImmediate
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shadow-2xs"
                : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30"
            )}
          >
            <Zap className="h-3 w-3" />
            {isImmediate ? "⚡ Immediate Joiner (0d)" : `${noticePeriodDays}d Notice`}
          </span>

          {/* Compensation Comparison Chip */}
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
            <DollarSign className="h-3 w-3 text-emerald-500" />
            {currentCtc} ➔ <strong className="text-foreground">{expectedCtc}</strong>
          </span>

          {/* Equity Floor */}
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20">
            <Award className="h-3 w-3" />
            Min {minEquityPct}% Equity
          </span>

          {/* Pedigree Pill */}
          {educationLabel && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
              <GraduationCap className="h-3 w-3" />
              {educationLabel}
            </span>
          )}
        </div>

        {/* ── AI Match Signals & GitHub Velocity Box ── */}
        <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/[0.04] p-3.5 mb-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              AI Match Signals ({matchScorePct}% Synergy)
            </span>
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              Top {100 - prVelocityPercentile}% PR Velocity
            </span>
          </div>
          <p className="text-xs text-muted-foreground font-medium leading-relaxed">
            Verified <strong>{commitCountLast90Days} commits</strong> in last 90 days. High-conviction alignment with distributed systems and zero-overhead shipping.
          </p>
        </div>

        {/* ── Top Skills ── */}
        <div className="flex flex-wrap gap-1.5">
          {topSkills.map((skill) => (
            <span
              key={skill}
              className="rounded-lg bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-zinc-300"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* ── Bottom Action Row: 48h SLA & Pitch Button ── */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
        <div className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
          <Clock className="h-3.5 w-3.5 text-emerald-500" />
          <span>{responseSlaHours}h Reply SLA</span>
        </div>

        <Button
          onClick={() => onPitchAiClick && onPitchAiClick(id)}
          size="sm"
          className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider shadow-md shadow-emerald-500/20 flex items-center gap-1.5 active:scale-95"
        >
          <Send className="h-3.5 w-3.5" />
          Pitch via AI
        </Button>
      </div>
    </div>
  );
}
