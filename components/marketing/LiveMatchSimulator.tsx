"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Sparkles,
  Cpu,
  Users,
  TrendingUp,
  Zap,
  ArrowRight,
  ShieldCheck,
  Target,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/helpers";
import { useLandingCoordinator } from "@/components/marketing/LandingCoordinator";
import {
  simulateEcosystemMatches,
  type MatchCandidateSeed,
  type SimulatorGoalId,
  type SimulatorRoleId,
  type SimulatorStageId,
} from "@/lib/services/LandingExperienceService";
import type { FeaturedStartupItem, OpenJobItem } from "@/lib/queries/landing-queries";

const ROLES: { id: SimulatorRoleId; label: string; icon: React.ComponentType<{ className?: string }>; badge: string }[] = [
  { id: "tech", label: "Full-Stack AI Engineer", icon: Cpu, badge: "High Demand" },
  { id: "ceo", label: "Serial Founder / CEO", icon: Users, badge: "VC Backed" },
  { id: "growth", label: "Growth & GTM Lead", icon: TrendingUp, badge: "Scale Expert" },
  { id: "product", label: "Product & UX Lead", icon: Target, badge: "Design Signal" },
];

const GOALS: SimulatorGoalId[] = [
  "Find Co-founder",
  "Hire Early Engineers",
  "Raise Seed Capital",
  "Validate Pitch Idea",
];

const STAGES: { id: SimulatorStageId | "all"; label: string }[] = [
  { id: "all", label: "All Stages" },
  { id: "idea", label: "Idea" },
  { id: "pre-seed", label: "Pre-seed" },
  { id: "seed", label: "Seed" },
  { id: "series-a", label: "Series A" },
];

interface LiveMatchSimulatorProps {
  startups?: FeaturedStartupItem[];
  jobs?: OpenJobItem[];
}

function normalizeStageKey(stage: string | null): SimulatorStageId {
  const s = (stage || "").toLowerCase();
  if (s.includes("pre-seed")) return "pre-seed";
  if (s.includes("seed")) return "seed";
  if (s.includes("series")) return "series-a";
  return "idea";
}

