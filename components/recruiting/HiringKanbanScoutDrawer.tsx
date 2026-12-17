"use client";

import { Sparkles, X, Search, Loader2, Trophy, Check } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Avatar } from "@/components/shared/Avatar";
import { cn } from "@/lib/utils/helpers";

interface HiringKanbanScoutDrawerProps {
  isScoutOpen: boolean;
  onClose: () => void;
  scoutQuery: string;
  onScoutQueryChange: (query: string) => void;
  onScoutSearch: (e: React.FormEvent) => void;
  loadingScout: boolean;
  scoutResults: any[];
  pipeline: any[];
  onShortlist: (candidateId: string) => void;
}

export function HiringKanbanScoutDrawer({
  isScoutOpen,
  onClose,
  scoutQuery,
  onScoutQueryChange,
  onScoutSearch,
  loadingScout,
  scoutResults,
  pipeline,
  onShortlist,
}: HiringKanbanScoutDrawerProps) {
  return (
    <AnimatePresence>
      {isScoutOpen && (
        <motion.div
          initial={{ opacity: 0, x: 100, width: 0 }}
          animate={{ opacity: 1, x: 0, width: 420 }}
          exit={{ opacity: 0, x: 100, width: 0 }}
          transition={{ type: "spring", damping: 20 }}
          className="w-[420px] border border-white/30 dark:border-border/60 bg-white/80 dark:bg-background/80 backdrop-blur-xl rounded-3xl p-6 shadow-2xl shrink-0 flex flex-col gap-5 sticky top-6 max-h-[750px] overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-3.5 w-3.5" /> Scout Talent Engine
            </span>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          <div>
            <h3 className="font-display font-black text-slate-900 dark:text-white text-lg">AI Talent Finder</h3>
            <p className="text-[11px] font-bold text-muted-foreground dark:text-zinc-500 uppercase mt-0.5 leading-relaxed">
              Search the community stack using NLP matching criteria.
            </p>
          </div>

          {/* Sourcing Search Form */}
          <form onSubmit={onScoutSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={scoutQuery}
                onChange={(e) => onScoutQueryChange(e.target.value)}
                placeholder="Search: 'react developer with active streak'..."
                className="w-full text-xs h-10.5 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-card/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={loadingScout}
              className="px-4.5 bg-muted/60 dark:bg-slate-900 dark:bg-white text-foreground dark:text-slate-900 font-bold rounded-xl text-xs flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              {loadingScout ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Scout"}
            </button>
          </form>

          {/* Scout Results */}
          <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4 max-h-[480px]">
            {loadingScout ? (
              <div className="py-20 flex flex-col items-center gap-2">
                <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
                <span className="text-xs text-muted-foreground font-bold">Scouting builder logs...</span>
              </div>
            ) : scoutResults.length === 0 ? (
              <div className="py-20 text-center text-xs font-semibold text-muted-foreground">
                No matching candidates found. Try a different query.
              </div>
            ) : (
              scoutResults.map((cand) => {
                const isAlreadyPipeline = pipeline.some((p) => p.candidate_id === cand.id);
                return (
                  <div key={cand.id} className="p-4 border rounded-2xl bg-white/40 dark:bg-card/30 flex flex-col gap-3 group">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar src={cand.avatar_url} name={cand.full_name} size="sm" />
                        <div>
                          <h4 className="text-xs font-black text-slate-900 dark:text-white">{cand.full_name}</h4>
                          <p className="text-[10px] font-bold text-muted-foreground dark:text-zinc-500 uppercase mt-0.5">{cand.powScore?.label || "Developer"}</p>
                        </div>
                      </div>
                      <div className="px-2 py-1 bg-indigo-500/10 border border-indigo-500/25 text-indigo-600 dark:text-indigo-400 text-[10px] font-black rounded-lg">
                        {cand.matchScore}% Match
                      </div>
                    </div>

                    {cand.bio && (
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed font-semibold line-clamp-2">
                        {cand.bio}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1">
                      {cand.tags.slice(0, 4).map((t: string) => (
                        <span key={t} className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400">
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t pt-3 border-slate-200/50 dark:border-border/50 mt-1">
                      <div className="flex items-center gap-1.5">
                        <Trophy className="h-3.5 w-3.5 text-amber-500" />
                        <span className="text-[10px] font-black text-slate-600 dark:text-zinc-400">{cand.buildStreak || 0}d Streak</span>
                      </div>

                      <button
                        onClick={() => onShortlist(cand.id)}
                        disabled={isAlreadyPipeline || cand.shortlisted || cand.shortlisting}
                        className={cn(
                          "h-8 px-4 rounded-lg text-[10px] font-black transition-all flex items-center gap-1 active:scale-95 cursor-pointer",
                          isAlreadyPipeline || cand.shortlisted
                            ? "bg-slate-100 dark:bg-zinc-800 text-muted-foreground cursor-default"
                            : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/10"
                        )}
                      >
                        {cand.shortlisting ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : isAlreadyPipeline || cand.shortlisted ? (
                          <><Check className="h-3 w-3" /> Shortlisted</>
                        ) : (
                          "Shortlist"
                        )}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
