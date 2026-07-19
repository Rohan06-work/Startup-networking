"use client";

import { GitFork, CreditCard, Activity, Figma } from "lucide-react";

interface PostPoECardsProps {
  poeType: string | null;
  poeParams: string[];
}

export function PostPoECards({ poeType, poeParams }: PostPoECardsProps) {
  if (!poeType) return null;

  const linearProgress = Math.round((parseInt(poeParams[0] || '0') / Math.max(parseInt(poeParams[1] || '1'), 1)) * 100);

  return (
    <>
      {poeType === "github" && (
        <div className="mt-4 border border-violet-500/10 dark:border-violet-500/15 bg-gradient-to-b from-violet-50/20 to-violet-50/[0.02] dark:from-violet-950/10 dark:to-violet-950/[0.02] p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-violet-500/10 pb-3 mb-3.5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
                <GitFork className="h-3.5 w-3.5" />
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-violet-700 dark:text-violet-400 font-black">GitHub Commit Telemetry</span>
            </div>
            <span className="text-[10px] font-black text-violet-600 dark:text-violet-400 uppercase tracking-widest bg-violet-500/10 px-2 py-0.5 rounded-md border border-violet-500/10">Active Sync</span>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex flex-col items-center">
              <div className="h-3 w-3 rounded-full bg-violet-500 ring-4 ring-violet-500/25" />
              <div className="w-0.5 h-16 bg-dashed border-l border-violet-500/30 my-1" />
              <div className="h-3 w-3 rounded-full bg-violet-400/50" />
            </div>
            <div className="space-y-3.5 flex-1 text-left">
              <div>
                <h4 className="text-xs font-black text-slate-800 dark:text-zinc-200">Main Branch Telemetry</h4>
                <p className="text-[10px] text-muted-foreground font-semibold mt-0.5">Synced commits: <span className="text-violet-600 dark:text-violet-400 font-extrabold">+{poeParams[0] || 0}</span> (Total in repo: {poeParams[1] || 0})</p>
              </div>
              <div className="bg-white/40 dark:bg-zinc-900/40 border border-violet-500/10 p-3 rounded-xl space-y-1.5">
                <div className="flex items-center gap-2 text-[10.5px] font-bold text-slate-700 dark:text-zinc-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>shipped: optimized DB indexes and query pipeline (+$20 Reputation)</span>
                </div>
                <div className="flex items-center gap-2 text-[10.5px] font-bold text-slate-700 dark:text-zinc-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>shipped: upgraded AI VC Syndicate meeting panel UI</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {poeType === "stripe" && (
        <div className="mt-4 border border-emerald-500/10 dark:border-emerald-500/15 bg-gradient-to-b from-emerald-50/20 to-emerald-50/[0.02] dark:from-emerald-950/10 dark:to-emerald-950/[0.02] p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-emerald-500/10 pb-3 mb-3.5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <CreditCard className="h-3.5 w-3.5" />
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400 font-black">Stripe Revenue Milestone</span>
            </div>
            <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/10">Verified Pay</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/40 dark:bg-zinc-900/40 p-3 rounded-xl text-center border border-emerald-500/10">
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Milestone</p>
              <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-1">+{poeParams[0] || 0} USD</p>
            </div>
            <div className="bg-white/40 dark:bg-zinc-900/40 p-3 rounded-xl text-center border border-emerald-500/10">
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Growth Rate</p>
              <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-1">+{poeParams[1] || 0}%</p>
            </div>
            <div className="bg-white/40 dark:bg-zinc-900/40 p-3 rounded-xl text-center border border-emerald-500/10">
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Total LTV</p>
              <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-1">${poeParams[2] || 0} USD</p>
            </div>
          </div>
          <div className="mt-3.5 h-10 w-full flex items-end gap-1 px-2 border-b border-border/40 pb-1">
            <div className="w-full h-[20%] bg-emerald-500/20 dark:bg-emerald-500/10 rounded-t-sm" />
            <div className="w-full h-[35%] bg-emerald-500/25 dark:bg-emerald-500/15 rounded-t-sm" />
            <div className="w-full h-[40%] bg-emerald-500/30 dark:bg-emerald-500/20 rounded-t-sm" />
            <div className="w-full h-[65%] bg-emerald-500/50 dark:bg-emerald-500/30 rounded-t-sm" />
            <div className="w-full h-[90%] bg-emerald-500 rounded-t-sm animate-pulse" />
          </div>
        </div>
      )}

      {poeType === "linear" && (
        <div className="mt-4 border border-sky-500/10 dark:border-sky-500/15 bg-gradient-to-b from-sky-50/20 to-sky-50/[0.02] dark:from-sky-950/10 dark:to-sky-950/[0.02] p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-sky-500/10 pb-3 mb-3.5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                <Activity className="h-3.5 w-3.5 text-sky-500" />
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-sky-700 dark:text-sky-400 font-black">Linear Sprint Telemetry</span>
            </div>
            <span className="text-[10px] font-black text-sky-600 dark:text-sky-400 uppercase tracking-widest bg-sky-500/10 px-2 py-0.5 rounded-md border border-sky-500/10">Synced</span>
          </div>
          <div className="space-y-3 text-left">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-800 dark:text-zinc-200">
              <span>Completed Sprint Backlog</span>
              <span className="text-sky-600 dark:text-sky-400 font-black">+{poeParams[0] || 0} Issues (Total: {poeParams[1] || 0})</span>
            </div>
            <div className="h-2 w-full bg-sky-500/10 dark:bg-sky-500/20 rounded-full overflow-hidden">
              <div className="h-full bg-sky-500 rounded-full" style={{ width: linearProgress + '%' }} />
            </div>
            <div className="flex gap-2">
              <span className="rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 px-2 py-0.5 text-[9px] font-black uppercase border border-sky-500/10">Cycle 12 Done</span>
              <span className="rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 text-[9px] font-black uppercase border border-emerald-500/10">100% Velocity</span>
            </div>
          </div>
        </div>
      )}

      {poeType === "figma" && (
        <div className="mt-4 border border-orange-500/10 dark:border-orange-500/15 bg-gradient-to-b from-orange-50/20 to-orange-50/[0.02] dark:from-orange-950/10 dark:to-orange-950/[0.02] p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-orange-500/10 pb-3 mb-3.5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20">
                <Figma className="h-3.5 w-3.5" />
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-orange-700 dark:text-orange-400 font-black">Figma Design Telemetry</span>
            </div>
            <span className="text-[10px] font-black text-orange-600 dark:text-orange-400 uppercase tracking-widest bg-orange-500/10 px-2 py-0.5 rounded-md border border-orange-500/10">Design Sync</span>
          </div>
          <div className="space-y-3.5 text-left">
            <div>
              <h4 className="text-xs font-black text-slate-800 dark:text-zinc-200">Design Layout Canvas</h4>
              <p className="text-[10px] text-muted-foreground font-semibold mt-0.5">Synced design layouts: <span className="text-orange-600 dark:text-orange-400 font-extrabold">{poeParams[0] || 0} Screens</span></p>
            </div>
            <div className="h-28 w-full border border-dashed border-orange-500/20 bg-white/30 dark:bg-zinc-900/30 rounded-xl flex items-center justify-center relative group">
              <div className="text-center p-4">
                <Figma className="h-6 w-6 text-orange-500 mx-auto mb-1 animate-pulse" />
                <p className="text-[10px] font-black text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Canvas Frame Layout Verified</p>
                <p className="text-[8.5px] font-bold text-muted-foreground uppercase mt-0.5">Interactive vector layers updated</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
