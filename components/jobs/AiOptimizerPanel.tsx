"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, CheckCircle2, Copy, Check, MessageSquare,
  HelpCircle, Eye, ArrowRight, Loader2
} from "lucide-react";

interface AiOptimizerPanelProps {
  onOptimizeCompleted: (data: {
    coverLetter: string;
    linkedinUrl: string;
    portfolioUrl: string;
  }) => void;
  loadingSubmit?: boolean;
}

type TabType = "bullets" | "qa" | "dm";
type StyleType = "metric" | "tech" | "visionary";

const BULLETS_DATA: Record<StyleType, { original: string; rewritten: string }[]> = {
  metric: [
    {
      original: "Maintained the frontend app and fixed bug tickets.",
      rewritten: "Refactored core Next.js frontend pages, introducing glassmorphism UI structures that boosted user engagement by 32%.",
    },
    {
      original: "Wrote backend APIs and worked on database queries.",
      rewritten: "Optimized complex PostgreSQL query execution plans, slashing API response latency by 45% and ensuring seamless horizontal scaling.",
    },
  ],
  tech: [
    {
      original: "Maintained the frontend app and fixed bug tickets.",
      rewritten: "Architected component-driven architecture using React 19 concurrent features, slashing bundle size by 40% and improving lighthouse scores.",
    },
    {
      original: "Wrote backend APIs and worked on database queries.",
      rewritten: "Designed high-performance REST/GraphQL server actions with Zod validations, guaranteeing zero parameter injection profiles.",
    },
  ],
  visionary: [
    {
      original: "Maintained the frontend app and fixed bug tickets.",
      rewritten: "Pioneered premium UI layouts to align user onboarding with startup growth strategies, accelerating initial landing conversion by 25%.",
    },
    {
      original: "Wrote backend APIs and worked on database queries.",
      rewritten: "Built unified data service abstractions, ensuring early system adaptability for rapid business logic pivots.",
    },
  ],
};

const QA_DATA: Record<StyleType, string> = {
  metric: "I am inspired by your transparent jobs-first equity model. Having optimized highly scalable frontend interfaces, I'm uniquely positioned to own the matched search speed, driving engagement and applications by 2x.",
  tech: "Your tech stack (Next.js, Supabase) perfectly matches my systems mastery. I want to deploy strict TypeScript configurations and optimized server actions to deliver a robust, highly modular frontend architecture.",
  visionary: "I thrive in builder-centric startup cultures. Your vision to align candidate success with early startup momentum is a game-changer, and I want to bring rapid prototyping speeds to make that vision a reality.",
};

const DM_DATA: Record<StyleType, string> = {
  metric: "Hey Founder! I just applied to your open role. I tailored my resume bullets directly to your stack (Next.js/Supabase) and optimized database latency. Let's get a call scheduled!",
  tech: "Dear Founder, I've submitted my tailored application. I aligned my profile points directly to your tech stack and query performance requirements. I look forward to talking systems scaling with you.",
  visionary: "Hi! Love what you're building. Applied and tailored my experience specifically around rapid prototyping and startup adaptability. Let's connect when you have 10 minutes free!",
};

