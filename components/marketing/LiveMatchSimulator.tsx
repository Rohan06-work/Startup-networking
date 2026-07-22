"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  Cpu, 
  Users, 
  Building2, 
  TrendingUp, 
  Zap, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const ROLES = [
  { id: "tech", label: "Full-Stack AI Engineer", icon: Cpu, badge: "98% High Demand" },
  { id: "ceo", label: "Serial Founder / CEO", icon: Users, badge: "VC Backed" },
  { id: "growth", label: "Growth & GTM Lead", icon: TrendingUp, badge: "Scale Expert" },
  { id: "product", label: "Product & UX Lead", icon: Target, badge: "Design Signal" },
];

const GOALS = [
  "Find Co-founder",
  "Hire Early Engineers",
  "Raise Seed Capital",
  "Validate Pitch Idea"
];

const MOCK_MATCHES: Record<string, Array<{ name: string; stage: string; score: number; tags: string[]; roleNeeded: string }>> = {
  tech: [
    { name: "Apex AI Engine", stage: "Pre-seed ($1.8M)", score: 98, tags: ["Next.js", "PyTorch", "LLM Fine-Tuning"], roleNeeded: "Co-founder & CTO" },
    { name: "TracePilot", stage: "Seed ($3.2M)", score: 95, tags: ["TypeScript", "Vector DB", "Rust"], roleNeeded: "Lead Systems Engineer" },
    { name: "VibePay Stealth", stage: "Series A", score: 92, tags: ["Fintech", "Solidity", "Node.js"], roleNeeded: "Principal AI Architect" },
  ],
  ceo: [
    { name: "Synapse Labs", stage: "Stealth", score: 97, tags: ["Enterprise SaaS", "Agentic AI"], roleNeeded: "Co-founder & CEO" },
    { name: "QuantumFlow", stage: "Pre-seed", score: 94, tags: ["B2B SaaS", "DevTools"], roleNeeded: "Founding Commercial Lead" },
    { name: "Aether Health", stage: "Seed ($2.5M)", score: 91, tags: ["BioTech", "AI Clinical"], roleNeeded: "Chief Operating Officer" },
  ],
  growth: [
    { name: "HyperScale AI", stage: "Series A ($8.5M)", score: 99, tags: ["PLG", "Community", "SEO"], roleNeeded: "Head of Growth" },
    { name: "Pulse Analytics", stage: "Seed", score: 93, tags: ["Developer Marketing", "Outbound"], roleNeeded: "Founding Growth Marketer" },
    { name: "OmniGraph", stage: "Pre-seed", score: 90, tags: ["Content Engine", "Virality"], roleNeeded: "Growth Lead" },
  ],
  product: [
    { name: "Nova Workspace", stage: "Seed ($4.0M)", score: 96, tags: ["Figma", "Design Systems", "Prototyping"], roleNeeded: "Founding Designer" },
    { name: "Kinetix", stage: "Pre-seed", score: 94, tags: ["Spatial UI", "WebGL", "Tailwind"], roleNeeded: "Head of Product UX" },
    { name: "AeroStack", stage: "Series A", score: 89, tags: ["B2B UX", "Micro-Interactions"], roleNeeded: "Lead Product Designer" },
  ]
};

