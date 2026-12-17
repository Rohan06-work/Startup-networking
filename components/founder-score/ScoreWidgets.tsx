import React from "react";
import Link from "next/link";
import { Award, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

/* ── Score Tier Config ─────────────────────────────────────────────── */
export interface TierConfig {
  label: string;
  color: string;
  ring: string;
  glow: string;
  bg: string;
  borderColor: string;
  description: string;
  nextTier: string;
  nextThreshold: number;
}

export function getTier(score: number): TierConfig {
  if (score >= 500)
    return {
      label: "Legend",
      color: "text-yellow-500 dark:text-yellow-400",
      ring: "stroke-yellow-500 dark:stroke-yellow-450",
      glow: "shadow-[0_0_50px_rgba(234,179,8,0.25)] dark:shadow-[0_0_60px_rgba(250,204,21,0.3)]",
      bg: "from-yellow-500/15 to-amber-500/5",
      borderColor: "border-yellow-500/20 dark:border-yellow-400/20",
      description: "You are among the top 1% of founders on the platform.",
      nextTier: "—",
      nextThreshold: 9999,
    };
  if (score >= 300)
    return {
      label: "Visionary",
      color: "text-purple-650 dark:text-purple-400",
      ring: "stroke-purple-600 dark:stroke-purple-450",
      glow: "shadow-[0_0_40px_rgba(147,51,234,0.25)] dark:shadow-[0_0_60px_rgba(192,132,252,0.3)]",
      bg: "from-purple-500/15 to-violet-500/5",
      borderColor: "border-purple-500/20 dark:border-purple-400/20",
      description: "Your execution is setting the standard. Legend is within reach.",
      nextTier: "Legend",
      nextThreshold: 500,
    };
  if (score >= 150)
    return {
      label: "Builder",
      color: "text-cyan-650 dark:text-cyan-400",
      ring: "stroke-cyan-600 dark:stroke-cyan-400",
      glow: "shadow-[0_0_40px_rgba(6,182,212,0.25)] dark:shadow-[0_0_60px_rgba(34,211,238,0.25)]",
      bg: "from-cyan-500/15 to-blue-500/5",
      borderColor: "border-cyan-500/20 dark:border-cyan-400/20",
      description: "You are consistently shipping. Maintain the momentum.",
      nextTier: "Visionary",
      nextThreshold: 300,
    };
  if (score >= 50)
    return {
      label: "Hustler",
      color: "text-emerald-650 dark:text-emerald-400",
      ring: "stroke-emerald-600 dark:stroke-emerald-400",
      glow: "shadow-[0_0_40px_rgba(16,185,129,0.25)] dark:shadow-[0_0_50px_rgba(52,211,153,0.25)]",
      bg: "from-emerald-500/15 to-teal-500/5",
      borderColor: "border-emerald-500/20 dark:border-emerald-400/20",
      description: "You are gaining traction. Keep building and connecting.",
      nextTier: "Builder",
      nextThreshold: 150,
    };
  return {
    label: "Seed",
    color: "text-slate-500 dark:text-slate-400",
    ring: "stroke-slate-500 dark:stroke-slate-400",
    glow: "shadow-none",
    bg: "from-slate-500/10 to-slate-600/5",
    borderColor: "border-slate-500/15 dark:border-slate-500/15",
    description: "Every legend started here. Make your first moves.",
    nextTier: "Hustler",
    nextThreshold: 50,
  };
}

/* ── Score Ring SVG ────────────────────────────────────────────────── */
export function ScoreRing({
  score,
  maxScore = 600,
  ringClass,
}: {
  score: number;
  maxScore?: number;
  ringClass: string;
}) {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.min(score, maxScore);
  const dashOffset = circumference - (clampedScore / maxScore) * circumference;

  return (
    <svg width="200" height="200" className="rotate-[-90deg]">
      {/* Track */}
      <circle
        cx="100"
        cy="100"
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="12"
      />
      {/* Progress */}
      <circle
        cx="100"
        cy="100"
        r={radius}
        fill="none"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        className={cn(ringClass, "transition-all duration-1000")}
        style={{ filter: "drop-shadow(0 0 8px currentColor)" }}
      />
      {/* Tick marks */}
      {[0, 90, 180, 270].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const x1 = 100 + (radius - 6) * Math.cos(rad);
        const y1 = 100 + (radius - 6) * Math.sin(rad);
        const x2 = 100 + (radius + 6) * Math.cos(rad);
        const y2 = 100 + (radius + 6) * Math.sin(rad);
        return (
          <line
            key={angle}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="2"
          />
        );
      })}
    </svg>
  );
}

