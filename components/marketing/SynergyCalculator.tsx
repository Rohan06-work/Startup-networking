"use client";

import { useState, useTransition, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Brain, Cpu, ArrowRight, RefreshCw, Zap, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

const ROLES = [
  { id: "dev", label: "Developer / CTO", skills: ["React", "Rust", "System Architecture", "AI Pipelines"] },
  { id: "gtm", label: "GTM / Sales Founder", skills: ["Enterprise Sales", "Growth Hacking", "B2B Marketing"] },
  { id: "design", label: "Product Designer / UX", skills: ["Figma", "User Research", "Interaction Design"] },
  { id: "product", label: "Product Manager", skills: ["Product Roadmap", "Analytics", "Sprint Execution"] },
  { id: "ai", label: "AI / ML Researcher", skills: ["PyTorch", "Model Fine-tuning", "LLM Contexts"] },
];

const CALC_STEPS = [
  "Parsing skill complementarity index...",
  "Evaluating operational overlap matrix...",
  "Running GTM vs Execution balance simulations...",
  "Synthesizing synergy coefficient..."
];

export function SynergyCalculator() {
  const [yourRole, setYourRole] = useState("dev");
  const [partnerRole, setPartnerRole] = useState("gtm");
  const [calcStep, setCalcStep] = useState<"idle" | "loading" | "done">("idle");
  const [loadingStep, setLoadingStep] = useState(0);
  const [score, setScore] = useState(0);
  const loadingInterval = useRef<NodeJS.Timeout | null>(null);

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
        // Determine synergy score based on compatibility rules
        let targetScore = 80;
        if (yourRole === "dev" && partnerRole === "gtm") targetScore = 96; // Classic hackers + hustlers
        else if (yourRole === "ai" && partnerRole === "dev") targetScore = 91; // High technical synergy
        else if (yourRole === "dev" && partnerRole === "design") targetScore = 88; // Excellent product build synergy
        else if (yourRole === "gtm" && partnerRole === "product") targetScore = 84; // Good product & marketing team
        else if (yourRole === partnerRole) targetScore = 65; // Same roles have lower overlap/redundancy warning
        else targetScore = 82 + (Math.floor(Math.random() * 8)); // default

        setScore(targetScore);
        setCalcStep("done");
      }
    }, 850);
  };

  useEffect(() => {
    return () => {
      if (loadingInterval.current) clearInterval(loadingInterval.current);
    };
  }, []);

  const getPlaybook = () => {
    if (yourRole === "dev" && partnerRole === "gtm") {
      return {
        title: "The Hacker & Hustler Loop",
        analysis: "Maximum synergy level. You have a clean separation of concerns: one builds the engine, the other sells the vision. Excellent defense against the 'building without users' trap.",
        warning: "Danger point: Misalignment on pricing models or launch speed. Establish a shared rhythm early."
      };
    }
    if (yourRole === "ai" && partnerRole === "dev") {
      return {
        title: "Technical Acceleration Engine",
        analysis: "Extremely strong capabilities. The AI researcher shapes core models and latency improvements, while the developer wraps them in scalable APIs and beautiful UI.",
        warning: "Danger point: High product risk. You risk building beautiful tech that lacks a clear market need. Hire a GTM advisor early."
      };
    }
    if (yourRole === partnerRole) {
      return {
        title: "Operational Redundancy Risk",
        analysis: "Moderate compatibility. While your mutual understanding of code or sales is high, you lack cognitive diversity. Both of you will try to own the same side of the company.",
        warning: "Danger point: Neglecting sales or product. Divide responsibilities strictly so one focuses on GTM and the other on builder operations."
      };
    }
    return {
      title: "Balanced Venture Loop",
      analysis: "Solid execution team. Complementary operational capabilities will translate directly into systematic milestones and fast delivery feedback cycles.",
      warning: "Danger point: Keep communications open. Ensure clear product definition to avoid sprint drift."
    };
  };

  const playbook = getPlaybook();

  return (
    <div className="noise-overlay mx-auto w-full max-w-4xl rounded-[2.5rem] border border-white/10 bg-white/60 dark:bg-card/45 p-6 md:p-10 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.5)] backdrop-blur-2xl relative overflow-hidden text-left mt-24">
      {/* Ambient shifting background glow */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-gradient-to-br from-blue-500/20 via-indigo-500/10 to-transparent blur-[80px] pointer-events-none rounded-full animate-pulse [animation-duration:8s]" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-gradient-to-tr from-emerald-500/10 via-teal-500/5 to-transparent blur-[80px] pointer-events-none rounded-full animate-pulse [animation-duration:10s]" />
      
      <div className="relative z-10 flex flex-col lg:flex-row gap-8 lg:items-center">
        {/* Left side: Role selectors */}
        <div className="flex-1 space-y-6">
          <div>
            <span className="mb-3.5 inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[10px] uppercase tracking-widest font-black text-blue-600 dark:text-blue-400 shadow-sm">
              <Brain className="h-3.5 w-3.5" /> Interactive Sandbox
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Co-Founder Synergy Simulator
            </h2>
            <p className="mt-2 text-xs text-muted-foreground font-semibold leading-relaxed">
              Verify how your skills and responsibilities align with potential partners. Ensure you have the balanced skills to build, market, and sell.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Your Primary Role</label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setYourRole(r.id);
                      if (calcStep === "done") setCalcStep("idle");
                    }}
                    className={cn(
                      "rounded-xl border p-2.5 text-xs font-bold text-center transition-all duration-200",
                      yourRole === r.id
                        ? "border-blue-600/30 bg-blue-600/10 text-blue-600 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400"
                        : "border-slate-200 bg-white/40 text-slate-700 hover:bg-slate-50 dark:border-zinc-800/80 dark:bg-zinc-950/20 dark:text-zinc-400 dark:hover:bg-zinc-850"
                    )}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              {/* Animated skill tags for selected role */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {ROLES.find((r) => r.id === yourRole)?.skills.map((skill, i) => (
                  <span
                    key={skill}
                    className="animate-tag-pop inline-flex items-center rounded-full bg-blue-500/10 border border-blue-500/15 px-2.5 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400"
                    style={{ animationDelay: `${i * 80}ms` }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Target Partner Role</label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setPartnerRole(r.id);
                      if (calcStep === "done") setCalcStep("idle");
                    }}
                    className={cn(
                      "rounded-xl border p-2.5 text-xs font-bold text-center transition-all duration-200",
                      partnerRole === r.id
                        ? "border-blue-600/30 bg-blue-600/10 text-blue-600 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400"
                        : "border-slate-200 bg-white/40 text-slate-700 hover:bg-slate-50 dark:border-zinc-800/80 dark:bg-zinc-950/20 dark:text-zinc-400 dark:hover:bg-zinc-850"
                    )}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              {/* Animated skill tags for selected partner role */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {ROLES.find((r) => r.id === partnerRole)?.skills.map((skill, i) => (
                  <span
                    key={skill}
                    className="animate-tag-pop inline-flex items-center rounded-full bg-blue-500/10 border border-blue-500/15 px-2.5 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400"
                    style={{ animationDelay: `${i * 80}ms` }}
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
                Calculate Synergy Match <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>

        {/* Right side: Simulation Graphics/Result */}
        <div className="w-full lg:w-[320px] shrink-0 min-h-[290px] flex items-center justify-center p-5 bg-slate-50/50 dark:bg-zinc-950/40 border border-slate-200/50 dark:border-zinc-800/50 rounded-[2rem]">
          <AnimatePresence mode="wait">
            {calcStep === "idle" && (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center space-y-3"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 border border-blue-500/20">
                  <Cpu className="h-5.5 w-5.5" />
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-800 dark:text-zinc-300">Ready to simulate</h4>
                  <p className="text-[10px] text-muted-foreground mt-1 max-w-[200px]">Select roles on the left to review team balance score.</p>
                </div>
              </motion.div>
            )}

            {calcStep === "loading" && (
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
                <h4 className="text-xs font-black uppercase text-slate-800 dark:text-zinc-300 text-center">Calculating...</h4>
                {/* Stepped progress bar */}
                <div className="space-y-2">
                  {CALC_STEPS.map((step, idx) => (
                    <div key={idx} className="space-y-1">
                      <p className={cn(
                        "text-[10px] font-semibold transition-colors duration-300",
                        idx <= loadingStep ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground/50"
                      )}>
                        {step}
                      </p>
                      <div className="h-1 w-full rounded-full bg-slate-200/60 dark:bg-zinc-800/60 overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                          initial={{ width: '0%' }}
                          animate={{ width: idx <= loadingStep ? '100%' : '0%' }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {calcStep === "done" && (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="w-full space-y-4 text-left"
              >
                {/* Score gauge */}
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-20 flex items-center justify-center shrink-0">
                    <svg className="absolute inset-0 h-full w-full transform -rotate-90">
                      <defs>
                        <linearGradient id="score-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#3b82f6" />
                          <stop offset="50%" stopColor="#8b5cf6" />
                          <stop offset="100%" stopColor="#10b981" />
                        </linearGradient>
                        <filter id="glow-shadow">
                          <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#6366f1" floodOpacity="0.4" />
                        </filter>
                      </defs>
                      <circle
                        cx="40"
                        cy="40"
                        r="34"
                        className="stroke-slate-100 dark:stroke-zinc-800/80"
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
                        strokeDashoffset={213 - (213 * score) / 100}
                        initial={{ strokeDashoffset: 213 }}
                        animate={{ strokeDashoffset: 213 - (213 * score) / 100 }}
                        transition={{ duration: 1.1, ease: "easeOut" }}
                        style={{ filter: "url(#glow-shadow)" }}
                      />
                    </svg>
                    <motion.span
                      className="font-display text-base font-black text-slate-900 dark:text-white relative z-10"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.3 }}
                    >
                      {score}%
                    </motion.span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">Synergy Score</span>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white mt-0.5">{playbook.title}</h4>
                    <p className="text-[9px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-0.5 mt-0.5 uppercase">
                      <Zap className="h-3 w-3" /> {score >= 90 ? "High Catalyst" : score >= 75 ? "Strong Match" : "Redundancy Caution"}
                    </p>
                  </div>
                </div>

                <div className="h-px bg-slate-200 dark:bg-zinc-800" />

                {/* Analysis detail */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold leading-relaxed text-slate-700 dark:text-zinc-300">
                    {playbook.analysis}
                  </p>
                  <div className="rounded-xl bg-amber-500/[0.04] border border-amber-500/10 p-3 text-[10px] font-semibold text-amber-700 dark:text-amber-400 flex items-start gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                    <span>{playbook.warning}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