export function LiveMatchSimulator({ startups = [], jobs = [] }: LiveMatchSimulatorProps) {
  const {
    simulatorRole,
    setSimulatorRole,
    simulatorGoal,
    setSimulatorGoal,
    simulatorStage,
    setSimulatorStage,
    transferRoleToSynergy,
  } = useLandingCoordinator();

  const [isSimulating, setIsSimulating] = useState(false);
  const simTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (simTimerRef.current) clearTimeout(simTimerRef.current);
    };
  }, []);

  const triggerPulse = () => {
    setIsSimulating(true);
    if (simTimerRef.current) clearTimeout(simTimerRef.current);
    simTimerRef.current = setTimeout(() => setIsSimulating(false), 260);
  };

  const realCandidates = useMemo<MatchCandidateSeed[]>(() => {
    const startupCandidates: MatchCandidateSeed[] = startups.map((s) => ({
      id: `startup-${s.id}`,
      name: s.name,
      stage: s.stage || "Early Stage",
      stageKey: normalizeStageKey(s.stage),
      baseScore: 86,
      roles: ["tech", "ceo", "product"],
      goalAffinity: ["Find Co-founder", "Raise Seed Capital", "Validate Pitch Idea"],
      tags: [s.industry || "Technology", s.teamSize ? `${s.teamSize} team` : "Registered"].filter(Boolean),
      roleNeeded: s.tagline || "Registered Startup Venture",
      velocitySignal: s.ownerName ? `Founded by ${s.ownerName}` : "Verified startup listing",
      introEta: "Direct",
      ctaHref: `/startups/${s.slug || s.id}`,
    }));

    const jobCandidates: MatchCandidateSeed[] = jobs.map((j) => ({
      id: `job-${j.id}`,
      name: j.startupName,
      stage: j.startupStage || "Hiring",
      stageKey: normalizeStageKey(j.startupStage),
      baseScore: 88,
      roles: ["tech", "growth", "product"],
      goalAffinity: ["Hire Early Engineers"],
      tags: [j.type || "Full-time", j.isRemote ? "Remote" : j.location || "Hybrid"].filter(Boolean),
      roleNeeded: j.title,
      velocitySignal: j.equityMin ?? j.equityMax ? `Equity ${j.equityMin ?? j.equityMax}%` : "Transparent compensation",
      introEta: "Direct",
      ctaHref: `/jobs/${j.id}`,
    }));

    return [...startupCandidates, ...jobCandidates];
  }, [startups, jobs]);

  const currentMatches = useMemo(
    () =>
      simulateEcosystemMatches({
        role: simulatorRole,
        goal: simulatorGoal,
        stage: simulatorStage,
        candidates: realCandidates,
      }),
    [simulatorRole, simulatorGoal, simulatorStage, realCandidates],
  );

  const avgScore = useMemo(() => {
    if (currentMatches.length === 0) return 0;
    return Math.round(
      currentMatches.reduce((acc, m) => acc + m.score, 0) / currentMatches.length,
    );
  }, [currentMatches]);

  return (
    <div
      aria-label="Live Match Engine Simulator"
      className="py-4 relative overflow-hidden text-left"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 via-indigo-500/5 to-transparent pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-blue-500/10 via-violet-500/10 to-emerald-500/5 blur-[120px] pointer-events-none rounded-full" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 backdrop-blur-md">
            <Zap className="h-3.5 w-3.5 text-amber-500" /> Interactive Intelligence Engine
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-display">
            Test Your{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Ecosystem Match Signal
            </span>
          </h2>
          <p className="text-slate-600 dark:text-zinc-400 font-medium text-base sm:text-lg">
            Combine your role, primary objective, and target stage to preview real-time multi-factor rankings—then send the pair directly to the Synergy Lab.
          </p>
        </div>

        <div className="rounded-[2.5rem] border border-white/60 dark:border-white/10 bg-white/75 dark:bg-background/85 p-6 sm:p-10 backdrop-blur-2xl shadow-2xl space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Step 1: Select Role */}
            <div className="space-y-3">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white font-bold text-[10px] shadow-xs">
                  1
                </span>
                Select Your Primary Build Profile
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ROLES.map((role) => {
                  const Icon = role.icon;
                  const active = simulatorRole === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => {
                        setSimulatorRole(role.id);
                        triggerPulse();
                      }}
                      aria-pressed={active}
                      className={cn(
                        "flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all duration-300",
                        active
                          ? "border-blue-500 bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 shadow-md ring-1 ring-blue-500/30"
                          : "border-slate-200/80 dark:border-border/80 bg-white/50 dark:bg-card/50 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-700",
                      )}
                    >
                      <div
                        className={cn(
                          "p-2 rounded-xl",
                          active
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400",
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold truncate">{role.label}</p>
                        <span className="text-[10px] font-semibold text-muted-foreground dark:text-zinc-500">
                          {role.badge}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Select Objective + Stage */}
            <div className="space-y-3">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white font-bold text-[10px] shadow-xs">
                  2
                </span>
                Select Primary Objective &amp; Stage
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {GOALS.map((goal) => {
                  const active = simulatorGoal === goal;
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => {
                        setSimulatorGoal(goal);
                        triggerPulse();
                      }}
                      aria-pressed={active}
                      className={cn(
                        "p-3.5 rounded-2xl border text-xs font-bold text-center transition-all duration-300",
                        active
                          ? "border-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 shadow-md ring-1 ring-indigo-500/30"
                          : "border-slate-200/80 dark:border-border/80 bg-white/50 dark:bg-card/50 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-700",
                      )}
                    >
                      {goal}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {STAGES.map((stg) => {
                  const active = simulatorStage === stg.id;
                  return (
                    <button
                      key={stg.id}
                      type="button"
                      onClick={() => {
                        setSimulatorStage(stg.id);
                        triggerPulse();
                      }}
                      aria-pressed={active}
                      className={cn(
                        "rounded-full px-3 py-1 text-[11px] font-bold border transition-colors",
                        active
                          ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "border-border/70 bg-card/60 text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {stg.label}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  Live Match Pipeline Active
                </div>
                <span className="text-[11px] font-black text-slate-700 dark:text-zinc-300">
                  Illustrative Cohort Fit: {avgScore}%
                </span>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-4 border-t border-slate-200/60 dark:border-border/60 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500" /> Ranked Matches ({simulatorGoal})
              </h3>
              <button
                type="button"
                onClick={() => transferRoleToSynergy(simulatorRole)}
                className="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                Analyze pair in Synergy Lab <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <AnimatePresence mode="wait">
              {isSimulating ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-48 flex flex-col items-center justify-center space-y-3 rounded-2xl bg-slate-100/50 dark:bg-card/40"
                >
                  <Cpu className="h-8 w-8 text-blue-500 animate-spin" />
                  <p className="text-xs font-bold text-slate-500 dark:text-zinc-400">
                    Re-ranking skill embeddings &amp; velocity signals...
                  </p>
                </motion.div>
              ) : currentMatches.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border/80 bg-card/50 p-10 text-center space-y-3">
                  <p className="text-sm font-bold text-foreground">
                    No published startups or open roles match yet.
                  </p>
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    This engine ranks only real, registered companies and roles in Supabase—zero synthetic placeholders.
                  </p>
                  <Link href="/startups/new">
                    <Button size="sm" variant="outline" className="rounded-full font-bold text-xs">
                      Register Your Startup &rarr;
                    </Button>
                  </Link>
                </div>
              ) : (
                <motion.div
                  key={`${simulatorRole}-${simulatorGoal}-${simulatorStage}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="grid gap-4 sm:grid-cols-3"
                >
                  {currentMatches.map((match) => (
                    <div
                      key={match.id}
                      className="group relative rounded-2xl border border-white/60 dark:border-border/80 bg-white/85 dark:bg-card/85 p-5 shadow-sm hover:shadow-xl hover:border-indigo-500/40 transition-all duration-300 text-left flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {match.name}
                            </h4>
                            <span className="text-[10px] font-bold text-muted-foreground dark:text-zinc-500">
                              {match.stage}
                            </span>
                          </div>
                          <span className="px-2 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-black border border-blue-500/20 shrink-0" title="Illustrative simulator fit">
                            {match.score}% Demo Fit
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                            Role Needed
                          </span>
                          <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                            {match.roleNeeded}
                          </p>
                        </div>

                        <div className="rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-border/50 px-2.5 py-2 space-y-1">
                          <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <Activity className="h-3 w-3" /> {match.velocitySignal}
                          </p>
                          <p className="text-[10px] font-medium text-muted-foreground">
                            {match.rationale} • Intro ETA {match.introEta}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {match.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-[10px] font-semibold text-slate-600 dark:text-zinc-400"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <Link
                        href={match.ctaHref}
                        className="mt-4 pt-3 border-t border-slate-100 dark:border-border/50 flex items-center justify-between text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500"
                      >
                        <span>{match.ctaLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/60 dark:border-border/60">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-zinc-400">
              <ShieldCheck className="h-4 w-4 text-blue-500" />
              <span>Verified Proof-of-Work &amp; Double Opt-In Warm Introductions</span>
            </div>
            <Link href="/signup">
              <Button variant="gradient" className="rounded-xl shadow-lg px-6 font-bold">
                Unlock Full Ecosystem Access <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
