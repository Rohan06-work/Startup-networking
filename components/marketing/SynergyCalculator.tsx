"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Brain, Cpu, ArrowRight, RefreshCw, Zap, ShieldCheck, Scale } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { useLandingCoordinator } from "@/components/marketing/LandingCoordinator";
import {
  evaluateTeamSynergy,
  type SynergyRoleId,
} from "@/lib/services/LandingExperienceService";

const ROLES: { id: SynergyRoleId; label: string; skills: string[] }[] = [
  { id: "dev", label: "Developer / CTO", skills: ["React", "Rust", "System Architecture", "AI Pipelines"] },
  { id: "gtm", label: "GTM / Sales Founder", skills: ["Enterprise Sales", "Growth Loops", "B2B Marketing"] },
  { id: "design", label: "Product Designer / UX", skills: ["Figma", "User Research", "Interaction Design"] },
  { id: "product", label: "Product Manager", skills: ["Product Roadmap", "Analytics", "Sprint Execution"] },
  { id: "ai", label: "AI / ML Researcher", skills: ["PyTorch", "Model Fine-tuning", "LLM Contexts"] },
];

const CALC_STEPS = [
  "Parsing skill complementarity index...",
  "Evaluating operational overlap matrix...",
  "Running GTM vs Execution balance simulations...",
  "Synthesizing synergy coefficient...",
];

