"use client";

import { X, Sparkles, Loader2, Check, Copy, Mail } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils/helpers";

interface HiringKanbanOutreachModalProps {
  activeOutreachItem: any | null;
  onClose: () => void;
  outreachTone: "casual" | "technical" | "direct";
  onToneChange: (tone: "casual" | "technical" | "direct") => void;
  includeName: boolean;
  onToggleIncludeName: (val: boolean) => void;
  includeStartup: boolean;
  onToggleIncludeStartup: (val: boolean) => void;
  includeStreak: boolean;
  onToggleIncludeStreak: (val: boolean) => void;
  outreachNotes: string;
  onOutreachNotesChange: (notes: string) => void;
  onRegenerate: () => void;
  loadingDraft: boolean;
  outreachDraft: string;
  onDraftChange: (draft: string) => void;
  copiedDraft: boolean;
  onCopyDraft: () => void;
  onSendAndAdvance: () => void;
}

export function HiringKanbanOutreachModal({
  activeOutreachItem,
  onClose,
  outreachTone,
  onToneChange,
  includeName,
  onToggleIncludeName,
  includeStartup,
  onToggleIncludeStartup,
  includeStreak,
  onToggleIncludeStreak,
  outreachNotes,
  onOutreachNotesChange,
  onRegenerate,
  loadingDraft,
  outreachDraft,
  onDraftChange,
  copiedDraft,
  onCopyDraft,
  onSendAndAdvance,
}: HiringKanbanOutreachModalProps) {
  return (
    <AnimatePresence>
      {activeOutreachItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
          <div className="premium-glass-card rounded-[2rem] border border-white/20 bg-white dark:bg-zinc-950 p-6 md:p-8 max-w-xl w-full shadow-2xl relative">
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" /> AI Recruiting Pitcher
            </span>

            <h3 className="font-display text-xl font-black text-slate-900 dark:text-white mt-4">
              AI Outreach Draft
            </h3>
            <p className="text-xs text-muted-foreground font-semibold mt-1">
              Drafting recruitment query for <strong className="text-foreground">{activeOutreachItem.candidate?.full_name}</strong> regarding the <strong className="text-foreground">{activeOutreachItem.job?.title || "role"}</strong>.
            </p>

            {/* Advanced Controls */}
            <div className="mt-5 space-y-3 p-4 bg-slate-50 dark:bg-card/40 rounded-2xl border border-slate-100 dark:border-border/80">
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Outreach Tone</span>
                <div className="flex gap-2">
                  {(["casual", "technical", "direct"] as const).map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => onToneChange(tone)}
                      className={cn(
                        "flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase border transition-all cursor-pointer",
                        outreachTone === tone
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                          : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-500 hover:border-slate-300"
                      )}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>

              {/* Variables Customizer */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Included Variables</span>
                <div className="flex flex-wrap gap-3">
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeName}
                      onChange={(e) => onToggleIncludeName(e.target.checked)}
                      className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Candidate Name</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeStartup}
                      onChange={(e) => onToggleIncludeStartup(e.target.checked)}
                      className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Venture Name</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeStreak}
                      onChange={(e) => onToggleIncludeStreak(e.target.checked)}
                      className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Build Streak</span>
                  </label>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Custom Highlights / Refinements</span>
                <input
                  type="text"
                  value={outreachNotes}
                  onChange={(e) => onOutreachNotesChange(e.target.value)}
                  placeholder="e.g. 'Mention our seed round' or 'Focus on TS experience'..."
                  className="w-full text-xs h-9 px-3 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus:outline-none"
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={onRegenerate}
                  disabled={loadingDraft}
                  className="h-8 px-4 rounded-lg bg-muted/60 dark:bg-slate-900 dark:bg-white text-foreground dark:text-slate-900 text-[10px] font-black flex items-center gap-1 active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="h-3 w-3" /> Regenerate Pitch
                </button>
              </div>
            </div>

            {/* Draft Box */}
            <div className="mt-4 min-h-[140px] flex items-center justify-center bg-slate-50 dark:bg-card/50 rounded-2xl border p-4">
              {loadingDraft ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
                  <span className="text-xs text-muted-foreground font-bold">Querying AI engine...</span>
                </div>
              ) : (
                <textarea
                  value={outreachDraft}
                  onChange={(e) => onDraftChange(e.target.value)}
                  rows={6}
                  className="w-full bg-transparent text-sm text-slate-700 dark:text-zinc-300 font-medium resize-none border-0 outline-none focus:ring-0 leading-relaxed"
                />
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3 pt-2">
              <button
                onClick={onClose}
                className="rounded-xl border px-5 py-3 text-xs font-bold text-muted-foreground hover:bg-muted transition-all active:scale-95 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={onCopyDraft}
                disabled={loadingDraft}
                className="rounded-xl border px-5 py-3 text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-muted transition-all active:scale-95 flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                {copiedDraft ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                {copiedDraft ? "Copied!" : "Copy Pitch"}
              </button>
              <button
                onClick={onSendAndAdvance}
                disabled={loadingDraft}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 text-xs font-bold shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <Mail className="h-4 w-4" />
                Mark Outreach Sent
              </button>
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