/* ── Score Breakdown Item ──────────────────────────────────────────── */
export function BreakdownCard({
  icon: Icon,
  label,
  value,
  points,
  multiplier,
  themeColor,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  points: number;
  multiplier: number;
  themeColor: "blue" | "violet" | "amber" | "emerald" | "orange";
}) {
  const colorMap = {
    blue: {
      text: "text-blue-650 dark:text-blue-400",
      border: "border-blue-500/10 dark:border-blue-900/30",
      fill: "bg-blue-600 dark:bg-blue-400",
    },
    violet: {
      text: "text-violet-650 dark:text-violet-400",
      border: "border-violet-500/10 dark:border-violet-900/30",
      fill: "bg-violet-600 dark:bg-violet-400",
    },
    amber: {
      text: "text-amber-650 dark:text-amber-400",
      border: "border-amber-500/10 dark:border-amber-900/30",
      fill: "bg-amber-600 dark:bg-amber-400",
    },
    emerald: {
      text: "text-emerald-650 dark:text-emerald-400",
      border: "border-emerald-500/10 dark:border-emerald-900/30",
      fill: "bg-emerald-600 dark:bg-emerald-400",
    },
    orange: {
      text: "text-orange-650 dark:text-orange-400",
      border: "border-orange-500/10 dark:border-orange-900/30",
      fill: "bg-orange-600 dark:bg-orange-450",
    },
  }[themeColor];

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border p-5 transition-all duration-500",
        "bg-white/40 dark:bg-card/30 hover:-translate-y-1 hover:border-blue-500/20 hover:shadow-[0_16px_36px_-24px_rgba(37,99,235,0.12)] flex flex-col justify-between h-full border-border/60"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-zinc-950 border border-border/80",
            colorMap.text
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="text-right">
          <p className={cn("text-2xl font-black", colorMap.text)}>{value}</p>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">count</p>
        </div>
      </div>
      <div className="mt-4 text-left">
        <p className="text-sm font-bold text-slate-850 dark:text-zinc-100">{label}</p>
        <p className="text-xs text-muted-foreground mt-1 font-semibold">
          ×{multiplier} pts each &rarr; <span className={cn("font-black", colorMap.text)}>{points} pts</span>
        </p>
      </div>
      {/* Subtle progress bar */}
      <div className="mt-4 h-1.5 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
        <div
          className={cn("h-full rounded-full", colorMap.fill)}
          style={{ width: `${Math.min(100, (value / Math.max(value, 10)) * 100)}%`, opacity: 0.85 }}
        />
      </div>
    </div>
  );
}

/* ── Quick Action Link ─────────────────────────────────────────────── */
export function QuickAction({
  href,
  icon: Icon,
  label,
  sub,
  pts,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  sub: string;
  pts: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center justify-between gap-4 rounded-2xl border border-border/80 p-5 transition-all duration-300 hover:-translate-y-0.5",
        "bg-white/40 dark:bg-card/30 hover:bg-white/60 dark:hover:bg-card/80 dark:bg-card/60 hover:border-blue-500/25"
      )}
    >
      <div className="flex items-center gap-4 text-left">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/15 text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform duration-300">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-black text-slate-850 dark:text-zinc-150 group-hover:text-blue-650 dark:group-hover:text-blue-600 dark:text-blue-400 transition-colors">{label}</p>
          <p className="text-xs font-semibold text-muted-foreground mt-0.5">{sub}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
          +{pts}
        </span>
        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
      </div>
    </Link>
  );
}
