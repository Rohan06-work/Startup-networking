import { Suspense } from "react";
import Link from "next/link";
import { getBounties } from "@/lib/actions/bounty.actions";
import { BountiesFilterClient } from "@/components/bounties/BountiesFilterClient";
import { ShieldCheck, Coins, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Bounty Arena — Proof-of-Execution Challenges | StartupSync",
  description: "Fund and complete milestone-based engineering bounties with escrow guarantees. Prove your caliber with real PRs, not hypothetical interviews.",
};

async function BountiesList() {
  const { data: bounties } = await getBounties();
  return <BountiesFilterClient initialBounties={bounties ?? []} />;
}

export default function BountiesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-rise-in">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-8 border-b border-border/70">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 px-3 py-1 text-xs font-black uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" /> PPO &amp; PPI Hiring Tracks
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-blue-300 px-3 py-1 text-xs font-black uppercase tracking-wider">
              <ShieldCheck className="h-3.5 w-3.5" /> Escrow-Backed
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 px-3 py-1 text-xs font-black uppercase tracking-wider">
              <Coins className="h-3.5 w-3.5" /> Milestone Bounties
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight flex flex-wrap items-center gap-3">
            Challenges &amp; Hackathon Arena
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-3 py-1 text-xs font-black text-emerald-700 dark:text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE
            </span>
          </h1>
          <p className="text-base text-slate-600 dark:text-zinc-400 mt-2 font-medium max-w-2xl leading-relaxed">
            Proof-of-execution engineering challenges published directly by active startups on the platform.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/dashboard/bounties/new">
            <Button className="h-12 px-6 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-blue-500/25 flex items-center gap-2">
              <Plus className="h-5 w-5" />
              <span>Post a Bounty</span>
            </Button>
          </Link>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-[280px] rounded-3xl bg-muted/50 border border-border" />
            ))}
          </div>
        }
      >
        <BountiesList />
      </Suspense>
    </div>
  );
}
