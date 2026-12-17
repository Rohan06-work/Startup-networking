import { getLeaderboards } from "@/lib/queries/growth.queries";
import { LeaderboardsClient } from "@/components/dashboard/LeaderboardsClient";
import { Trophy, Info, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Opt-In Ecosystem Standings",
  description: "Rolling 30-day opt-in builder contributions and launch momentum.",
};

export default async function LeaderboardsPage() {
  const boards = await getLeaderboards();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 animate-rise-in text-left">
      
      {/* Page Header */}
      <header className="mb-10 rounded-[2.5rem] p-8 sm:p-10 premium-glass-card shadow-xl border border-white/20 dark:border-white/10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-blue-500/5 dark:bg-blue-500/10 blur-[80px] rounded-full pointer-events-none group-hover:scale-110 transition-transform duration-1000" />
        <div className="relative z-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/15 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-blue-750 dark:text-blue-300 shadow-sm backdrop-blur-md">
            <Trophy className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Ecosystem Recognition
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
            StartupSync Leaderboards
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm font-semibold max-w-3xl leading-relaxed flex items-start gap-2">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-blue-500" />
            Opt-in, rolling 30-day recognition for constructive builders. Paid campaigns, marketing spend, or raw posting volume never affect your ecosystem rank. Focus on real shipping.
          </p>
        </div>
      </header>

      {/* Interactive stand-alone client board */}
      <LeaderboardsClient boards={boards} />

    </div>
  );
}