export function LiveMatchSimulator() {
  const [selectedRole, setSelectedRole] = useState("tech");
  const [selectedGoal, setSelectedGoal] = useState("Find Co-founder");
  const [isSimulating, setIsSimulating] = useState(false);

  const currentMatches = MOCK_MATCHES[selectedRole] || MOCK_MATCHES.tech;

  const handleRoleChange = (roleId: string) => {
    setIsSimulating(true);
    setSelectedRole(roleId);
    setTimeout(() => setIsSimulating(false), 450);
  };

  return (
    <section aria-label="Live Match Engine Simulator" className="py-24 relative overflow-hidden text-left">
      {/* Background glow & grid */}
      <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 via-indigo-500/5 to-transparent pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-blue-500/10 via-violet-500/10 to-emerald-500/5 blur-[120px] pointer-events-none rounded-full" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 backdrop-blur-md">
            <Zap className="h-3.5 w-3.5 text-amber-500" /> Interactive Intelligence Engine
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-display">
            Test Your <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">Ecosystem Match Signal</span>
          </h2>
          <p className="text-slate-600 dark:text-zinc-400 font-medium text-base sm:text-lg">
            Select your build role and primary objective to simulate real-time AI matchmaking across 2,400+ stealth founders and startups.
          </p>
        </div>

        {/* Simulator Card Shell */}
        <div className="rounded-[2.5rem] border border-white/60 dark:border-white/10 bg-white/70 dark:bg-zinc-950/60 p-6 sm:p-10 backdrop-blur-2xl shadow-2xl space-y-8">
          
          {/* Top Controls */}
          <div className="grid gap-6 md:grid-cols-2">
            
            {/* Step 1: Select Role */}
            <div className="space-y-3">
              <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white text-[10px]">1</span>
                Select Your Primary Build Profile
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ROLES.map((role) => {
                  const Icon = role.icon;
                  const active = selectedRole === role.id;
                  return (
                    <button
                      key={role.id}
                      onClick={() => handleRoleChange(role.id)}
                      className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all duration-300 ${
                        active
                          ? "border-blue-500 bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 shadow-md ring-1 ring-blue-500/30"
                          : "border-slate-200/80 dark:border-zinc-800/80 bg-white/50 dark:bg-zinc-900/50 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-700"
                      }`}
                    >
                      <div className={`p-2 rounded-xl ${active ? "bg-blue-600 text-white" : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400"}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold truncate">{role.label}</p>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-zinc-500">{role.badge}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Select Objective */}
            <div className="space-y-3">
              <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white text-[10px]">2</span>
                Select Primary Ecosystem Objective
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {GOALS.map((goal) => {
                  const active = selectedGoal === goal;
                  return (
                    <button
                      key={goal}
                      onClick={() => setSelectedGoal(goal)}
                      className={`p-3.5 rounded-2xl border text-xs font-bold text-center transition-all duration-300 ${
                        active
                          ? "border-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 shadow-md ring-1 ring-indigo-500/30"
                          : "border-slate-200/80 dark:border-zinc-800/80 bg-white/50 dark:bg-zinc-900/50 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-700"
                      }`}
                    >
                      {goal}
                    </button>
                  );
                })}
              </div>

              {/* Instant Status Banner */}
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  Live Match Pipeline Active
                </div>
                <span className="text-[11px] font-black text-slate-700 dark:text-zinc-300">Avg. Intro Time: &lt; 4 hrs</span>
              </div>
            </div>

          </div>

          {/* Simulated Results Section */}
          <div className="space-y-4 border-t border-slate-200/60 dark:border-zinc-800/60 pt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500" /> Simulated AI Recommendations ({selectedGoal})
              </h3>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">98.4% Match Accuracy</span>
            </div>

            <AnimatePresence mode="wait">
              {isSimulating ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-48 flex flex-col items-center justify-center space-y-3 rounded-2xl bg-slate-100/50 dark:bg-zinc-900/40"
                >
                  <Cpu className="h-8 w-8 text-blue-500 animate-spin" />
                  <p className="text-xs font-bold text-slate-500 dark:text-zinc-400">Evaluating vector embeddings &amp; founder velocity...</p>
                </motion.div>
              ) : (
                <motion.div
                  key={selectedRole}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3 }}
                  className="grid gap-4 sm:grid-cols-3"
                >
                  {currentMatches.map((match, i) => (
                    <div
                      key={match.name}
                      className="group relative rounded-2xl border border-white/60 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-900/80 p-5 shadow-sm hover:shadow-xl hover:border-indigo-500/40 transition-all duration-300 text-left flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {match.name}
                            </h4>
                            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500">{match.stage}</span>
                          </div>
                          <span className="px-2 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-black border border-blue-500/20">
                            {match.score}% Match
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Role Needed</span>
                          <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">{match.roleNeeded}</p>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {match.tags.map((tag) => (
                            <span key={tag} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-[10px] font-semibold text-slate-600 dark:text-zinc-400">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800/50 flex items-center justify-between text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                        <span>Direct Founder Line</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom CTA */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/60 dark:border-zinc-800/60">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-zinc-400">
              <ShieldCheck className="h-4 w-4 text-blue-500" />
              <span>Verified Proof-of-Work &amp; Direct Founder Communications</span>
            </div>
            <Link href="/signup">
              <Button variant="gradient" className="rounded-xl shadow-lg px-6 font-bold">
                Unlock Full Ecosystem Access <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}
