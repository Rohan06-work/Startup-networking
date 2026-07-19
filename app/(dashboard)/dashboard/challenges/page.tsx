import Link from "next/link";
import { joinChallenge } from "@/lib/actions/growth.actions";
import { getChallenges } from "@/lib/queries/growth.queries";
import { SubmitButton } from "@/components/shared/SubmitButton";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Target, Award, Calendar, Users, ChevronLeft, ChevronRight, Activity, Zap } from "lucide-react";

export const metadata = {
  title: "Weekly Challenges | StartupSync",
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

  // Calculate statistics
  const activeChallengesCount = challenges.length;
  const categoriesCount = new Set(challenges.map((c: any) => c.category)).size;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 animate-rise-in relative">
      
      {/* Ambient background orbs */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/10 dark:bg-blue-500/10 blur-[120px] mix-blend-screen animate-pulse [animation-duration:20s]" />
        <div className="absolute top-[40%] right-[-5%] w-[500px] h-[500px] rounded-full bg-violet-500/10 dark:bg-violet-500/10 blur-[130px] mix-blend-screen animate-pulse [animation-duration:25s]" />
      </div>

      {/* ── Page Header ─────────────────────────── */}
      <header className="relative mb-10 overflow-hidden rounded-[2.5rem] p-8 sm:p-10 premium-glass-card shadow-2xl shadow-blue-500/5 group flex flex-col gap-8 md:flex-row md:items-end md:justify-between border border-white/20 dark:border-white/10 text-left">
        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/10 dark:from-white/10 dark:to-white/5 pointer-events-none" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none group-hover:scale-110 transition-transform duration-1000" />
        
        <div className="relative z-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-400/30 bg-yellow-400/15 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-yellow-750 dark:text-yellow-400 shadow-sm backdrop-blur-md">
            <Trophy className="h-4 w-4 text-yellow-500 animate-pulse" />
            Ecosystem Stepper • Weekly Sprints
          </span>
          
          <h1 className="font-display text-5xl font-black tracking-tight text-slate-900 dark:text-white drop-shadow-sm">
            Weekly <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500">Challenges</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-base font-medium max-w-2xl leading-relaxed">
            Participate in recurring builder sprints, launches, and team-up challenges. Level up your reputation score and build in public.
          </p>
        </div>
      </header>

      {/* ── KPI Grid ────────────────────────────── */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-10">
        <StatCard
          label="Active Challenges"
          value={activeChallengesCount}
          icon="target"
        />
        <StatCard
          label="Distinct Categories"
          value={categoriesCount}
          icon="activity"
        />
        <StatCard
          label="Community Pool Rewards"
          value={challenges.reduce((acc: number, c: any) => acc + (c.reward_points || 50), 0)}
          icon="zap"
        />
      </div>

      {/* ── Challenges Grid ───────────────────────── */}
      <div className="space-y-6 text-left">
        <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="h-5 w-5 text-yellow-500" />
          Active Sprints
        </h2>

        <div className="grid gap-6 md:grid-cols-2">
          {challenges.map((challenge: any) => (
            <Card key={challenge.id} variant="glass" className="p-6 flex flex-col justify-between hover:border-yellow-500/25 transition-all">
              <CardContent className="p-0 space-y-4">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] uppercase font-black tracking-widest text-yellow-500 bg-yellow-500/10 px-2.5 py-1 rounded-md">
                    {challenge.category || "General"}
                  </span>
                  <span className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Closes: {new Date(challenge.ends_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                    {challenge.title}
                  </h3>
                  <p className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                    <Zap className="h-3.5 w-3.5 text-yellow-400" /> Reward: {challenge.reward || "50 Reputation Points"}
                  </p>
                </div>

                <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400 leading-relaxed bg-slate-50 dark:bg-zinc-950/40 border border-border/40 rounded-xl p-3.5 min-h-[70px]">
                  {challenge.description || "Compete in this week's community event to earn reputation boosts."}
                </p>

                <div className="flex justify-between items-center pt-2">
                  <div className="flex items-center gap-1 text-[11px] font-extrabold text-slate-500">
                    <Users className="h-4 w-4 text-indigo-400" />
                    <span>{(challenge.entries?.[0]?.count || 0) + 12} active participants</span>
                  </div>
                  <form action={async () => { "use server"; await joinChallenge(challenge.id); }}>
                    <SubmitButton
                      label="Join Sprint"
                      pendingLabel="Joining..."
                      className="rounded-xl bg-yellow-500 hover:bg-yellow-600 text-black font-black text-[10px] uppercase tracking-wider px-5 py-2.5 shadow-md shadow-yellow-500/10"
                    />
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {challenges.length === 0 && (
          <div className="rounded-[2rem] border border-dashed border-border bg-card/10 p-12 text-center flex flex-col items-center justify-center space-y-3">
            <Trophy className="h-10 w-10 text-muted-foreground/50" />
            <h3 className="text-sm font-black text-slate-800 dark:text-zinc-200">No active challenges</h3>
            <p className="text-xs text-muted-foreground max-w-sm">
              All developer sprints have been finalized. Check back soon for the next weekly reputation event!
            </p>
          </div>
        )}
      </div>

      {/* ── Pagination ───────────────────────────── */}
      {challenges.length > 0 && (
        <div className="mt-10 flex items-center justify-between border-t border-border/60 pt-6">
          {prevPage ? (
            <Link href={`/dashboard/challenges?page=${prevPage}`}>
              <Button variant="outline" className="h-10 rounded-xl px-4 text-xs font-black uppercase tracking-wider flex items-center gap-1">
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
            </Link>
          ) : (
            <div />
          )}
          <span className="text-xs font-black text-muted-foreground uppercase">Page {page}</span>
          {nextPage ? (
            <Link href={`/dashboard/challenges?page=${nextPage}`}>
              <Button variant="outline" className="h-10 rounded-xl px-4 text-xs font-black uppercase tracking-wider flex items-center gap-1">
                Next <ChevronRight className="h-4 w-4" />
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
