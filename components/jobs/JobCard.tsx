"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  MapPin, 
  Clock, 
  Banknote, 
  ShieldCheck, 
  Zap, 
  Building, 
  Users, 
  Send, 
  Bookmark, 
  Sparkles, 
  ArrowRight,
  Radio
} from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { formatSalary, formatEquity, formatRelativeTime, cn, cleanImageSrc } from "@/lib/utils/helpers";
import type { JobWithStartup } from "@/types/app.types";
import { JobEquitySimulator } from "@/components/jobs/JobEquitySimulator";
import { calculateEquityFairness } from "@/src/domain/services/HiringWedgeService";

const JOB_TYPE_LABELS: Record<string, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  contract: "Contract",
  internship: "Internship",
};

interface JobCardProps {
  job: JobWithStartup;
  className?: string;
  matchScore?: number | null;
  matchReasons?: string[];
  saved?: boolean;
  onBookmarkToggle?: (id: string) => void;
}

export function JobCard({ 
  job, 
  className, 
  matchScore,
  saved = false,
  onBookmarkToggle
}: JobCardProps) {
  const [isSaved, setIsSaved] = useState(saved);
  const [logoError, setLogoError] = useState(false);
  const salary = formatSalary(job.salary_min, job.salary_max, job.location);
  const equity = formatEquity(job.equity_min, job.equity_max);
  const equityFairness = calculateEquityFairness({
    stage: (job.startup?.stage as any) ?? null,
    jobType: (job.type as any) ?? "full-time",
    salaryMin: job.salary_min,
    salaryMax: job.salary_max,
    equityMin: job.equity_min,
    equityMax: job.equity_max,
  });
  const score =
    typeof matchScore === "number" && Number.isFinite(matchScore)
      ? Math.round(matchScore > 1 ? matchScore : matchScore * 100)
      : null;

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsSaved(!isSaved);
    if (onBookmarkToggle) onBookmarkToggle(job.id);
  };

  return (
    <div
      className={cn(
        "card-surface flex flex-col justify-between gap-4 p-5 transition-all duration-200 group select-none",
        className
      )}
    >
      {/* ── Top Row: Squircle Avatar + Title + Match Badge ── */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-500/20 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
            {job.startup?.logo_url && !logoError ? (
              <Image
                src={cleanImageSrc(job.startup.logo_url)}
                alt={job.startup.name || ""}
                fill
                className="object-cover"
                sizes="48px"
                unoptimized={cleanImageSrc(job.startup.logo_url).startsWith("data:")}
                onError={() => setLogoError(true)}
              />
            ) : (
              <Building className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <Link 
              href={`/jobs/${job.id}`}
              className="hover:underline hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              <h3 className="truncate text-[15px] font-bold text-foreground">
                {job.title}
              </h3>
            </Link>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground font-semibold mt-0.5 truncate">
              <span>{job.startup?.name || "Verified Startup"}</span>
              {job.startup?.owner?.verification_status === "trusted" && (
                <span title="Trusted & Verified" className="inline-flex shrink-0">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Top-Right AI Match Score Badge (JobSmart Tone: Success) */}
        {score !== null && (
          <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 shadow-xs">
            <Sparkles className="h-3 w-3 text-emerald-600" />
            {score}% match
          </span>
        )}
      </div>

      {/* ── Metadata Row (Location, Type, Comp, Posted) ── */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground font-medium">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          {job.is_remote ? "Remote" : job.location || "Location Flexible"}
        </span>
        <span>•</span>
        <span>{JOB_TYPE_LABELS[job.type] ?? job.type}</span>
        <span>•</span>
        <span className="font-bold text-foreground">
          {salary !== "Undisclosed" ? salary : "Compensation Open"}
        </span>
        {equity !== "No equity" && (
          <>
            <span>•</span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">{equity}</span>
          </>
        )}
        <span>•</span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3 text-slate-400" />
          {formatRelativeTime(job.created_at)}
        </span>
      </div>

      {/* ── Tags / Skills Row + Equity Fairness + Runway ── */}
      <div className="flex flex-wrap items-center gap-1.5">
        {job.runway_status && (
          <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-300/80 dark:border-emerald-700/60 flex items-center gap-1">
            <ShieldCheck className="h-3 w-3 text-emerald-600" />
            {job.runway_status === "profitable" ? "Profitable" : job.runway_status}
          </span>
        )}

        {equityFairness.label !== "insufficient data" && (
          <span
            title={equityFairness.reasons.join(" · ")}
            className={cn(
              "rounded-full px-2.5 py-0.5 text-xs font-bold border flex items-center gap-1 capitalize",
              equityFairness.label === "aggressive upside"
                ? "bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border-violet-200/80 dark:border-violet-800/60"
                : equityFairness.label === "market-aligned"
                ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800/60"
                : "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60"
            )}
          >
            <Zap className="h-2.5 w-2.5" />
            Equity: {equityFairness.label}
          </span>
        )}

        {job.tags && job.tags.length > 0 && (
          job.tags.slice(0, 2).map((t: any) => (
            <span
              key={t.id || t.name}
              className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              {t.name}
            </span>
          ))
        )}
      </div>

      {/* ── Action Buttons Cluster ── */}
      <div className="pt-2 border-t border-border/60 flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Link href={`/jobs/${job.id}`} className="shrink-0">
            <button className="h-8 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all shadow-xs active:scale-95">
              <Send className="h-3 w-3 shrink-0" />
              Apply Now
            </button>
          </Link>
          <Link href={`/jobs/${job.id}`} className="shrink-0">
            <button className="h-8 px-3 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-slate-800 text-foreground font-bold text-xs flex items-center gap-1 whitespace-nowrap shrink-0 transition-all">
              <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
              Details
            </button>
          </Link>

          {/* Wellfound Equity Simulator Trigger */}
          <div className="hidden sm:block shrink-0">
            <JobEquitySimulator
              jobTitle={job.title}
              startupName={job.startup?.name || "Startup"}
              equityPercent={job.equity_max ?? job.equity_min ?? 0}
              baseSalary={job.salary_max ?? job.salary_min ?? 0}
              location={job.location}
            />
          </div>
        </div>

        <button
          onClick={handleBookmark}
          className={cn(
            "h-8 px-2.5 rounded-xl border transition-all text-xs font-bold flex items-center gap-1",
            isSaved
              ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
              : "border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-slate-800 text-muted-foreground hover:text-foreground"
          )}
          title={isSaved ? "Saved" : "Save Job"}
        >
          <Bookmark className={cn("h-3.5 w-3.5", isSaved && "fill-current text-emerald-600")} />
          <span>{isSaved ? "Saved" : "Save"}</span>
        </button>
      </div>
    </div>
  );
}
