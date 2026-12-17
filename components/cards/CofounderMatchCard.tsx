"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  Users,
  Compass,
  ArrowRight,
  ShieldCheck,
  Code2,
  TrendingUp,
  Scale,
  Rocket,
  CheckCircle2,
  Clock
} from "lucide-react";
import { cn, cleanImageSrc } from "@/lib/utils/helpers";
import { Button } from "@/components/ui/button";

export interface CofounderMatchCardProps {
  id: string;
  name: string;
  headline: string;
  avatarUrl?: string;
  compatibilityScore?: number; // e.g. 98%
  candidateArchetype: "HACKER" | "HIPSTER" | "HUSTLER";
  userArchetype?: "HACKER" | "HIPSTER" | "HUSTLER";
  equitySplitPreference?: string; // e.g. "Equal 50/50 Split"
  thesisTags?: string[];
  location?: string;
  onInitiateTrialClick?: (cofounderId: string) => void;
}

export function CofounderMatchCard({
  id,
  name,
  headline,
  avatarUrl,
  compatibilityScore = 96,
  candidateArchetype = "HACKER",
  userArchetype = "HUSTLER",
  equitySplitPreference = "Default 50/50 Split",
  thesisTags = ["Autonomous AI Agents", "B2B SaaS", "DevTools"],
  location = "San Francisco / Remote",
  onInitiateTrialClick,
}: CofounderMatchCardProps) {
  const [optInStatus, setOptInStatus] = useState<"IDLE" | "REQUESTED">("IDLE");

  const handleOptIn = () => {
    setOptInStatus(optInStatus === "IDLE" ? "REQUESTED" : "IDLE");
    if (onInitiateTrialClick) onInitiateTrialClick(id);
  };

  return (
    <div className="group relative rounded-3xl border border-slate-200/80 bg-card/90 dark:border-white/[0.08] dark:bg-card/70 p-6 backdrop-blur-xl transition-all duration-300 hover:border-purple-500/40 hover:shadow-[0_8px_30px_rgba(168,85,247,0.12)] text-left flex flex-col justify-between gap-5">
      {/* ── Top Header & Compatibility Score ── */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200/60 dark:border-purple-800/40 flex items-center justify-center text-purple-600 font-black text-sm">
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
                <h3 className="font-display font-black text-base text-foreground group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                  {name}
                </h3>
              </Link>
              <p className="text-xs text-muted-foreground font-semibold line-clamp-1">
                {headline}
              </p>
            </div>
          </div>

          {/* YC-Style Double Opt-in Match Score */}
          <div className="shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-300/80 dark:border-purple-700/60 text-purple-700 dark:text-purple-300 shadow-xs">
            <Sparkles className="h-4 w-4 text-purple-600" />
            <span className="text-xs font-black tracking-tight">{compatibilityScore}% Match</span>
          </div>
        </div>

        {/* ── Archetype Balance Indicator (YC Co-founder Pattern) ── */}
        <div className="rounded-2xl border border-purple-500/20 bg-purple-500/[0.04] p-3.5 mb-4">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-muted-foreground">Complementary Balance:</span>
            <span className="text-purple-700 dark:text-purple-300 font-black">
              {userArchetype} (You) + {candidateArchetype} (Partner)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase bg-indigo-500/10 text-indigo-600 border border-indigo-500/20">
              {userArchetype === "HUSTLER" ? "Growth / CEO" : "Product Architect"}
            </span>
            <span className="text-muted-foreground font-bold">⇄</span>
            <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
              {candidateArchetype === "HACKER" ? "Fullstack CTO" : "Growth Operator"}
            </span>
          </div>
        </div>

        {/* ── Equity Philosophy & Location ── */}
        <div className="flex flex-wrap items-center gap-2 mb-4 text-xs">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700 font-bold">
            <Scale className="h-3 w-3 text-indigo-500" />
            {equitySplitPreference}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700 font-medium">
            <Compass className="h-3 w-3 text-slate-400" />
            {location}
          </span>
        </div>

        {/* ── Thesis / Mutual Interests ── */}
        <div className="flex flex-wrap gap-1.5">
          {thesisTags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-zinc-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* ── Bottom Action: 14-Day Trial Sprint Kickoff ── */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
        <div className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
          <Clock className="h-3.5 w-3.5 text-purple-500" />
          <span>Double Opt-In Sandbox</span>
        </div>

        <Button
          onClick={handleOptIn}
          size="sm"
          className={cn(
            "rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 active:scale-95",
            optInStatus === "REQUESTED"
              ? "bg-purple-700 text-white"
              : "bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-500/20"
          )}
        >
          <Rocket className="h-3.5 w-3.5" />
          {optInStatus === "REQUESTED" ? "Sprint Proposed ✓" : "Propose 14-Day Trial"}
        </Button>
      </div>
    </div>
  );
}