export function AiOptimizerPanel({ onOptimizeCompleted, loadingSubmit = false }: AiOptimizerPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>("bullets");
  const [currentStyle, setCurrentStyle] = useState<StyleType>("metric");
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bulletsState, setBulletsState] = useState(BULLETS_DATA.metric);

  useEffect(() => {
    setGenerating(true);
    const timer = setTimeout(() => {
      setBulletsState(BULLETS_DATA[currentStyle]);
      setGenerating(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [currentStyle]);

  function handleCopy() {
    let textToCopy = "";
    if (activeTab === "bullets") {
      textToCopy = bulletsState.map((b) => `• ${b.rewritten}`).join("\n");
    } else if (activeTab === "qa") {
      textToCopy = QA_DATA[currentStyle];
    } else {
      textToCopy = DM_DATA[currentStyle];
    }
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleLaunch() {
    const optimizedCover = `
=== AI OPTIMIZED PROFILE & RESUME BULLETS (${currentStyle.toUpperCase()}) ===
${bulletsState.map((b) => `• ${b.rewritten}`).join("\n")}

=== TAILORED FOUNDER Q&A RESPONSE ===
${QA_DATA[currentStyle]}

=== DIRECT RECRUITER / FOUNDER DM ===
${DM_DATA[currentStyle]}
    `.trim();

    onOptimizeCompleted({
      coverLetter: optimizedCover,
      linkedinUrl: "https://linkedin.com/in/rohan-senior-dev",
      portfolioUrl: "https://rohan-dev.vercel.app",
    });
  }

  return (
    <div className="space-y-6">
      {/* Autopilot parameters bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border border-white/6 bg-white/[0.01]">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-black uppercase tracking-wider text-slate-300">Autopilot Profile Tone</span>
        </div>
        <div className="flex gap-2">
          {(["metric", "tech", "visionary"] as StyleType[]).map((style) => (
            <button
              key={style}
              type="button"
              onClick={() => setCurrentStyle(style)}
              className={`rounded-xl px-3 py-1.5 text-xs font-black uppercase tracking-wider border transition-all ${
                currentStyle === style
                  ? "border-cyan-400/50 bg-cyan-400/10 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.15)]"
                  : "border-white/8 bg-white/5 text-slate-400 hover:text-[#ffffff]"
              }`}
            >
              {style === "metric" ? "Metric-Driven" : style === "tech" ? "Technical Depth" : "Visionary"}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="flex gap-2 border-b border-white/8 pb-px">
        {[
          { id: "bullets", label: "Optimized Bullets", icon: Eye },
          { id: "qa", label: "Founder Q&A", icon: HelpCircle },
          { id: "dm", label: "Founder DM", icon: MessageSquare },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as TabType)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition-all ${
                activeTab === t.id
                  ? "border-cyan-400 text-cyan-300"
                  : "border-transparent text-slate-400 hover:text-[#ffffff]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Interactive content area with loader */}
      <div className="relative min-h-[180px]">
        <AnimatePresence mode="wait">
          {generating ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#080f1e]/80 backdrop-blur-sm z-10 rounded-2xl"
            >
              <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Optimizing tone elements...</span>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Tab 1: Bullets display */}
        {activeTab === "bullets" && (
          <div className="space-y-4">
            {bulletsState.map((bullet, idx) => (
              <div key={idx} className="grid sm:grid-cols-2 gap-4 rounded-2xl border border-white/6 bg-white/[0.01] p-4 relative overflow-hidden">
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Original Resume Point</p>
                  <p className="text-sm text-slate-400 leading-relaxed">{bullet.original}</p>
                </div>
                <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-white/8 pt-3 sm:pt-0 sm:pl-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400">AI Rewritten Bullet</span>
                    <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                  </div>
                  <p className="text-sm text-[#ffffff] font-bold leading-relaxed">{bullet.rewritten}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Founder Q&A */}
        {activeTab === "qa" && (
          <div className="rounded-2xl border border-white/6 bg-white/[0.01] p-5 space-y-4">
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Application prompt question</p>
              <p className="text-sm font-black text-[#ffffff]">Why are you excited to build with the founder of this startup?</p>
            </div>
            <div className="rounded-xl border border-cyan-500/10 bg-cyan-500/5 p-4 relative overflow-hidden">
              <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-cyan-500/5 blur-[50px]" />
              <p className="text-sm text-slate-200 leading-relaxed font-semibold italic">"{QA_DATA[currentStyle]}"</p>
            </div>
          </div>
        )}

        {/* Tab 3: Recruiter DM */}
        {activeTab === "dm" && (
          <div className="rounded-2xl border border-white/6 bg-white/[0.01] p-5 space-y-4">
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Direct Founder Connection DM</p>
              <p className="text-xs text-slate-400">This message is automatically queued to be delivered to the founder's connection stream.</p>
            </div>
            <div className="rounded-xl border border-blue-500/10 bg-blue-500/5 p-4 relative overflow-hidden">
              <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-blue-500/5 blur-[50px]" />
              <p className="text-sm text-slate-200 leading-relaxed font-semibold">"{DM_DATA[currentStyle]}"</p>
            </div>
          </div>
        )}
      </div>

      {/* Action panel footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/8">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/8 px-4 py-2.5 text-xs font-bold text-slate-300 transition-all"
        >
          {copied ? (
            <><Check className="h-4 w-4 text-emerald-400" /> Copied!</>
          ) : (
            <><Copy className="h-4 w-4" /> Copy items to clipboard</>
          )}
        </button>

        <button
          type="button"
          onClick={handleLaunch}
          disabled={loadingSubmit}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 disabled:opacity-50 text-[#ffffff] font-black px-6 py-3 text-xs uppercase tracking-wider transition-all shadow-md shadow-emerald-500/10"
        >
          {loadingSubmit ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Launching Autopilot...</>
          ) : (
            <><CheckCircle2 className="h-4 w-4" /> Approve & Submit with Autopilot <ArrowRight className="h-3.5 w-3.5" /></>
          )}
        </button>
      </div>
    </div>
  );
}
