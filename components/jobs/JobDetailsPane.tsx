"use client";

import { useState, useEffect } from "react";
import {
  MapPin, Clock, Banknote, ShieldCheck, Heart, Sparkles,
  ExternalLink, Building2, Users2, Rocket, Briefcase, Zap, TrendingUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { JobSynergyWidget } from "./JobSynergyWidget";
import { EasyApplyModal } from "./EasyApplyModal";
import { toggleJobBookmark } from "@/lib/actions/job.actions";
import { cn, formatSalary } from "@/lib/utils/helpers";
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

  useEffect(() => {
    setSandboxSkills([]);
  }, [job?.id]);

  if (!job) return <EmptyPaneState />;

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

  const sandboxScore = Math.min(0.96, 0.48 + sandboxSkills.filter((s) =>
    job.tags?.some((t) => t.name.toLowerCase().includes(s.toLowerCase()))
  ).length * 0.16);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-white/20 bg-white/40 shadow-2xl backdrop-blur-3xl dark:border-border/50 dark:bg-card/40 relative">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 pointer-events-none" />
      {/* === Header ========================================================= */}
      <div className="shrink-0 border-b border-white/20 p-6 dark:border-border/50 relative z-10">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {/* Badges */}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.1)]">
                {job.type}
              </span>
              {job.is_remote && (
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                  Remote OK
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="font-display text-2xl font-black leading-tight tracking-tight text-slate-900 dark:text-white">
              {job.title}
            </h1>

            {/* Company */}
            <p className="mt-2 flex items-center gap-1.5 text-sm font-black text-indigo-600 dark:text-indigo-400">
              <Building2 className="h-4 w-4" />
              {job.startup?.name}
              {job.startup?.website && (
                <a
                  href={job.startup.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted-foreground transition-colors hover:text-indigo-500"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </p>
          </div>

          {/* Bookmark button */}
          <button
            onClick={handleToggleBookmark}
            disabled={loadingBookmark || !isAuthenticated}
            aria-label={isBookmarked ? "Remove bookmark" : "Bookmark job"}
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-all duration-300 hover:scale-105",
              !isAuthenticated
                ? "cursor-not-allowed border-slate-200 bg-slate-50 text-muted-foreground opacity-40"
                : isBookmarked
                ? "border-pink-500/20 bg-pink-500/10 text-pink-500 shadow-[0_0_15px_rgba(236,72,153,0.2)]"
                : "border-white/40 bg-white/50 text-muted-foreground hover:border-slate-300 hover:bg-white/80 hover:text-slate-600 dark:border-border/50 dark:bg-card/50"
            )}
          >
            <Heart className={cn("h-5 w-5 transition-transform duration-300", isBookmarked && "fill-pink-500 scale-110")} />
          </button>
        </div>
      </div>

      {/* === Scrollable content ============================================= */}
      <div
        tabIndex={0}
        aria-label="Job details content"
        className="flex-1 space-y-6 overflow-y-auto p-6 text-left scrollbar-thin scrollbar-thumb-slate-200/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 relative z-10"
      >
        {/* Telemetry mini-cards */}
        <div className="grid grid-cols-3 gap-2.5">
          <TelemetryCard
            icon={<Rocket className="h-4 w-4 text-indigo-500" />}
            label="Stage"
            value={job.startup?.stage ? STAGE_LABELS[job.startup.stage] || job.startup.stage : "Idea"}
          />
          <TelemetryCard
            icon={<Users2 className="h-4 w-4 text-emerald-500" />}
            label="Size"
            value={job.startup?.team_size ? `${job.startup.team_size} people` : "1-10"}
          />
          <TelemetryCard
            icon={<Building2 className="h-4 w-4 text-cyan-500" />}
            label="Industry"
            value={job.startup?.industry || "SaaS / Tech"}
          />
        </div>

        {/* Otta Runway Radar & Notice Period Tiers */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            {job.runway_status === "profitable" ? "Profitable / Bootstrapped" : ">18 Mo Runway (Well-Funded)"}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <Zap className="h-3.5 w-3.5 text-blue-500" />
            Immediate / 15d Joiners Prioritized
          </span>
        </div>

        {/* Wellfound Equity Exit Simulator Widget */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-card/60 p-4 text-left">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-indigo-500" />
              <span className="text-xs font-black uppercase tracking-wider text-foreground">
                Wellfound Exit Upside Simulator
              </span>
            </div>
            <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
              {job.equity_max ? `${job.equity_max}% Equity` : "0.5% – 1.5% Pool"}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground font-medium mb-3">
            Estimated founder/staff equity proceeds at realistic future acquisition milestones (with 20% estimated round dilution).
          </p>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2 rounded-xl bg-white dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700">
              <span className="text-[9px] font-bold text-muted-foreground uppercase block">$25M Exit</span>
              <span className="text-xs font-black text-foreground mt-0.5 block">
                ${Math.round(25000000 * ((job.equity_max || 0.5) / 100) * 0.8).toLocaleString()}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-white dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700">
              <span className="text-[9px] font-bold text-muted-foreground uppercase block">$100M Scale</span>
              <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                ${Math.round(100000000 * ((job.equity_max || 0.5) / 100) * 0.8).toLocaleString()}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-white dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700">
              <span className="text-[9px] font-bold text-muted-foreground uppercase block">$500M Pre-IPO</span>
              <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 mt-0.5 block">
                ${Math.round(500000000 * ((job.equity_max || 0.5) / 100) * 0.8).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Synergy or Sandbox */}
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
          <SandboxWidget
            job={job}
            sandboxSkills={sandboxSkills}
            setSandboxSkills={setSandboxSkills}
            customSkillInput={customSkillInput}
            setCustomSkillInput={setCustomSkillInput}
            onAddSkill={handleAddSandboxSkill}
            sandboxScore={sandboxScore}
          />
        )}

        {/* Job description */}
        <div className="space-y-2.5">
          <h3 className="font-display text-xs font-black uppercase tracking-wider text-slate-700 dark:text-zinc-200">
            Job description
          </h3>
          <div className="prose prose-sm max-w-none whitespace-pre-wrap font-semibold leading-relaxed text-slate-600 dark:prose-invert dark:text-zinc-300">
            {job.description || "No description provided for this opening."}
          </div>
        </div>
      </div>

      {/* === Footer / Apply bar ============================================= */}
      <div className="shrink-0 border-t border-white/20 p-6 dark:border-border/50 bg-white/30 dark:bg-card/40 relative z-10 backdrop-blur-3xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 text-left">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-zinc-400">
              Compensation
            </p>
            <p className="flex items-center gap-2 text-lg font-black text-slate-900 dark:text-white">
              <Banknote className="h-5 w-5 text-emerald-500" />
              {formatSalary(job.salary_min, job.salary_max, job.location)}
            </p>
            {job.equity_min !== null && (
              <p className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                🚀 {job.equity_min}%{job.equity_max && job.equity_max !== job.equity_min ? ` – ${job.equity_max}%` : ""} Equity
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
              questionnaire={job.questionnaire}
              triggerClassName="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_auto] px-8 py-4 text-sm font-black uppercase tracking-widest text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] hover:animate-gradient-x sm:w-auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* === Sub-components ======================================================= */

function EmptyPaneState() {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/30 py-28 text-center dark:border-zinc-800 dark:bg-background/80">
      <Briefcase className="mb-4 h-10 w-10 text-muted-foreground dark:text-zinc-600" />
      <h3 className="font-display text-base font-black uppercase tracking-wider text-slate-600 dark:text-zinc-400">
        Select a role
      </h3>
      <p className="mt-1.5 max-w-xs text-xs font-semibold text-muted-foreground dark:text-zinc-500">
        Click any role from the list to view details, compatibility scores, and apply.
      </p>
    </div>
  );
}

function TelemetryCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-slate-200/50 bg-slate-50/50 p-3 text-center dark:border-border/60 dark:bg-background/80">
      {icon}
      <p className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="truncate text-[10px] font-bold text-slate-700 dark:text-zinc-200">{value}</p>
    </div>
  );
}

function SandboxWidget({
  job,
  sandboxSkills,
  setSandboxSkills,
  customSkillInput,
  setCustomSkillInput,
  onAddSkill,
  sandboxScore,
}: {
  job: JobWithStartup;
  sandboxSkills: string[];
  setSandboxSkills: React.Dispatch<React.SetStateAction<string[]>>;
  customSkillInput: string;
  setCustomSkillInput: (v: string) => void;
  onAddSkill: (s: string) => void;
  sandboxScore: number;
}) {
  const hasApplied = sandboxSkills.length > 0;
  return (
    <div className="rounded-2xl border border-dashed border-indigo-500/30 bg-indigo-500/[0.02] p-4 text-left dark:border-zinc-700 dark:bg-background/80">
      <div className="mb-2.5 flex items-center gap-2">
        <Sparkles className="h-3.5 w-3.5 animate-pulse text-indigo-500" />
        <h3 className="font-display text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-zinc-200">
          Interactive Synergy Engine
        </h3>
      </div>
      <p className="mb-3 text-[11px] font-semibold leading-relaxed text-slate-500 dark:text-zinc-400">
        Select your skills to calculate a simulated match score in real-time.
      </p>

      {/* Skill chips */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {job.tags?.slice(0, 5).map((tag) => {
          const isChecked = sandboxSkills.includes(tag.name);
          return (
            <button
              key={tag.id}
              onClick={() => {
                if (isChecked) setSandboxSkills((prev) => prev.filter((s) => s !== tag.name));
                else setSandboxSkills((prev) => [...prev, tag.name]);
              }}
              className={cn(
                "cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all",
                isChecked
                  ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                  : "border-slate-200 bg-white text-slate-500 hover:text-slate-700 dark:border-zinc-800 dark:bg-card/40"
              )}
            >
              {isChecked ? "✓ " : "+ "}
              {tag.name}
            </button>
          );
        })}
      </div>

      {/* Custom skill input */}
      <div className="mb-3 flex gap-2">
        <input
          type="text"
          value={customSkillInput}
          onChange={(e) => setCustomSkillInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onAddSkill(customSkillInput)}
          placeholder="Or type another skill…"
          className="h-8 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-800 dark:bg-background/80 dark:text-white"
        />
        <Button
          onClick={() => onAddSkill(customSkillInput)}
          className="h-8 rounded-lg bg-indigo-600 px-3 text-xs font-bold text-white hover:bg-indigo-500 shadow-xs"
        >
          Add
        </Button>
      </div>

      {/* Synergy result */}
      {hasApplied && (
        <div className="mt-3.5 border-t border-indigo-500/15 pt-3.5">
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
  );
}
