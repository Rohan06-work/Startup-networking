import { Users, Sparkles, Clock } from "lucide-react";

interface ConnectionsStatsPanelProps {
  stats: {
    total: number;
    avgScore: number;
    pendingCount: number;
    percentFounders: number;
    percentInvestors: number;
    percentCandidates: number;
  };
}

export function ConnectionsStatsPanel({ stats }: ConnectionsStatsPanelProps) {
  return (
    <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
      {/* Metric 1: Total Connections */}
      <div className="rounded-2xl border border-slate-200/50 dark:border-border/80 bg-white/40 dark:bg-card/40 p-5 backdrop-blur-md relative overflow-hidden flex flex-col justify-between group shadow-sm">
        <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/[0.02] blur-xl rounded-full" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">My Connections</span>
          <Users className="h-4 w-4 text-blue-500" />
        </div>
        <div className="mt-3">
          <span className="text-3xl font-black text-slate-800 dark:text-zinc-550">{stats.total}</span>
          <span className="ml-1.5 text-[9px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded-md border border-emerald-500/10">Active</span>
        </div>
      </div>

      {/* Metric 2: Average Match Score */}
      <div className="rounded-2xl border border-slate-200/50 dark:border-border/80 bg-white/40 dark:bg-card/40 p-5 backdrop-blur-md relative overflow-hidden flex flex-col justify-between group shadow-sm">
        <div className="absolute top-0 right-0 w-20 h-20 bg-violet-500/[0.02] blur-xl rounded-full" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Average compatibility</span>
          <Sparkles className="h-4 w-4 text-violet-500 animate-pulse" />
        </div>
        <div className="mt-3">
          <span className="text-3xl font-black text-slate-800 dark:text-zinc-550">{stats.avgScore}%</span>
          <span className="ml-1.5 text-[9px] font-bold text-violet-650 dark:text-violet-400 bg-violet-500/10 px-1.5 py-0.5 rounded-md border border-violet-500/10">Mean Fit</span>
        </div>
      </div>

      {/* Metric 3: Pending Invitations */}
      <div className="rounded-2xl border border-slate-200/50 dark:border-border/80 bg-white/40 dark:bg-card/40 p-5 backdrop-blur-md relative overflow-hidden flex flex-col justify-between group shadow-sm">
        <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/[0.02] blur-xl rounded-full" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Action required</span>
          <Clock className="h-4 w-4 text-amber-500" />
        </div>
        <div className="mt-3">
          <span className="text-3xl font-black text-slate-800 dark:text-zinc-550">{stats.pendingCount}</span>
          <span className="ml-1.5 text-[9px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-md border border-amber-500/10">Pending Requests</span>
        </div>
      </div>

      {/* Metric 4: Ecosystem Diversity Breakdown */}
      <div className="rounded-2xl border border-slate-200/50 dark:border-border/80 bg-white/40 dark:bg-card/40 p-5 backdrop-blur-md relative overflow-hidden flex flex-col justify-between group shadow-sm">
        <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1">Ecosystem Diversity</span>
        
        <div className="space-y-1.5">
          <div className="flex h-2.5 w-full rounded-full overflow-hidden bg-slate-100 dark:bg-zinc-850 border border-slate-200/50 dark:border-border/80">
            <div style={{ width: `${stats.percentFounders}%` }} className="h-full bg-blue-500 transition-all" title={`Founders: ${stats.percentFounders}%`} />
            <div style={{ width: `${stats.percentInvestors}%` }} className="h-full bg-violet-500 transition-all" title={`Investors: ${stats.percentInvestors}%`} />
            <div style={{ width: `${stats.percentCandidates}%` }} className="h-full bg-emerald-500 transition-all" title={`Candidates: ${stats.percentCandidates}%`} />
          </div>
          
          <div className="flex justify-between text-[8px] font-black text-slate-500 dark:text-zinc-400 uppercase">
            <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-blue-500" /> {stats.percentFounders}% Found</span>
            <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-violet-500" /> {stats.percentInvestors}% Inv</span>
            <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> {stats.percentCandidates}% Cand</span>
          </div>
        </div>
      </div>
    </div>
  );
}
