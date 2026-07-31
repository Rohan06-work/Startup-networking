"use client";

import Image from "next/image";
import { MapPin, Clock, Banknote, ShieldCheck, Zap, Building } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { formatSalary, formatRelativeTime, cn, cleanImageSrc } from "@/lib/utils/helpers";
import type { JobWithStartup } from "@/types/app.types";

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

export function JobCard({ job, className, matchScore }: JobCardProps) {
  const salary = formatSalary(job.salary_min, job.salary_max, job.location);
  const score = matchScore !== undefined ? Math.round(matchScore * 100) : null;
  const trustScore = calculateTrustScore(job);

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-3xl border p-6 transition-all duration-500",
        "bg-white/40 backdrop-blur-2xl dark:bg-zinc-900/40",
        "hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 hover:bg-white/60 dark:hover:bg-zinc-900/60",
        score && score >= 85
          ? "border-emerald-500/20 hover:border-emerald-500/40"
          : score && score >= 70
          ? "border-indigo-500/20 hover:border-indigo-500/40"
          : "border-white/40 dark:border-zinc-800/50 hover:border-slate-300 dark:hover:border-zinc-700/80",
        className
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/0 dark:from-white/5 dark:to-white/0 pointer-events-none" />
      {/* Subtle corner glow */}
      <div
        className={cn(
          "pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-[0.04] blur-2xl transition-transform duration-500 group-hover:scale-150 dark:opacity-[0.08]",
          score && score >= 85
            ? "bg-emerald-500"
            : score && score >= 70
            ? "bg-indigo-500"
            : "bg-slate-400"
        )}
      />

      {/* === Row 1: Logo + Title + Match Badge ======================== */}
      <div className="flex items-start gap-3.5">
        {/* Logo */}
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-200/60 bg-slate-50 shadow-sm dark:border-zinc-800/60 dark:bg-zinc-800/60">
          {job.startup?.logo_url ? (
            <Image
              src={cleanImageSrc(job.startup.logo_url)}
              alt={job.startup.name || ""}
              fill
              className="object-cover"
              sizes="44px"
              unoptimized={cleanImageSrc(job.startup.logo_url).startsWith("data:")}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-indigo-500/5 text-xs font-black text-indigo-600 dark:text-indigo-400">
              {job.startup?.name?.[0]}
            </div>
          )}
        </div>

        {/* Title block */}
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-sm font-black leading-snug tracking-tight text-slate-800 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">
            {job.title}
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-zinc-400">
            <Building className="h-3 w-3 shrink-0 text-slate-400 dark:text-zinc-500" />
            <span className="truncate">{job.startup?.name}</span>
            {job.startup?.owner?.verification_status === "trusted" && (
              <span title="Trusted Startup" className="inline-flex shrink-0">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 fill-emerald-500/10 shrink-0" />
              </span>
            )}
          </p>
        </div>

        {/* Match badge */}
        {score !== null && (
          <span
            className={cn(
              "flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-wider",
              score >= 85
                ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400"
                : score >= 70
                ? "border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-400"
                : "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400"
            )}
          >
            <Zap className="h-2.5 w-2.5" />
            {score}%
          </span>
        )}
      </div>

      {/* === Row 2: Metadata chips ==================================== */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] font-bold text-slate-500 dark:text-zinc-400">
        {(job.location || job.is_remote) && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 shrink-0 text-indigo-500" />
            <span className="truncate max-w-[110px]">
              {job.is_remote ? "Remote" : job.location}
            </span>
          </span>
        )}
        {salary !== "Undisclosed" && (
          <span className="inline-flex items-center gap-1 text-slate-700 dark:text-zinc-300">
            <Banknote className="h-3 w-3 shrink-0 text-emerald-500" />
            {salary}
          </span>
        )}
      </div>

      {/* === Row 3: Type + Trust ====================================== */}
      <div className="mt-2 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-zinc-400">
          <Clock className="h-3 w-3 shrink-0" />
          {JOB_TYPE_LABELS[job.type] ?? job.type}
        </span>
        <span className="text-slate-300 dark:text-zinc-700">•</span>
        <span className="inline-flex items-center gap-1 text-indigo-500/80 dark:text-indigo-400/80">
          <ShieldCheck className="h-3 w-3 shrink-0" />
          {trustScore}% Trust
        </span>
      </div>

      {/* Cutshort-style Fast-Track & Freelance Bounty Chips */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 text-[9px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider">
          ⚡ Direct Founder Fast-Track
        </span>
        {(job.type === "contract" || (job as any).is_freelance) && (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            🛠️ Freelance Bounty
          </span>
        )}
      </div>

      {/* === Row 4: Skill tags ======================================== */}
      {job.tags && job.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.tags.slice(0, 3).map((t: any) => (
            <Badge
              key={t.id}
              variant="outline"
              className="rounded-md border-slate-200/60 bg-slate-50/40 px-2 py-0.5 text-[9px] font-bold text-slate-600 dark:border-zinc-800/80 dark:bg-zinc-900/30 dark:text-zinc-400"
            >
              {t.name}
            </Badge>
          ))}
          {job.tags.length > 3 && (
            <span className="px-1 text-[9px] font-bold text-slate-400 dark:text-zinc-500">
              +{job.tags.length - 3}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function calculateTrustScore(job: JobWithStartup) {
  const descLen = job.description?.trim().length || 0;
  return Math.min(
    98,
    42 +
      (job.startup?.name ? 10 : 0) +
      (job.startup?.logo_url ? 8 : 0) +
      (job.salary_min || job.salary_max ? 12 : 0) +
      (job.location || job.is_remote ? 8 : 0) +
      (job.tags?.length ? Math.min(10, job.tags.length * 2) : 0) +
      (descLen > 240 ? 8 : descLen > 80 ? 4 : 0)
  );
}
