"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, DollarSign, Percent, TrendingUp, CheckCircle, ArrowRight, Shield } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

// Mock jobs for the Transparent Comp widget
const MOCK_JOBS = [
  { id: 1, title: "Senior AI Architect", company: "NeuralFlow", salary: 185000, equity: 2.2, tags: ["PyTorch", "LLMs"] },
  { id: 2, title: "Full-Stack Engineer", company: "VibePay", salary: 140000, equity: 1.5, tags: ["Next.js", "Rust"] },
  { id: 3, title: "Lead Product Designer", company: "Dataweave", salary: 110000, equity: 0.8, tags: ["Figma", "SaaS"] },
];

export function TransparentCompWidget() {
  const [minSalary, setMinSalary] = useState(120000);
  const [minEquity, setMinEquity] = useState(1.0);

  const filteredJobs = MOCK_JOBS.filter(
    (job) => job.salary >= minSalary && job.equity >= minEquity
  );

  return (
    <div className="mt-4 rounded-2xl border border-border/80 bg-card/60 p-4 shadow-lg backdrop-blur-xl hover:border-blue-500/30 transition-all duration-300 relative overflow-hidden text-left">
      <div className="space-y-3">
        {/* Sliders */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-0.5">
              <DollarSign className="h-3 w-3 text-emerald-500" /> Min Salary
            </span>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-foreground">
                ${(minSalary / 1000).toFixed(0)}k/yr
              </span>
            </div>
            <input
              type="range"
              min="90000"
              max="200000"
              step="10000"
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
                {minEquity.toFixed(1)}%
              </span>
            </div>
            <input
              type="range"
              min="0.5"
              max="3.0"
              step="0.1"
              value={minEquity}
              onChange={(e) => setMinEquity(Number(e.target.value))}
              className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>
        </div>

        {/* Live Filterable Job Cards */}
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
                className="p-2.5 rounded-xl border border-border/70 bg-white/80 dark:bg-zinc-950/80 flex items-center justify-between text-xs shadow-sm hover:border-emerald-500/20"
              >
                <div>
                  <h4 className="font-bold text-[11px] text-foreground leading-tight">{job.title}</h4>
                  <p className="text-[9px] text-muted-foreground mt-0.5">{job.company}</p>
                </div>
                <div className="text-right">
                  <p className="font-black text-slate-800 dark:text-zinc-200 leading-tight">${(job.salary/1000).toFixed(0)}k</p>
                  <p className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{job.equity}% Equity</p>
                </div>
              </motion.div>
            ))}
            {filteredJobs.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-6 text-center text-[10px] text-muted-foreground font-semibold uppercase tracking-widest border border-dashed border-border/80 rounded-xl"
              >
                No exact matches
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// Live Founder Velocity Updates Log Feed
const LOGS = [
  { title: "Shipped MVP 2.0 to users", name: "Sarah C. (CTO)", type: "product", time: "Just now" },
  { title: "Raised $450k Pre-Seed round", name: "NeuralFlow", type: "funding", time: "2m ago" },
  { title: "Launched VibePay on ProductHunt", name: "Alex R. (Founder)", type: "launch", time: "14m ago" },
  { title: "Completed Figma Design System", name: "Marcus V. (Design)", type: "design", time: "1h ago" },
  { title: "Integrated pgvector searching", name: "CTO", type: "product", time: "3h ago" },
];

export function VelocityFeedWidget() {
  const [feed, setFeed] = useState(LOGS);

  useEffect(() => {
    const interval = setInterval(() => {
      setFeed((prev) => {
        const next = [...prev];
        const last = next.pop();
        if (last) next.unshift(last);
        return next;
      });
    }, 3800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mt-4 rounded-2xl border border-border/60 bg-background/50 p-4 shadow-inner relative overflow-hidden text-left h-[180px]">
      <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background/90 to-transparent pointer-events-none z-10" />
      <div className="space-y-2 relative z-0">
        <AnimatePresence>
          {feed.slice(0, 3).map((log, idx) => (
            <motion.div
              key={log.title}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              transition={{ duration: 0.35 }}
              className={cn(
                "p-2.5 rounded-xl border flex items-center justify-between text-xs shadow-sm bg-white/80 dark:bg-zinc-950/80 transition-all",
                idx === 0 
                  ? "border-emerald-500/20 shadow-[0_4px_12px_-5px_rgba(16,185,129,0.15)] bg-emerald-500/[0.01]" 
                  : "border-border/70"
              )}
            >
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className={cn("relative inline-flex h-2 w-2 rounded-full", idx === 0 ? "bg-emerald-500 animate-ping" : "bg-slate-400")} />
                </span>
                <div>
                  <h4 className="font-bold text-[10px] text-foreground leading-tight">{log.title}</h4>
                  <p className="text-[8px] text-muted-foreground mt-0.5">{log.name}</p>
                </div>
              </div>
              <span className="text-[8px] font-black text-slate-400 dark:text-zinc-500 uppercase shrink-0">{log.time}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Live Co-founder Matching Simulator mini-sandbox
export function SynergySandboxWidget() {
  const [selected, setSelected] = useState<number | null>(null);

  const CARDS = [
    { id: 1, name: "NeuralFlow", details: "CTO / AI Research", synergy: "96% Synergy" },
    { id: 2, name: "VibePay", details: "GTM / Marketing", synergy: "94% Synergy" },
  ];

  return (
    <div className="mt-4 rounded-2xl border border-border/60 bg-background/50 p-4 shadow-inner relative overflow-hidden text-left">
      <div className="space-y-2">
        <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-0.5">
          <Sparkles className="h-3 w-3 text-amber-500" /> Match Sandbox
        </span>
        <div className="grid grid-cols-2 gap-2">
          {CARDS.map((card) => (
            <button
              key={card.id}
              onClick={() => setSelected(selected === card.id ? null : card.id)}
              className={cn(
                "p-3 rounded-xl border text-left transition-all duration-300 relative overflow-hidden group/sand",
                selected === card.id
                  ? "border-amber-500/40 bg-amber-500/10 shadow-[0_8px_20px_-8px_rgba(245,158,11,0.25)]"
                  : "border-border/70 bg-white/80 dark:bg-zinc-950/80 hover:bg-slate-50 dark:hover:bg-zinc-900"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-foreground">{card.name}</span>
                {selected === card.id && (
                  <CheckCircle className="h-3.5 w-3.5 text-amber-500" />
                )}
              </div>
              <p className="text-[8px] text-muted-foreground mt-0.5">{card.details}</p>
              
              {selected === card.id && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-2 text-[9px] font-black text-amber-600 dark:text-amber-400 uppercase flex items-center gap-0.5"
                >
                  <Sparkles className="h-2.5 w-2.5" /> {card.synergy}
                </motion.div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Venture Sourcing Widget
export function VentureScoutWidget() {
  const [analyzing, setAnalyzing] = useState(false);
  const [complete, setComplete] = useState(false);

  const runAnalysis = () => {
    setAnalyzing(true);
    setComplete(false);
    setTimeout(() => {
      setAnalyzing(false);
      setComplete(true);
    }, 2000);
  };

  return (
    <div className="mt-4 rounded-2xl border border-border/60 bg-background/50 p-4 shadow-inner relative overflow-hidden text-left">
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-0.5">
          <Shield className="h-3 w-3 text-blue-500" /> VC Scout Engine
        </span>
        <button
          onClick={runAnalysis}
          disabled={analyzing}
          className="text-[9px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 hover:text-blue-700 bg-blue-500/10 hover:bg-blue-500/15 border border-blue-500/20 px-2 py-0.5 rounded-md transition-colors disabled:opacity-50"
        >
          {analyzing ? "Scouting..." : "Run Pitch Audit"}
        </button>
      </div>

      <div className="mt-3 p-3 rounded-xl border border-border/70 bg-white/80 dark:bg-zinc-950/80 min-h-[64px] flex items-center justify-center relative">
        <AnimatePresence mode="wait">
          {!analyzing && !complete && (
            <motion.p
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[10px] text-muted-foreground font-semibold text-center"
            >
              Click "Run Pitch Audit" to evaluate mock venture readiness.
            </motion.p>
          )}

          {analyzing && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-2"
            >
              <div className="h-1.5 w-24 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-blue-500"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 2.0, ease: "easeInOut" }}
                />
              </div>
              <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest animate-pulse">Running vector models...</span>
            </motion.div>
          )}

          {complete && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-left w-full space-y-1"
            >
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-black text-foreground">Score: 92/100</span>
                <CheckCircle className="h-3 w-3 text-emerald-500" />
              </div>
              <p className="text-[9px] text-muted-foreground font-semibold leading-relaxed">
                Founders demonstrate strong repeat velocity logs and clear comp parameters.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
