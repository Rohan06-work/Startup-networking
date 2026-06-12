"use client";

import { useState, useEffect } from "react";
import {
  MapPin, Clock, Banknote, ShieldCheck, Heart, Sparkles,
  ExternalLink, Building2, Users2, Rocket, Briefcase, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/shared/Badge";
import { JobSynergyWidget } from "./JobSynergyWidget";
import { EasyApplyModal } from "./EasyApplyModal";
import { toggleJobBookmark } from "@/lib/actions/job.actions";
import { cn, formatSalary, formatRelativeTime } from "@/lib/utils/helpers";
import type { JobWithStartup } from "@/types/app.types";

interface JobDetailsPaneProps {
  job: JobWithStartup | null;
  isAuthenticated: boolean;
  currentUserProfile: any | null;
  isBookmarked: boolean;
  onBookmarkToggle: (jobId: string, bookmarked: boolean) => void;
}

const STAGE_LABELS: Record<string, string> = {
  idea: "Idea Stage",
  "pre-seed": "Pre-Seed",
  seed: "Seed Stage",
  "series-a": "Series A",
  "series-b": "Series B",
  growth: "Growth Stage",
};

export function JobDetailsPane({
  job,
  isAuthenticated,
  currentUserProfile,
  isBookmarked,
  onBookmarkToggle,
}: JobDetailsPaneProps) {
  const [loadingBookmark, setLoadingBookmark] = useState(false);
  const [sandboxSkills, setSandboxSkills] = useState<string[]>([]);
  const [customSkillInput, setCustomSkillInput] = useState("");

  // Clean state when job changes
  useEffect(() => {
    setSandboxSkills([]);
  }, [job?.id]);

  if (!job) {
    return (
      <div className="flex flex-col items-center justify-center py-28 text-center border border-dashed border-slate-200 dark:border-zinc-800 rounded-3xl h-full bg-white/20 dark:bg-zinc-950/10">
        <Briefcase className="h-10 w-10 text-slate-400 dark:text-zinc-650 opacity-40 mb-4" />
        <h3 className="font-display font-black text-slate-700 dark:text-zinc-305 text-base uppercase tracking-wider">
          Preview Deck Empty
        </h3>
        <p className="text-xs text-muted-foreground max-w-xs mt-1.5 font-semibold">
          Select any role from the explorer feed to inspect details, analyze compatibility, and initiate apply.
        </p>
      </div>
    );
  }

  // Calculate simulated match score for sandbox users
  const calculateSandboxScore = () => {
    if (sandboxSkills.length === 0) return 0.45;
    const matchedCount = sandboxSkills.filter((skill) =>
      job.tags?.some((t) => t.name.toLowerCase().includes(skill.toLowerCase()))
    ).length;
    
    // Base 50%, add 15% per matching skill, max 96%
    return Math.min(0.96, 0.48 + matchedCount * 0.16);
  };

  const hasSandboxApplied = sandboxSkills.length > 0;
  const sandboxScore = calculateSandboxScore();

  const handleToggleBookmark = async () => {
    if (!isAuthenticated) return;
    setLoadingBookmark(true);
    try {
      const res = await toggleJobBookmark(job.id);
      if (res.data) {
        onBookmarkToggle(job.id, res.data.bookmarked);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingBookmark(false);
    }
  };

  const handleAddSandboxSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    if (!sandboxSkills.includes(trimmed)) {
      setSandboxSkills((prev) => [...prev, trimmed]);
    }
    setCustomSkillInput("");
  };

  return (
    <div className="rounded-3xl border border-slate-205 bg-white/60 p-6 dark:border-zinc-800/80 dark:bg-zinc-900/60 shadow-lg relative h-full flex flex-col justify-between overflow-y-auto">
      <div>
        {/* Header section */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-150 dark:border-zinc-800/80">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="rounded-full border border-indigo-500/20 bg-indigo-500/5 px-2.5 py-0.5 text-[9px] font-black text-indigo-650 dark:text-indigo-400 uppercase tracking-widest">
                {job.type}
              </span>
              {job.is_remote && (
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-0.5 text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                  Remote OK
                </span>
              )}
            </div>
            <h1 className="font-display font-black text-slate-800 dark:text-zinc-50 text-2xl tracking-tight leading-tight">
              {job.title}
            </h1>
            <p className="text-sm font-black text-indigo-650 dark:text-indigo-400 mt-1 flex items-center gap-1.5">
              {job.startup?.name}
              {job.startup?.website && (
                <a
                  href={job.startup.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-indigo-500 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleToggleBookmark}
              disabled={loadingBookmark || !isAuthenticated}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200",
                !isAuthenticated 
                  ? "opacity-30 cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400"
                  : isBookmarked
                  ? "border-pink-500/20 bg-pink-500/10 text-pink-500"
                  : "border-slate-200 bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-600 dark:border-zinc-800 dark:bg-zinc-950/20"
              )}
              title={isAuthenticated ? "Save this job" : "Login to save jobs"}
            >
              <Heart className={cn("h-4.5 w-4.5", isBookmarked && "fill-pink-500")} />
            </button>
          </div>
        </div>

        {/* Startup Telemetry Grid */}
        <div className="grid grid-cols-3 gap-3 my-5 py-4 border-b border-slate-150 dark:border-zinc-800/80">
          <div className="text-center rounded-2xl border border-slate-150 bg-slate-50/50 p-3 dark:border-zinc-800/40 dark:bg-zinc-950/10">
            <Rocket className="h-4 w-4 text-indigo-500 mx-auto mb-1.5" />
            <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">Stage</p>
            <p className="text-xs font-bold text-slate-800 dark:text-zinc-200 mt-0.5 truncate">
              {job.startup?.stage ? STAGE_LABELS[job.startup.stage] || job.startup.stage : "Idea"}
            </p>
          </div>
          <div className="text-center rounded-2xl border border-slate-150 bg-slate-50/50 p-3 dark:border-zinc-800/40 dark:bg-zinc-950/10">
            <Users2 className="h-4 w-4 text-emerald-500 mx-auto mb-1.5" />
            <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">Size</p>
            <p className="text-xs font-bold text-slate-800 dark:text-zinc-200 mt-0.5">
              {job.startup?.team_size ? `${job.startup.team_size} Builders` : "1-10 Employees"}
            </p>
          </div>
          <div className="text-center rounded-2xl border border-slate-150 bg-slate-50/50 p-3 dark:border-zinc-800/40 dark:bg-zinc-950/10">
            <Building2 className="h-4 w-4 text-cyan-500 mx-auto mb-1.5" />
            <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">Industry</p>
            <p className="text-xs font-bold text-slate-800 dark:text-zinc-200 mt-0.5 truncate">
              {job.startup?.industry || "SaaS / Tech"}
            </p>
          </div>
        </div>

        {/* AI Synergy Match Section */}
        <div className="mb-6">
          {isAuthenticated ? (
            <JobSynergyWidget
              score={job.matchScore || 0.5}
              reasons={job.matchReasons || ["Baseline match profile active"]}
              userRemotePreference={currentUserProfile?.remote_preference || "any"}
              jobIsRemote={job.is_remote}
              userLocation={currentUserProfile?.location || null}
              jobLocation={job.location}
              userPreferredSalaryMin={currentUserProfile?.preferred_salary_min || null}
              jobSalaryMin={job.salary_min}
              jobSalaryMax={job.salary_max}
            />
          ) : (
            /* Match Sandbox for Unlogged-in Users */
            <div className="rounded-2xl border border-dashed border-indigo-500/35 bg-indigo-500/[0.02] p-5 dark:border-zinc-800 dark:bg-zinc-950/20">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="h-4 w-4 text-indigo-500 animate-pulse" />
                <h3 className="font-display font-black text-slate-800 dark:text-zinc-200 text-xs uppercase tracking-wider">
                  Interactive AI Synergy Engine
                </h3>
              </div>
              <p className="text-xs text-muted-foreground font-semibold leading-relaxed mb-4">
                Want to check your fit? Select your current skills to calculate a simulated match score vector in real-time.
              </p>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {/* Seed sandbox checkboxes based on job tags */}
                {job.tags?.slice(0, 5).map((tag) => {
                  const isChecked = sandboxSkills.includes(tag.name);
                  return (
                    <button
                      key={tag.id}
                      onClick={() => {
                        if (isChecked) {
                          setSandboxSkills((prev) => prev.filter((s) => s !== tag.name));
                        } else {
                          setSandboxSkills((prev) => [...prev, tag.name]);
                        }
                      }}
                      className={cn(
                        "rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all",
                        isChecked
                          ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                          : "border-slate-200 bg-white text-slate-500 hover:text-slate-800 dark:border-zinc-800 dark:bg-zinc-900/40"
                      )}
                    >
                      {isChecked ? "✓ " : "+ "}
                      {tag.name}
                    </button>
                  );
                })}
              </div>

              {/* Custom skill input */}
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={customSkillInput}
                  onChange={(e) => setCustomSkillInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddSandboxSkill(customSkillInput)}
                  placeholder="Or type another skill..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-white"
                />
                <Button
                  onClick={() => handleAddSandboxSkill(customSkillInput)}
                  className="h-9 rounded-xl bg-indigo-650 hover:bg-indigo-750 text-white font-bold px-4 text-xs"
                >
                  Add
                </Button>
              </div>

              {hasSandboxApplied && (
                <div className="mt-4 pt-4 border-t border-indigo-500/15">
                  <JobSynergyWidget
                    score={sandboxScore}
                    reasons={[
                      "Simulated compatibility report",
                      "Matches sandbox capabilities profile",
                      `Found ${sandboxSkills.length} overlapping stack filters`,
                    ]}
                    userRemotePreference="any"
                    jobIsRemote={job.is_remote}
                    userLocation={null}
                    jobLocation={job.location}
                    userPreferredSalaryMin={null}
                    jobSalaryMin={job.salary_min}
                    jobSalaryMax={job.salary_max}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Job Description */}
        <div className="space-y-4 mb-8">
          <h3 className="font-display font-black text-slate-800 dark:text-zinc-200 text-sm uppercase tracking-wider">
            Job description
          </h3>
          <div className="prose prose-sm dark:prose-invert max-w-none text-slate-650 dark:text-zinc-300 font-semibold leading-relaxed whitespace-pre-wrap">
            {job.description || "No description provided for this opening."}
          </div>
        </div>
      </div>

      {/* Dynamic CTA Application Trigger */}
      <div className="pt-5 border-t border-slate-150 dark:border-zinc-800/80">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Compensation Package</p>
            <p className="text-base font-black text-slate-800 dark:text-white flex items-center gap-1.5">
              <Banknote className="h-4.5 w-4.5 text-emerald-500" />
              {formatSalary(job.salary_min, job.salary_max, job.location)}
            </p>
            {job.equity_min !== null && (
              <p className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400">
                🚀 {job.equity_min}% {job.equity_max && job.equity_max !== job.equity_min ? `– ${job.equity_max}%` : ""} Equity Share
              </p>
            )}
          </div>

          <div className="w-full sm:w-auto">
            <EasyApplyModal
              jobId={job.id}
              isAuthenticated={isAuthenticated}
              loginHref={`/auth/login?redirectTo=${encodeURIComponent(`/jobs`)}`}
              jobTitle={job.title}
              companyName={job.startup?.name}
              applicationCount={job.application_count}
              triggerClassName="group relative w-full sm:w-auto overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 px-8 py-3.5 text-xs font-black uppercase tracking-wider text-white shadow-xl shadow-indigo-650/15 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-indigo-650/25 flex items-center justify-center gap-2 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