export function SynergyCalculator() {
  const {
    synergyYourRole,
    setSynergyYourRole,
    synergyPartnerRole,
    setSynergyPartnerRole,
  } = useLandingCoordinator();

  const [calcStep, setCalcStep] = useState<"idle" | "loading" | "done">("done");
  const [loadingStep, setLoadingStep] = useState(0);
  const loadingInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const result = evaluateTeamSynergy({
    yourRole: synergyYourRole,
    partnerRole: synergyPartnerRole,
  });

  const calculateSynergy = () => {
    setCalcStep("loading");
    setLoadingStep(0);

    let current = 0;
    if (loadingInterval.current) clearInterval(loadingInterval.current);

    loadingInterval.current = setInterval(() => {
      if (current < CALC_STEPS.length - 1) {
        current++;
        setLoadingStep(current);
      } else {
        if (loadingInterval.current) clearInterval(loadingInterval.current);
        setCalcStep("done");
      }
    }, 320);
  };

  useEffect(() => {
    return () => {
      if (loadingInterval.current) clearInterval(loadingInterval.current);
    };
  }, []);

  return (
    <div
      id="synergy-lab"
      className="mx-auto w-full max-w-5xl rounded-[2rem] border border-border/80 bg-card/85 p-6 md:p-10 shadow-xl backdrop-blur-2xl relative overflow-hidden text-left scroll-mt-28"
    >
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-gradient-to-br from-blue-500/20 via-indigo-500/10 to-transparent blur-[80px] pointer-events-none rounded-full" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-gradient-to-tr from-emerald-500/10 via-teal-500/5 to-transparent blur-[80px] pointer-events-none rounded-full" />

      <div className="relative z-10 flex flex-col lg:flex-row gap-8 lg:items-center">
        {/* Left side: Role selectors */}
        <div className="flex-1 space-y-6">
          <div>
            <span className="mb-3.5 inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[10px] uppercase tracking-widest font-black text-blue-600 dark:text-blue-400 shadow-sm">
              <Brain className="h-3.5 w-3.5" /> Interactive Synergy Lab
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Co-Founder Synergy Simulator
            </h2>
            <p className="mt-2 text-xs text-muted-foreground font-semibold leading-relaxed">
              Verify how your capabilities complement a partner across execution, distribution, and recommended equity split.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Your Primary Role
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSynergyYourRole(r.id)}
                    aria-pressed={synergyYourRole === r.id}
                    className={cn(
                      "rounded-xl border p-2.5 text-xs font-bold text-center transition-all duration-200",
                      synergyYourRole === r.id
                        ? "border-blue-600/40 bg-blue-600/10 text-blue-600 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-400 shadow-sm"
                        : "border-slate-200 bg-white/50 text-slate-700 hover:bg-slate-50 dark:border-border/80 dark:bg-background/80 dark:text-zinc-400 dark:hover:bg-zinc-900",
                    )}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {ROLES.find((r) => r.id === synergyYourRole)?.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center rounded-full bg-blue-500/10 border border-blue-500/15 px-2.5 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Target Partner Role
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSynergyPartnerRole(r.id)}
                    aria-pressed={synergyPartnerRole === r.id}
                    className={cn(
                      "rounded-xl border p-2.5 text-xs font-bold text-center transition-all duration-200",
                      synergyPartnerRole === r.id
                        ? "border-indigo-600/40 bg-indigo-600/10 text-indigo-600 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-400 shadow-sm"
                        : "border-slate-200 bg-white/50 text-slate-700 hover:bg-slate-50 dark:border-border/80 dark:bg-background/80 dark:text-zinc-400 dark:hover:bg-zinc-900",
                    )}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {ROLES.find((r) => r.id === synergyPartnerRole)?.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center rounded-full bg-indigo-500/10 border border-indigo-500/15 px-2.5 py-0.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={calcStep === "loading"}
            onClick={calculateSynergy}
            className="glow-ring-cta w-full flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-md shadow-blue-500/15 transition-all hover:scale-[1.01] active:scale-95 disabled:opacity-45"
          >
            {calcStep === "loading" ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" /> Analyzing alignment...
              </>
            ) : (
              <>
                Run Deep Synergy Audit <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>

        {/* Right side: Simulation Result */}
        <div className="w-full lg:w-[360px] shrink-0 min-h-[340px] flex items-center justify-center p-5 bg-slate-50/70 dark:bg-background/85 border border-slate-200/60 dark:border-border/60 rounded-[2rem]">
          <AnimatePresence mode="wait">
            {calcStep === "loading" ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full space-y-4 px-2"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 animate-pulse">
                  <Sparkles className="h-5.5 w-5.5 animate-spin" />
                </div>
                <h4 className="text-xs font-black uppercase text-slate-800 dark:text-zinc-300 text-center">
                  Computing Synergy Matrix...
                </h4>
                <div className="space-y-2">
                  {CALC_STEPS.map((step, idx) => (
                    <div key={step} className="space-y-1">
                      <p
                        className={cn(
                          "text-[10px] font-semibold transition-colors duration-300",
                          idx <= loadingStep
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-muted-foreground/50",
                        )}
                      >
                        {step}
                      </p>
                      <div className="h-1 w-full rounded-full bg-slate-200/60 dark:bg-zinc-800/60 overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                          initial={{ width: "0%" }}
                          animate={{ width: idx <= loadingStep ? "100%" : "0%" }}
                          transition={{ duration: 0.35, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`${synergyYourRole}-${synergyPartnerRole}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="w-full space-y-4 text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-20 flex items-center justify-center shrink-0">
                    <svg className="absolute inset-0 h-full w-full transform -rotate-90">
                      <defs>
                        <linearGradient id="score-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#3b82f6" />
                          <stop offset="50%" stopColor="#8b5cf6" />
                          <stop offset="100%" stopColor="#10b981" />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="40"
                        cy="40"
                        r="34"
                        className="stroke-slate-200 dark:stroke-zinc-800/80"
                        strokeWidth="5"
                        fill="transparent"
                      />
                      <motion.circle
                        cx="40"
                        cy="40"
                        r="34"
                        stroke="url(#score-grad)"
                        strokeWidth="6"
                        strokeLinecap="round"
                        fill="transparent"
                        strokeDasharray={213}
                        initial={{ strokeDashoffset: 213 }}
                        animate={{ strokeDashoffset: 213 - (213 * result.score) / 100 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                      />
                    </svg>
                    <span className="font-display text-base font-black text-slate-900 dark:text-white relative z-10">
                      {result.score}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">
                      Synergy Score
                    </span>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                      {result.title}
                    </h4>
                    <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-0.5 mt-0.5 uppercase">
                      <Zap className="h-3 w-3" /> {result.tierLabel}
                    </p>
                  </div>
                </div>

                {/* Multi-axis breakdown bars */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Execution", val: result.breakdown.execution, color: "bg-blue-500" },
                    { label: "GTM", val: result.breakdown.distribution, color: "bg-emerald-500" },
                    { label: "Balance", val: result.breakdown.complementarity, color: "bg-violet-500" },
                  ].map((bar) => (
                    <div key={bar.label} className="rounded-xl border border-border/60 bg-card/70 p-2">
                      <div className="flex items-center justify-between text-[9px] font-black text-muted-foreground">
                        <span>{bar.label}</span>
                        <span className="text-foreground">{bar.val}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div className={cn("h-full rounded-full", bar.color)} style={{ width: `${bar.val}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-xs font-semibold leading-relaxed text-slate-700 dark:text-zinc-300">
                  {result.analysis}
                </p>

                <div className="rounded-xl bg-blue-500/[0.06] border border-blue-500/15 p-2.5 text-[10px] font-semibold text-blue-700 dark:text-blue-300 flex items-center gap-2">
                  <Scale className="h-3.5 w-3.5 shrink-0" />
                  <span>Suggested split: {result.recommendedSplit}</span>
                </div>

                <div className="rounded-xl bg-amber-500/[0.06] border border-amber-500/15 p-2.5 text-[10px] font-semibold text-amber-700 dark:text-amber-400 flex items-start gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                  <span>{result.warning}</span>
                </div>

                <Link
                  href={result.actionHref}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-zinc-950 px-4 py-2.5 text-xs font-black hover:opacity-90 transition-opacity"
                >
                  Find matching {ROLES.find((r) => r.id === synergyPartnerRole)?.label}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
