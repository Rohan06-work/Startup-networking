"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  DollarSign,
  Percent,
  CheckCircle,
  Shield,
  BarChart3,
  Globe,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { useLandingCoordinator } from "@/components/marketing/LandingCoordinator";
import { formatCompensationBand } from "@/lib/services/LandingExperienceService";
import type {
  ActivityFeedItem,
  FeaturedStartupItem,
  OpenJobItem,
  PlatformStats,
} from "@/lib/queries/landing-queries";
import type { LandingSnapshot } from "@/lib/marketing/landing-insights";

export function TransparentCompWidget({ jobs = [] }: { jobs?: OpenJobItem[] }) {
  const { currency } = useLandingCoordinator();
  const [minSalary, setMinSalary] = useState(0);
  const [minEquity, setMinEquity] = useState(0);

  const filteredJobs = jobs.filter((job) => {
    const salaryOk = minSalary === 0 || (job.salaryMax ?? job.salaryMin ?? 0) >= minSalary;
    const equityOk = minEquity === 0 || (job.equityMax ?? job.equityMin ?? 0) >= minEquity;
    return salaryOk && equityOk;
  });

  return (
    <div className="mt-4 rounded-2xl border border-border/80 bg-background/60 p-4 shadow-sm backdrop-blur-xl hover:border-blue-500/30 transition-all duration-300 relative overflow-hidden text-left">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-0.5">
              <DollarSign className="h-3 w-3 text-emerald-500" /> Min Salary ({currency})
            </span>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-foreground">
                {minSalary === 0
                  ? "Any band"
                  : `${formatCompensationBand(minSalary, null, currency).replace("From ", "")}/yr`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="200000"
              step="20000"
              value={minSalary}
              onChange={(e) => setMinSalary(Number(e.target.value))}
              className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-0.5">
              <Percent className="h-3 w-3 text-indigo-500" /> Min Equity
            </span>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-foreground">
                {minEquity === 0 ? "Any %" : `${minEquity.toFixed(1)}%`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="3.0"
              step="0.2"
              value={minEquity}
              onChange={(e) => setMinEquity(Number(e.target.value))}
              className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>
        </div>

        <div className="space-y-2 max-h-[145px] overflow-y-auto pr-1">
          <AnimatePresence mode="popLayout">
            {filteredJobs.map((job) => (
              <motion.div
                key={job.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                className="p-2.5 rounded-xl border border-border/70 bg-card flex items-center justify-between text-xs shadow-sm hover:border-emerald-500/30"
              >
                <div className="min-w-0 pr-2">
                  <Link href={`/jobs/${job.id}`} className="font-bold text-[11px] text-foreground leading-tight hover:underline truncate block">
                    {job.title}
                  </Link>
                  <p className="text-[9px] text-muted-foreground mt-0.5 truncate">{job.startupName}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-black text-foreground leading-tight">
                    {formatCompensationBand(job.salaryMin, job.salaryMax, currency)}
                  </p>
                  <p className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {job.equityMin ?? job.equityMax ? `${job.equityMin ?? job.equityMax}% Equity` : "Equity Listed"}
                  </p>
                </div>
              </motion.div>
            ))}
            {filteredJobs.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-5 px-3 text-center text-[10px] text-muted-foreground font-semibold border border-dashed border-border/80 rounded-xl"
              >
                {jobs.length === 0 ? (
                  <Link href="/dashboard/jobs/new" className="text-blue-600 dark:text-blue-400 hover:underline">
                    No open roles posted yet — post the first role &rarr;
                  </Link>
                ) : (
                  "No posted roles match this filter"
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export function VelocityFeedWidget({ items = [] }: { items?: ActivityFeedItem[] }) {
  const [feed, setFeed] = useState(items);

  useEffect(() => {
    setFeed(items);
  }, [items]);

  useEffect(() => {
    if (feed.length <= 1) return;
    const interval = setInterval(() => {
      setFeed((prev) => {
        const next = [...prev];
        const last = next.pop();
        if (last) next.unshift(last);
        return next;
      });
    }, 4200);
    return () => clearInterval(interval);
  }, [feed.length]);

  return (
    <div className="mt-4 rounded-2xl border border-border/70 bg-background/60 p-4 shadow-sm relative overflow-hidden text-left h-[175px]">
      {feed.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center gap-2 border border-dashed border-border/70 rounded-xl p-4">
          <p className="text-[11px] font-bold text-foreground">No live platform activity yet</p>
          <Link href="/startups/new" className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline">
            Publish a registered startup to start the stream &rarr;
          </Link>
        </div>
      ) : (
        <>
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background/95 to-transparent pointer-events-none z-10" />
          <div className="space-y-2 relative z-0">
            <AnimatePresence>
              {feed.slice(0, 3).map((log, idx) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.3 }}
                  className={cn(
                    "p-2.5 rounded-xl border flex items-center justify-between text-xs shadow-sm bg-card transition-all",
                    idx === 0
                      ? "border-emerald-500/30 shadow-[0_4px_12px_-5px_rgba(16,185,129,0.2)]"
                      : "border-border/60",
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className={cn("relative inline-flex h-2 w-2 rounded-full", idx === 0 ? "bg-emerald-500 animate-ping" : "bg-muted-foreground/40")} />
                    </span>
                    <div className="min-w-0 truncate">
                      <Link href={log.href} className="font-bold text-[10px] text-foreground leading-tight truncate block hover:underline">
                        {log.title}
                      </Link>
                      <p className="text-[8px] text-muted-foreground mt-0.5 truncate">{log.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-[8px] font-black text-muted-foreground uppercase shrink-0 ml-2">
                    {log.badge || log.type}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}

export function SynergySandboxWidget({ startups = [] }: { startups?: FeaturedStartupItem[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(startups[0]?.id ?? null);

  return (
    <div className="mt-4 rounded-2xl border border-border/70 bg-background/60 p-4 shadow-sm relative overflow-hidden text-left">
      <div className="space-y-2">
        <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-amber-500" /> Registered Ventures
        </span>
        {startups.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-border/70 text-center">
            <p className="text-[10px] text-muted-foreground font-semibold">
              Registered startups will appear here for live synergy comparison.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {startups.slice(0, 2).map((startup) => (
              <button
                key={startup.id}
                type="button"
                onClick={() => setSelectedId(selectedId === startup.id ? null : startup.id)}
                className={cn(
                  "p-3 rounded-xl border text-left transition-all duration-300 relative overflow-hidden",
                  selectedId === startup.id
                    ? "border-amber-500/50 bg-amber-500/10 shadow-[0_8px_20px_-8px_rgba(245,158,11,0.2)]"
                    : "border-border/60 bg-card hover:border-border",
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-black text-foreground truncate">{startup.name}</span>
                  {selectedId === startup.id && (
                    <CheckCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  )}
                </div>
                <p className="text-[8px] text-muted-foreground mt-0.5 truncate">
                  {[startup.stage, startup.industry].filter(Boolean).join(" • ") || "Verified Venture"}
                </p>

                {selectedId === startup.id && (
                  <Link
                    href={`/startups/${startup.slug || startup.id}`}
                    className="mt-2 text-[9px] font-black text-amber-600 dark:text-amber-400 uppercase flex items-center gap-0.5 hover:underline"
                  >
                    Inspect Profile <ArrowRight className="h-2.5 w-2.5" />
                  </Link>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function VentureScoutWidget() {
  return (
    <div className="mt-4 rounded-2xl border border-border/70 bg-background/60 p-4 shadow-sm relative overflow-hidden text-left">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1">
          <Shield className="h-3 w-3 text-blue-500" /> Verification &amp; RLS Trust
        </span>
        <Link
          href="/security"
          className="text-[9px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 hover:underline bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-md"
        >
          Security Model
        </Link>
      </div>

      <div className="p-3 rounded-xl border border-border/70 bg-card space-y-1.5">
        <div className="flex items-center gap-1.5 text-[10px] font-black text-foreground">
          <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
          Row-Level Security &amp; Real Accounts Only
        </div>
        <p className="text-[10px] text-muted-foreground font-medium leading-relaxed">
          All profiles, startups, and reviews come exclusively from authenticated Supabase accounts.
        </p>
      </div>
    </div>
  );
}

export function GrowthAnalyticsWidget({
  stats,
  snapshot,
}: {
  stats?: PlatformStats;
  snapshot?: LandingSnapshot;
}) {
  const score = snapshot?.marketplaceScore ?? 0;
  const founders = stats?.totalFounders ?? 0;
  const startups = stats?.publishedStartups ?? 0;

  return (
    <div className="mt-4 rounded-2xl border border-border/70 bg-background/60 p-4 shadow-sm relative overflow-hidden text-left">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1">
          <BarChart3 className="h-3 w-3 text-violet-500" /> Live Network Telemetry
        </span>
        <span className="text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
          Live DB
        </span>
      </div>

      <div className="p-3 rounded-xl border border-border/70 bg-card space-y-2">
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-bold text-foreground">Marketplace Liquidity Index</span>
          <span className="font-black text-violet-600 dark:text-violet-400">{score}/100</span>
        </div>
        <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(4, score))}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[9px] text-muted-foreground font-semibold pt-1">
          <span>{founders} Founders • {startups} Startups</span>
          <span className="text-emerald-500 font-bold">● Synced</span>
        </div>
      </div>
    </div>
  );
}

export function InvestorDiscoveryWidget({ stats }: { stats?: PlatformStats }) {
  const connections = stats?.verifiedConnections ?? 0;
  const launches = stats?.productLaunches ?? 0;

  return (
    <div className="mt-4 rounded-2xl border border-border/70 bg-background/60 p-4 shadow-sm relative overflow-hidden text-left">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1">
          <Globe className="h-3 w-3 text-rose-500" /> Direct Connections
        </span>
        <span className="text-[9px] font-extrabold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">
          Double Opt-In
        </span>
      </div>

      <div className="p-2.5 rounded-xl border border-border/70 bg-card flex items-center justify-between text-xs">
        <div>
          <div className="font-bold text-[10px] text-foreground">Verified Connections &amp; Launches</div>
          <div className="text-[9px] text-muted-foreground">
            {connections} active connections • {launches} launches
          </div>
        </div>
        <Link
          href="/founders"
          className="text-[9px] font-black text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-1 rounded hover:underline shrink-0"
        >
          Browse
        </Link>
      </div>
    </div>
  );
}
