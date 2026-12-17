"use client";

import { X, Sparkles, Loader2 } from "lucide-react";
import { AnimatePresence } from "framer-motion";

interface HiringKanbanInsightsModalProps {
  insightsCandidate: any | null;
  onClose: () => void;
  loadingInsights: boolean;
  insightsAnalysis: string;
}

export function HiringKanbanInsightsModal({
  insightsCandidate,
  onClose,
  loadingInsights,
  insightsAnalysis,
}: HiringKanbanInsightsModalProps) {
  return (
    <AnimatePresence>
      {insightsCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
          <div className="premium-glass-card rounded-[2rem] border border-white/20 bg-white dark:bg-zinc-950 p-6 md:p-8 max-w-xl w-full shadow-2xl relative flex flex-col max-h-[90vh] overflow-hidden">
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 self-start">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" /> AI Candidate Analyzer
            </span>

            <h3 className="font-display text-xl font-black text-slate-900 dark:text-white mt-4">
              Fit Assessment: {insightsCandidate.full_name}
            </h3>

            <div className="mt-5 overflow-y-auto pr-1 flex-1 flex items-center justify-center rounded-2xl border p-5 bg-slate-50 dark:bg-card/50">
              {loadingInsights ? (
                <div className="py-20 flex flex-col items-center gap-2">
                  <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
                  <span className="text-xs text-muted-foreground font-bold">Analyzing profile & skill gaps...</span>
                </div>
              ) : (
                <div className="w-full text-xs text-slate-700 dark:text-zinc-300 font-medium leading-relaxed space-y-4 markdown-rendered">
                  {insightsAnalysis.split("\n\n").map((para, idx) => {
                    if (para.startsWith("###")) {
                      return (
                        <h4 key={idx} className="font-display font-black text-sm text-slate-900 dark:text-white pt-2 border-b pb-1 border-slate-200/50 dark:border-border/50">
                          {para.replace("###", "").trim()}
                        </h4>
                      );
                    }
                    if (para.includes("- **")) {
                      return (
                        <ul key={idx} className="space-y-1.5 list-disc pl-4">
                          {para.split("\n").map((li, lidx) => (
                            <li key={lidx} className="marker:text-indigo-500">
                              {li.replace("- ", "").trim()}
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    if (para.match(/^\d\./) || para.includes("1.")) {
                      return (
                        <ol key={idx} className="space-y-2 list-decimal pl-4">
                          {para.split("\n").map((li, lidx) => (
                            <li key={lidx}>
                              {li.replace(/^\d\.\s*/, "").trim()}
                            </li>
                          ))}
                        </ol>
                      );
                    }
                    return <p key={idx}>{para}</p>;
                  })}
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3 pt-2">
              <button
                onClick={onClose}
                className="rounded-xl bg-card dark:bg-slate-950 dark:bg-white text-foreground dark:text-slate-950 px-6 py-3 text-xs font-bold transition-all active:scale-95 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
