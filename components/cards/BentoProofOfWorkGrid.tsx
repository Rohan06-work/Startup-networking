"use client";

import React from "react";
import Link from "next/link";
import {
  Code2,
  GitCommit,
  Flame,
  ShieldCheck,
  Trophy,
  Sparkles,
  ExternalLink,
  Layers,
  Star,
  CheckCircle2,
  Lock,
  ArrowUpRight
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";

export interface BentoProjectItem {
  title: string;
  description: string;
  liveUrl?: string;
  repoUrl?: string;
  stars?: number;
  stack: string[];
}

export interface BentoProofOfWorkGridProps {
  username: string;
  fullName: string;
  trustScore?: number; // 300 to 900
  buildStreakDays?: number;
  totalCommitsLast90Days?: number;
  sparkline?: number[];
  topLanguages?: Array<{ name: string; percent: number; color: string }>;
  projects?: BentoProjectItem[];
  bountiesSolvedCount?: number;
  escrowEarnedUsd?: number;
}

export function BentoProofOfWorkGrid({
  username,
  fullName,
  trustScore = 840,
  buildStreakDays = 64,
  totalCommitsLast90Days = 482,
  sparkline = [14, 22, 18, 28, 35, 30, 48, 42, 55, 62, 58, 70],
  topLanguages = [
    { name: "TypeScript", percent: 56, color: "bg-blue-500" },
    { name: "Rust", percent: 26, color: "bg-orange-500" },
    { name: "Python", percent: 12, color: "bg-emerald-500" },
    { name: "Go", percent: 6, color: "bg-cyan-500" },
  ],
  projects = [
    {
      title: "Agentic-Router-v2",
      description: "Low-latency edge router routing model prompts to Gemini 2.0 with sub-80ms first-byte stream.",
      liveUrl: "https://agentic-router.vercel.app",
      repoUrl: `https://github.com/${username}/agentic-router`,
      stars: 124,
      stack: ["Next.js 16", "TypeScript", "Vercel Edge"],
    },
    {
      title: "Zk-Identity-Anchor",
      description: "Zero-knowledge credential proof verifier integrated with Supabase RLS policies.",
      repoUrl: `https://github.com/${username}/zk-anchor`,
      stars: 88,
      stack: ["Rust", "Wasm", "Supabase"],
    },
  ],
  bountiesSolvedCount = 5,
  escrowEarnedUsd = 4500,
}: BentoProofOfWorkGridProps) {
  const maxSpark = Math.max(...sparkline, 1);

  return (
    <div className="space-y-4 text-left">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 mb-1.5">
            <Sparkles className="h-3 w-3" /> Peerlist &amp; Contra Proof-of-Work Standard
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            Proof of Velocity™ Dossier
          </h2>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300/80 dark:border-emerald-700/60 text-emerald-700 dark:text-emerald-300 shadow-xs">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span className="text-xs font-black tracking-tight">{trustScore}</span>
          <span className="text-[10px] font-bold text-muted-foreground">/ 900 Trust</span>
        </div>
      </div>

      {/* ── Bento Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Block 1: GitHub Build Velocity & Sparkline (2 Cols) */}
        <div className="md:col-span-2 rounded-3xl border border-slate-200/80 bg-card/90 dark:border-white/[0.08] dark:bg-card/70 p-5 sm:p-6 backdrop-blur-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 flex items-center justify-center">
                  <Code2 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-sm">GitHub Velocity Index</h3>
                  <p className="text-[11px] text-muted-foreground font-medium">Verified repository push telemetry</p>
                </div>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Top 5% Velocity
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-card/60 border border-slate-200/50 dark:border-zinc-800">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">90-Day Commits</span>
                <span className="text-xl sm:text-2xl font-black text-foreground flex items-center gap-1.5 mt-0.5">
                  <GitCommit className="h-5 w-5 text-indigo-500" />
                  {totalCommitsLast90Days}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-card/60 border border-slate-200/50 dark:border-zinc-800">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Build Streak</span>
                <span className="text-xl sm:text-2xl font-black text-foreground flex items-center gap-1.5 mt-0.5">
                  <Flame className="h-5 w-5 text-orange-500" />
                  {buildStreakDays} Days
                </span>
              </div>

              <div className="col-span-2 sm:col-span-1 p-3 rounded-2xl bg-slate-50 dark:bg-card/60 border border-slate-200/50 dark:border-zinc-800">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Escrow Earned</span>
                <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mt-0.5">
                  <Trophy className="h-5 w-5 text-emerald-500" />
                  ${escrowEarnedUsd.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Sparkline Bar Chart */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground">
                <span>Weekly Shipping Rhythm (Last 12 Weeks)</span>
                <span>Peak: {maxSpark} commits/wk</span>
              </div>
              <div className="flex items-end gap-1.5 h-14 pt-2">
                {sparkline.map((val, idx) => (
                  <div
                    key={idx}
                    className="flex-1 bg-indigo-500/20 hover:bg-indigo-500/50 rounded-t-md transition-all relative group"
                    style={{ height: `${(val / maxSpark) * 100}%` }}
                  >
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-slate-900 text-white text-[9px] font-bold opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                      {val} commits
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Block 2: Tech Stack Breakdown (1 Col) */}
        <div className="rounded-3xl border border-slate-200/80 bg-card/90 dark:border-white/[0.08] dark:bg-card/70 p-5 sm:p-6 backdrop-blur-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 flex items-center justify-center">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-sm">Stack Velocity</h3>
                  <p className="text-[11px] text-muted-foreground font-medium">Codebase volume share</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {topLanguages.map((lang) => (
                <div key={lang.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-foreground">{lang.name}</span>
                    <span className="text-muted-foreground">{lang.percent}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all duration-500", lang.color)}
                      style={{ width: `${lang.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.05] flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3 w-3" />
              Verified via GitHub API
            </span>
            <span className="font-bold">{bountiesSolvedCount} Bounties Solved</span>
          </div>
        </div>

        {/* Block 3 & 4: Pinned Live Projects (Span full width across cols) */}
        {projects.map((proj) => (
          <div
            key={proj.title}
            className="rounded-3xl border border-slate-200/80 bg-card/90 dark:border-white/[0.08] dark:bg-card/70 p-5 backdrop-blur-xl flex flex-col justify-between group hover:border-indigo-500/40 transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <h4 className="font-bold text-foreground text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {proj.title}
                </h4>
                {proj.stars && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">
                    <Star className="h-2.5 w-2.5 fill-amber-500" />
                    {proj.stars}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mb-3">
                {proj.description}
              </p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {proj.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/[0.05] text-xs">
              {proj.repoUrl && (
                <a
                  href={proj.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground font-bold inline-flex items-center gap-1"
                >
                  Codebase <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
              {proj.liveUrl && (
                <a
                  href={proj.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-bold inline-flex items-center gap-1"
                >
                  Live App <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
