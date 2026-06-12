"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, Banknote, Sparkles, ChevronDown, ChevronUp, ArrowUpRight, Compass, Zap, Building, ShieldCheck, MessageSquareText } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { formatSalary, formatRelativeTime, cn } from "@/lib/utils/helpers";
import type { JobWithStartup } from "@/types/app.types";
import { motion, AnimatePresence } from "framer-motion";

const JOB_TYPE_LABELS: Record<string, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  contract: "Contract",
  internship: "Internship",
};

interface JobCardProps {
  job: JobWithStartup;
  className?: string;
  matchScore?: number;
  matchReasons?: string[];
}

export function JobCard({ job, className, matchScore, matchReasons }: JobCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const salary = formatSalary(job.salary_min, job.salary_max, job.location);
  const normalizedScore = matchScore !== undefined ? Math.round(matchScore * 100) : null;
  const descriptionLength = job.description?.trim().length || 0;
  const trustScore = Math.min(
    98,
    42 +
      (job.startup?.name ? 10 : 0) +
      (job.startup?.logo_url ? 8 : 0) +
      (job.salary_min || job.salary_max ? 12 : 0) +
      (job.location || job.is_remote ? 8 : 0) +
      (job.tags?.length ? Math.min(10, job.tags.length * 2) : 0) +
      (descriptionLength > 240 ? 8 : descriptionLength > 80 ? 4 : 0)
  );
  const trustLabel = trustScore >= 82 ? "Verified intent" : trustScore >= 68 ? "Clear role" : "Needs detail";

  // Determine theme styling based on job fit level
  const getFitTheme = (score: number) => {
    if (score >= 85) return {
      border: "hover:border-emerald-500/50 dark:hover:border-emerald-400/40",
      glow: "hover:shadow-[0_20px_40px_-15px_rgba(16,185,129,0.2)] dark:hover:shadow-[0_25px_45px_-20px_rgba(16,185,129,0.25)]",
      badge: "border-emerald-500/30 text-emerald-600 bg-emerald-500/10 dark:text-emerald-400 dark:bg-emerald-400/10",
      accent: "text-emerald-500",
      gradient: "from-emerald-500 to-teal-500",
      text: "Prime Match"
    };
    if (score >= 70) return {
      border: "hover:border-indigo-500/50 dark:hover:border-indigo-400/40",
      glow: "hover:shadow-[0_20px_40px_-15px_rgba(99,102,241,0.2)] dark:hover:shadow-[0_25px_45px_-20px_rgba(99,102,241,0.25)]",
      badge: "border-indigo-500/30 text-indigo-600 bg-indigo-500/10 dark:text-indigo-400 dark:bg-indigo-400/10",
      accent: "text-indigo-500",
      gradient: "from-indigo-500 to-blue-500",
      text: "High Synergy"
    };
    return {
      border: "hover:border-slate-300 dark:hover:border-zinc-700",
      glow: "hover:shadow-md",
      badge: "border-amber-500/30 text-amber-600 bg-amber-500/10 dark:text-amber-400 dark:bg-amber-400/10",
      accent: "text-amber-500",
      gradient: "from-amber-500 to-orange-500",
      text: "Standard Fit"
    };
  };

  const theme = normalizedScore !== null ? getFitTheme(normalizedScore) : null;

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-white/40 p-5 backdrop-blur-xl transition-all duration-300 dark:bg-zinc-900/40",
        normalizedScore && normalizedScore >= 85 
          ? "border-emerald-500/10 dark:border-emerald-500/5 shadow-[0_4px_20px_-10px_rgba(16,185,129,0.05)]" 
          : normalizedScore && normalizedScore >= 70
          ? "border-indigo-500/10 dark:border-indigo-500/5 shadow-[0_4px_20px_-10px_rgba(99,102,241,0.05)]"
          : "border-slate-200/80 dark:border-zinc-800/80",
        theme?.border,
        theme?.glow,
        className
      )}
    >
      {/* Background soft glow overlay */}
      <div className={cn(
        "absolute top-0 right-0 w-40 h-40 bg-gradient-to-br opacity-[0.03] dark:opacity-[0.06] blur-2xl rounded-full pointer-events-none transition-all duration-500 group-hover:scale-125",
        theme ? theme.gradient : "from-indigo-500 to-transparent"
      )} />

      {/* Top Accent Strip */}
      {normalizedScore !== null && normalizedScore >= 85 && (
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 to-teal-400 opacity-60" />
      )}
      {normalizedScore !== null && normalizedScore >= 70 && normalizedScore < 85 && (
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 to-blue-400 opacity-60" />
      )}

      <div className="flex gap-4 items-start relative z-10">
        {/* Startup Logo */}
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-200/50 bg-slate-50 dark:border-zinc-800/50 dark:bg-zinc-800/60 shadow-sm flex items-center justify-center">
          {job.startup?.logo_url ? (
            <Image
              src={job.startup.logo_url}
              alt={job.startup.name}
              fill
              className="object-cover"
              sizes="44px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-black text-indigo-650 dark:text-indigo-400 bg-indigo-500/5">
              {job.startup?.name?.[0]}
            </div>
          )}
        </div>

        {/* Job Title & Company */}
        <div className="min-w-0 flex-1 text-left">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
            <div>
              <Link href={`/dashboard/jobs/${job.id}`} className="group/title block">
                <h3 className="font-display font-black tracking-tight text-slate-800 transition-colors duration-200 group-hover/title:text-indigo-600 dark:text-zinc-100 dark:group-hover/title:text-indigo-400 text-base leading-tight">
                  {job.title}
                </h3>
              </Link>
              <p className="text-xs font-bold text-slate-500 dark:text-zinc-400 mt-0.5 flex items-center gap-1">
                <Building className="h-3.5 w-3.5 text-slate-400" />
                {job.startup?.name}
              </p>
            </div>

            <div className="flex items-center gap-2 mt-1 sm:mt-0 shrink-0">
              {normalizedScore !== null && theme && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsExpanded(!isExpanded);
                  }}
                  className={cn(
                    "flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider shadow-sm transition-all duration-200 cursor-pointer select-none",
                    theme.badge
                  )}
                  title="View Synergy Breakdown"
                >
                  <Zap className="h-3 w-3 animate-pulse text-current" />
                  {normalizedScore}% Fit
                </button>
              )}

              <span
                className={cn(
                  "hidden items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider shadow-sm sm:flex",
                  trustScore >= 82
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : trustScore >= 68
                      ? "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                      : "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                )}
                title="Role trust score based on completeness, compensation, startup context, and skill clarity"
              >
                <ShieldCheck className="h-3 w-3" />
                {trustScore}% Trust
              </span>

              <Badge variant="outline" className="text-[9px] font-extrabold uppercase bg-slate-50/50 dark:bg-zinc-950/20 dark:border-zinc-800 border-slate-200/80 tracking-wider px-2 py-0.5">
                {JOB_TYPE_LABELS[job.type] ?? job.type}
              </Badge>
            </div>
          </div>

          {/* Location & Salary Row */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-bold text-slate-500/80 dark:text-zinc-450">
            {(job.location || job.is_remote) && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                {job.is_remote ? "Remote" : job.location}
              </span>
            )}
            {salary !== "Undisclosed" && (
              <span className="flex items-center gap-1 text-slate-700 dark:text-zinc-300">
                <Banknote className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                {salary}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400 dark:text-zinc-500 shrink-0" />
              {formatRelativeTime(job.created_at)}
            </span>
          </div>

          {/* Job Tags */}
          {job.tags && job.tags.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {job.tags.slice(0, 4).map((t: any) => (
                <Badge key={t.id} variant="outline" className="text-[9px] font-bold bg-slate-50/30 px-2 py-0.5 border-slate-200/50 dark:border-zinc-800/80 dark:bg-zinc-950/10">
                  {t.name}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Accordion Synergy Details */}
      <AnimatePresence>
        {isExpanded && normalizedScore !== null && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden mt-4 pt-4 border-t border-slate-150 dark:border-zinc-800/80"
          >
            <div className="rounded-xl bg-slate-50/50 dark:bg-zinc-950/20 p-3.5 border border-slate-200/40 dark:border-zinc-800/40">
              <div className="flex items-center gap-2 mb-3">
                <Compass className="h-4 w-4 text-indigo-500" />
                <h4 className="text-[9px] font-extrabold uppercase tracking-widest text-slate-700 dark:text-zinc-305 font-display">
                  Synergy Diagnostics
                </h4>
              </div>
              <div className="space-y-2.5 max-h-[140px] overflow-y-auto pr-1">
                {matchReasons && matchReasons.length > 0 ? (
                  matchReasons.map((reason, idx) => (
                    <div key={idx} className="flex gap-2 items-start text-xs text-slate-650 dark:text-zinc-300 font-semibold leading-relaxed">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-500/70 shrink-0 mt-0.5" />
                      <span>{reason}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">Matches core experience markers and preferences.</p>
                )}
              </div>

              <div className="mt-4 grid gap-3 border-t border-slate-200/30 pt-4 dark:border-zinc-800/50 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200/50 bg-white/45 p-3 dark:border-zinc-800/60 dark:bg-zinc-950/20">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                      Trust signal
                    </span>
                    <span className="text-xs font-black text-slate-900 dark:text-white">{trustScore}%</span>
                  </div>
                  <p className="mt-1.5 text-[11px] font-semibold leading-relaxed text-muted-foreground">
                    {trustLabel}: role context, compensation clarity, skill tags, and company identity are used to protect applicants from low-signal outreach.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/50 bg-white/45 p-3 dark:border-zinc-800/60 dark:bg-zinc-950/20">
                  <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                    <MessageSquareText className="h-3.5 w-3.5 text-blue-500" />
                    Screener prompt
                  </div>
                  <p className="mt-1.5 text-[11px] font-semibold leading-relaxed text-muted-foreground">
                    Ask for one proof-of-work example tied to {job.tags?.[0]?.name || "the core skill"} before scheduling, then move strong replies directly to interview.
                  </p>
                </div>
              </div>

              {job.salary_min && (
                <div className="mt-4 pt-4 border-t border-slate-200/30 dark:border-zinc-800/50">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-600 dark:text-zinc-400 mb-1.5 font-display">
                    <span className="flex items-center gap-1.5 font-bold">
                      <Banknote className="h-3.5 w-3.5 text-emerald-500" />
                      Salary Market Benchmark
                    </span>
                    <span className="font-extrabold">{Math.round((job.salary_min / 200000) * 100)}% of Top Market</span>
                  </div>
                  <div className="h-2 w-full bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden relative">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" 
                      style={{ width: `${Math.min(100, Math.round((job.salary_min / 200000) * 100))}%` }} 
                    />
                    <div className="absolute right-1/4 top-0 bottom-0 w-0.5 bg-indigo-500/50" title="Market Average Marker" />
                  </div>
                  <div className="flex justify-between text-[8px] font-bold text-muted-foreground/80 mt-1">
                    <span>$0</span>
                    <span>Market Avg ($150k)</span>
                    <span>Top Tier ($200k+)</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Actions */}
      <div className="relative z-10 mt-4 pt-3.5 border-t border-slate-150 dark:border-zinc-800/80 flex items-center justify-between">
        {normalizedScore !== null && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-slate-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 transition-colors"
          >
            {isExpanded ? (
              <>
                Collapse Stats
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Expand Stats
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        )}
        
        <div className="flex gap-2 ml-auto">
          <Link
            href={`/dashboard/jobs/${job.id}`}
            className="inline-flex items-center gap-1 rounded-xl bg-indigo-650 hover:bg-indigo-750 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white shadow-sm transition-all duration-200"
          >
            Apply
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
