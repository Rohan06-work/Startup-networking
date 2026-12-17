"use client";

import { useState, useEffect } from "react";
import { Sparkles, CheckCircle2, Copy, Check, MessageSquare, Loader2, ArrowRight } from "lucide-react";

interface AiOptimizerPanelProps {
  onOptimizeCompleted: (data: {
    coverLetter: string;
    linkedinUrl: string;
    portfolioUrl: string;
  }) => void;
  loadingSubmit?: boolean;
  rawBullets?: { original: string; rewritten: string }[];
  rawOutreach?: string;
}

type TabType = "bullets" | "outreach";

export function AiOptimizerPanel({ onOptimizeCompleted, loadingSubmit = false, rawBullets = [], rawOutreach = "" }: AiOptimizerPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>("bullets");
  const [copied, setCopied] = useState(false);
  
  // Use state so they are editable
  const [bulletsState, setBulletsState] = useState(rawBullets);
  const [outreachState, setOutreachState] = useState(rawOutreach);

  useEffect(() => {
    setBulletsState(rawBullets);
    setOutreachState(rawOutreach);
  }, [rawBullets, rawOutreach]);

  function handleCopy() {
    let textToCopy = "";
    if (activeTab === "bullets") {
      textToCopy = bulletsState.map((b) => `• ${b.rewritten}`).join("\n");
    } else {
      textToCopy = outreachState;
    }
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleLaunch() {
    const optimizedCover = `
=== AI OPTIMIZED PROFILE & RESUME BULLETS ===
${bulletsState.map((b) => `• ${b.rewritten}`).join("\n")}

=== DIRECT FOUNDER OUTREACH MESSAGE ===
${outreachState}
`;

    onOptimizeCompleted({
      coverLetter: optimizedCover.trim(),
      linkedinUrl: "",
      portfolioUrl: "https://startupsync.io/resume/auto-attached",
    });
  }

  return (
    <div className="space-y-6 text-left">
      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-slate-200 dark:border-zinc-850 pb-4">
        {[
          { id: "bullets", label: "Rewritten Experience", icon: Sparkles },
          { id: "outreach", label: "Outreach Pitch", icon: MessageSquare },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              activeTab === tab.id
                ? "bg-slate-500/10 text-slate-900 dark:text-white shadow-inner border border-slate-200 dark:border-zinc-800"
                : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-foreground"
            }`}
          >
            <tab.icon className={`h-4 w-4 ${activeTab === tab.id ? "text-indigo-500" : "opacity-60"}`} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Interactive content area with loader */}
      <div className="relative min-h-[180px]">
        {/* Tab 1: Bullets display */}
        {activeTab === "bullets" && (
          <div className="space-y-4">
            {bulletsState.map((bullet, idx) => (
              <div key={idx} className="grid sm:grid-cols-2 gap-4 rounded-2xl border border-slate-200 dark:border-zinc-850 bg-slate-500/[0.01] dark:bg-card/80 p-4 relative overflow-hidden">
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500">Original Resume Point</p>
                  <p className="text-sm text-slate-600 dark:text-zinc-450 leading-relaxed font-semibold">{bullet.original}</p>
                </div>
                <div className="space-y-2 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-zinc-800 pt-3 sm:pt-0 sm:pl-4 flex flex-col">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">AI Rewritten Bullet</span>
                    <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                  </div>
                  <textarea
                    value={bullet.rewritten}
                    onChange={(e) => {
                      const newBullets = [...bulletsState];
                      newBullets[idx].rewritten = e.target.value;
                      setBulletsState(newBullets);
                    }}
                    className="flex-1 w-full bg-transparent text-sm text-slate-900 dark:text-white font-bold leading-relaxed resize-none focus:outline-none border-b border-transparent focus:border-indigo-500/50 transition-colors"
                    rows={4}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Outreach */}
        {activeTab === "outreach" && (
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-850 bg-slate-500/[0.01] dark:bg-card/80 p-5 space-y-4">
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500">Founder Outreach Message</p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-semibold">This pitch will be delivered to the founder alongside your application.</p>
            </div>
            <div className="rounded-xl border border-indigo-500/10 bg-indigo-500/5 p-4 relative overflow-hidden flex flex-col min-h-[140px]">
              <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-indigo-500/5 blur-[50px]" />
              <textarea
                value={outreachState}
                onChange={(e) => setOutreachState(e.target.value)}
                className="flex-1 w-full bg-transparent text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-semibold resize-none focus:outline-none z-10"
              />
            </div>
          </div>
        )}
      </div>

      {/* Action panel footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/40 dark:bg-card/40 hover:bg-slate-100 dark:hover:bg-zinc-800 px-4 py-2.5 text-xs font-bold text-slate-600 dark:text-zinc-400 transition-all"
        >
          {copied ? (
            <><Check className="h-4 w-4 text-emerald-500" /> Copied!</>
          ) : (
            <><Copy className="h-4 w-4" /> Copy</>
          )}
        </button>

        <button
          type="button"
          onClick={handleLaunch}
          disabled={loadingSubmit}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-black px-6 py-3 text-xs uppercase tracking-wider transition-all shadow-md shadow-emerald-500/10"
        >
          {loadingSubmit ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Submitting...</>
          ) : (
            <><CheckCircle2 className="h-4 w-4" /> Submit Autopilot <ArrowRight className="h-3.5 w-3.5" /></>
          )}
        </button>
      </div>
    </div>
  );
}
