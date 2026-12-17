import Link from "next/link";
import { getChallenges } from "@/lib/queries/growth.queries";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Trophy, Target, Award, Calendar, Users, ChevronLeft, ChevronRight, Activity, Zap, Sparkles } from "lucide-react";
import { ChallengesHubClient } from "@/components/challenges/ChallengesHubClient";

export const metadata = {
  title: "Opportunities & Sprints | StartupSync",
};

export default async function ChallengesPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  const page = Math.max(1, Number(params?.page || "1") || 1);
  const challenges = await getChallenges(page, 20);
  const hasNextPage = challenges.length === 20;
  const prevPage = page > 1 ? page - 1 : null;
  const nextPage = hasNextPage ? page + 1 : null;

  // Calculate statistics from live records only
  const activeChallengesCount = challenges.length;
  const categoriesCount = new Set(challenges.map((c: any) => c.category).filter(Boolean)).size;
  const totalRewardPoints = challenges.reduce((acc: number, c: any) => acc + (Number(c.reward_points) || 0), 0);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 animate-rise-in relative">
      
      {/* Ambient background orbs */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-amber-500/5 blur-[140px] mix-blend-screen" />
        <div className="absolute top-[40%] right-[-5%] w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[140px] mix-blend-screen" />
      </div>

      {/* ── Breadcrumbs ─────────────────────────── */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-muted-foreground mb-4 text-left">
        <Link href="/dashboard" className="hover:text-foreground transition-colors">
          Dashboard
        </Link>
        <span className="text-muted-foreground/40">/</span>
        <span className="text-foreground font-bold">Opportunities &amp; Competitions</span>
      </nav>

      {/* ── Page Header ── */}
      <header className="relative mb-8 overflow-hidden rounded-3xl p-6 sm:p-8 border border-border bg-card shadow-sm group flex flex-col gap-6 md:flex-row md:items-end md:justify-between text-left">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-amber-500/10 via-orange-500/5 to-transparent blur-3xl pointer-events-none -z-10" />
        
        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3.5 py-1 text-xs font-black uppercase tracking-widest text-amber-400 shadow-2xs backdrop-blur-md">
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              Ecosystem Sprints &amp; Bounties
            </span>
          </div>
          
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-foreground">
            Competitions &amp; <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400">Builder Sprints</span>
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base font-medium max-w-2xl leading-relaxed">
            Compete in builder sprints, submit working code, and build verified proof-of-work across the ecosystem.
          </p>
        </div>

        <div className="relative z-10 shrink-0 flex flex-col gap-2">
          <div className="rounded-2xl border border-amber-500/25 bg-background p-4 text-left shadow-inner">
            <p className="text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
              <Zap className="h-3 w-3 text-amber-400" /> Live Sprint Points
            </p>
            <p className="font-display text-2xl font-black text-foreground mt-0.5">
              {totalRewardPoints.toLocaleString()} XP
            </p>
            <p className="text-[10px] font-bold text-muted-foreground mt-0.5">
              Across {activeChallengesCount} published sprints
            </p>
          </div>
        </div>
      </header>

      {/* ── KPI Grid ────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
        <StatCard
          label="Active Sprints"
          value={activeChallengesCount}
          icon="target"
        />
        <StatCard
          label="Sprint Categories"
          value={categoriesCount}
          icon="activity"
        />
        <StatCard
          label="Reputation Boost Pool"
          value={totalRewardPoints}
          icon="zap"
        />
      </div>

      {/* ── Interactive Hub Client ──────────────── */}
      <ChallengesHubClient
        dbChallenges={challenges}
        page={page}
        hasNextPage={hasNextPage}
        prevPage={prevPage}
        nextPage={nextPage}
      />

      {/* ── Pagination ───────────────────────────── */}
      {challenges.length > 0 && (
        <div className="mt-8 flex items-center justify-between border-t border-white/[0.08] pt-5">
          {prevPage ? (
            <Link href={`/dashboard/challenges?page=${prevPage}`}>
              <Button variant="outline" className="h-9 rounded-xl border-border bg-card px-4 text-xs font-bold flex items-center gap-1 text-muted-foreground hover:text-foreground">
                <ChevronLeft className="h-3.5 w-3.5" /> Previous
              </Button>
            </Link>
          ) : (
            <div />
          )}
          <span className="text-xs font-bold text-muted-foreground">Page {page}</span>
          {nextPage ? (
            <Link href={`/dashboard/challenges?page=${nextPage}`}>
              <Button variant="outline" className="h-9 rounded-xl border-border bg-card px-4 text-xs font-bold flex items-center gap-1 text-muted-foreground hover:text-foreground">
                Next <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          ) : (
            <div />
          )}
        </div>
      )}
    </div>
  );
}
