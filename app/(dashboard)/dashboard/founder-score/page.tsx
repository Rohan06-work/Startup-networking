import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { refreshFounderScore } from "@/lib/actions/growth.actions";
import { getFounderScore } from "@/lib/queries/growth.queries";
import { SubmitButton } from "@/components/shared/SubmitButton";
import { cn } from "@/lib/utils/helpers";
import {
  Trophy,
  Flame,
  Rocket,
  Users,
  Star,
  GitBranch,
  Zap,
  TrendingUp,
  Target,
  Award,
  Activity,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { getTier, ScoreRing, BreakdownCard, QuickAction } from "../../../../components/founder-score/ScoreWidgets";

export const metadata = {
  title: "Founder Reputation Score",
};

export default async function FounderScorePage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const score = await getFounderScore(user.id);

  const currentScore = score?.score ?? 0;
  const streakDays = score?.build_streak_days ?? 0;
  const launchesCount = score?.launches_count ?? 0;
  const hiresCount = score?.successful_hires_count ?? 0;
  const endorsementsCount = score?.endorsements_count ?? 0;
  const collaborationsCount = score?.collaborations_count ?? 0;

  const githubCommitsCount = score?.github_commits_count ?? 0;
  const linearTicketsCompleted = score?.linear_tickets_completed ?? 0;
  const stripeRevenueUsd = Number(score?.stripe_revenue_usd ?? 0);
  const revenueGrowthRate = Number(score?.revenue_growth_rate ?? 0);

  const velocity = Math.round((streakDays * 2.5 + githubCommitsCount * 0.2 + linearTicketsCompleted * 0.5) * 100) / 100;
  const retention = Math.round((collaborationsCount * 12 + hiresCount * 30 + endorsementsCount * 15) * 100) / 100;
  const capitalEfficiency = Math.round((revenueGrowthRate * 100 + stripeRevenueUsd * 0.005) * 100) / 100;

  const tier = getTier(currentScore);
  const progressToNext =
    tier.nextThreshold < 9999
      ? Math.min(100, Math.round((currentScore / tier.nextThreshold) * 100))
      : 100;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-8 animate-rise-in">

      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-left">
        <div>
          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-yellow-400/20 bg-yellow-450/10 px-3.5 py-1.5 text-[10px] font-black uppercase tracking-widest text-yellow-600 dark:text-yellow-400">
            <Trophy className="h-3.5 w-3.5" />
            Founder Credibility Score
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white leading-tight font-display">Your Builder Reputation</h1>
          <p className="mt-1.5 text-sm font-semibold text-muted-foreground max-w-md">
            A live credibility signal derived from shipping launches, successful hires, endorsements, and build streaks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/dashboard/leaderboards">
            <button type="button" className="h-10 px-4 rounded-xl border border-amber-500/20 bg-amber-50/50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 text-xs font-bold flex items-center gap-1.5 hover:border-amber-400 transition-all shadow-sm">
              <Trophy className="h-4 w-4 text-amber-500" />
              <span>Leaderboard</span>
            </button>
          </Link>
          <form
            action={async () => {
              "use server";
              await refreshFounderScore();
            }}
          >
            <SubmitButton
              label="Refresh Score"
              pendingLabel="Refreshing..."
              className="flex items-center gap-2 rounded-2xl border border-border/80 bg-white/50 dark:bg-card/50 hover:bg-white/80 dark:hover:bg-zinc-900/80 px-5 py-2.5 text-xs font-black uppercase tracking-widest text-foreground transition-all shadow-sm active:scale-95"
            />
          </form>
        </div>
      </div>

      {/* ── Hero Score Card (Styled as a dark dashboard) ──────────────── */}
      <div
        className={cn(
          "relative overflow-hidden rounded-[2.5rem] border bg-card dark:bg-slate-950 p-8",
          tier.borderColor,
          tier.glow
        )}
      >
        {/* Ambient glows */}
        <div className={cn("pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-gradient-to-br blur-[90px] opacity-50", tier.bg)} />
        <div className="pointer-events-none absolute bottom-0 right-0 h-48 w-48 rounded-full bg-blue-600/8 blur-[70px]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.03] [background:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center gap-10">

          {/* Score Ring */}
          <div className="relative flex-shrink-0">
            <ScoreRing score={currentScore} ringClass={tier.ring} />
            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className={cn("text-5xl font-black tabular-nums leading-none", tier.color)}>
                {currentScore}
              </p>
              <p className="mt-1 text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground">pts</p>
              <div className={cn("mt-4 flex items-center gap-1.5 rounded-full border bg-black/45 px-3 py-1", tier.borderColor)}>
                <Award className={cn("h-3.5 w-3.5", tier.color)} />
                <span className={cn("text-xs font-black uppercase tracking-widest", tier.color)}>{tier.label}</span>
              </div>
            </div>
          </div>

          {/* Right Content */}
          <div className="flex-1 w-full space-y-6 text-left">
            <div>
              <h2 className={cn("text-2.5xl font-black font-display tracking-tight", tier.color)}>{tier.label} Founder</h2>
              <p className="mt-1.5 text-sm font-semibold text-muted-foreground">{tier.description}</p>
            </div>

            {/* Progress to next tier */}
            {tier.nextThreshold < 9999 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-450">Progress to {tier.nextTier}</span>
                  <span className={cn("font-black", tier.color)}>
                    {currentScore} / {tier.nextThreshold} pts ({progressToNext}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden border border-white/5">
                  <div
                    className={cn("h-full rounded-full transition-all duration-1000", tier.ring.replace("stroke-", "bg-"))}
                    style={{ width: `${progressToNext}%`, filter: "drop-shadow(0 0 4px currentColor)" }}
                  />
                </div>
              </div>
            )}

            {/* Quick stats strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Build Streak", value: `${streakDays}d`, icon: Flame, color: "text-orange-400" },
                { label: "Launches", value: launchesCount, icon: Rocket, color: "text-blue-600 dark:text-blue-400" },
                { label: "Hires", value: hiresCount, icon: Users, color: "text-violet-600 dark:text-violet-400" },
                { label: "Endorsements", value: endorsementsCount, icon: Star, color: "text-yellow-400" },
              ].map(({ label, value, icon: Icon, color }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-center"
                >
                  <Icon className={cn("h-4.5 w-4.5 mx-auto mb-1", color)} />
                  <p className={cn("text-xl font-black", color)}>{value}</p>
                  <p className="text-[9px] font-bold text-slate-450 uppercase tracking-widest mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Subscore Telemetry Gauges ──────────────────────────────── */}
      <section className="grid gap-5 sm:grid-cols-3">
        {/* Velocity */}
        <div className="rounded-3xl border border-violet-500/15 bg-violet-500/[0.02] dark:bg-violet-950/10 p-6 flex flex-col justify-between text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 opacity-[0.05]">
            <Flame className="h-16 w-16 text-violet-500" />
          </div>
          <div>
            <p className="text-[10px] font-black text-violet-600 dark:text-violet-400 uppercase tracking-widest">Velocity Subscore</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1.5">{velocity}</h3>
            <p className="text-xs text-muted-foreground font-semibold mt-1">Weight: 40% (Contribution: {Math.round(velocity * 0.4 * 10) / 10} pts)</p>
          </div>
          <div className="border-t border-violet-500/10 mt-4 pt-3.5 space-y-1.5 text-[11px] font-semibold text-slate-700 dark:text-zinc-350">
            <div className="flex justify-between">
              <span>Build Streak Days:</span>
              <span className="font-extrabold text-slate-900 dark:text-white">{streakDays}d</span>
            </div>
            <div className="flex justify-between">
              <span>GitHub Commits:</span>
              <span className="font-extrabold text-slate-900 dark:text-white">{githubCommitsCount}</span>
            </div>
            <div className="flex justify-between">
              <span>Linear Tickets:</span>
              <span className="font-extrabold text-slate-900 dark:text-white">{linearTicketsCompleted}</span>
            </div>
          </div>
        </div>

        {/* Retention */}
        <div className="rounded-3xl border border-emerald-500/15 bg-emerald-500/[0.02] dark:bg-emerald-950/10 p-6 flex flex-col justify-between text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 opacity-[0.05]">
            <Users className="h-16 w-16 text-emerald-500" />
          </div>
          <div>
            <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Retention Subscore</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1.5">{retention}</h3>
            <p className="text-xs text-muted-foreground font-semibold mt-1">Weight: 30% (Contribution: {Math.round(retention * 0.3 * 10) / 10} pts)</p>
          </div>
          <div className="border-t border-emerald-500/10 mt-4 pt-3.5 space-y-1.5 text-[11px] font-semibold text-slate-700 dark:text-zinc-350">
            <div className="flex justify-between">
              <span>Ecosystem Hires:</span>
              <span className="font-extrabold text-slate-900 dark:text-white">{hiresCount}</span>
            </div>
            <div className="flex justify-between">
              <span>Collaborations:</span>
              <span className="font-extrabold text-slate-900 dark:text-white">{collaborationsCount}</span>
            </div>
            <div className="flex justify-between">
              <span>Endorsements:</span>
              <span className="font-extrabold text-slate-900 dark:text-white">{endorsementsCount}</span>
            </div>
          </div>
        </div>

        {/* Capital Efficiency */}
        <div className="rounded-3xl border border-sky-500/15 bg-sky-500/[0.02] dark:bg-sky-950/10 p-6 flex flex-col justify-between text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 opacity-[0.05]">
            <TrendingUp className="h-16 w-16 text-sky-500" />
          </div>
          <div>
            <p className="text-[10px] font-black text-sky-600 dark:text-sky-400 uppercase tracking-widest">Capital Efficiency</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1.5">{capitalEfficiency}</h3>
            <p className="text-xs text-muted-foreground font-semibold mt-1">Weight: 30% (Contribution: {Math.round(capitalEfficiency * 0.3 * 10) / 10} pts)</p>
          </div>
          <div className="border-t border-sky-500/10 mt-4 pt-3.5 space-y-1.5 text-[11px] font-semibold text-slate-700 dark:text-zinc-350">
            <div className="flex justify-between">
              <span>Stripe Revenue:</span>
              <span className="font-extrabold text-slate-900 dark:text-white">${stripeRevenueUsd} USD</span>
            </div>
            <div className="flex justify-between">
              <span>Revenue Growth:</span>
              <span className="font-extrabold text-slate-900 dark:text-white">{revenueGrowthRate}%</span>
            </div>
            <div className="flex justify-between">
              <span>Startup Launches:</span>
              <span className="font-extrabold text-slate-900 dark:text-white">{launchesCount}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Score Breakdown Grid ─────────────────────────────────────── */}
      <section>
        <div className="flex items-center gap-2 mb-5 text-left">
          <Activity className="h-4.5 w-4.5 text-blue-500" />
          <h2 className="text-sm font-black text-slate-800 dark:text-zinc-200 uppercase tracking-widest font-display">Score Breakdown</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <BreakdownCard
            icon={Rocket}
            label="Startup Launches"
            value={launchesCount}
            points={launchesCount * 20}
            multiplier={20}
            themeColor="blue"
          />
          <BreakdownCard
            icon={Users}
            label="Successful Hires"
            value={hiresCount}
            points={hiresCount * 25}
            multiplier={25}
            themeColor="violet"
          />
          <BreakdownCard
            icon={Star}
            label="Founder Endorsements"
            value={endorsementsCount}
            points={endorsementsCount * 10}
            multiplier={10}
            themeColor="amber"
          />
          <BreakdownCard
            icon={GitBranch}
            label="Collaborations"
            value={collaborationsCount}
            points={collaborationsCount * 18}
            multiplier={18}
            themeColor="emerald"
          />
          <BreakdownCard
            icon={Flame}
            label="Build Streak Days"
            value={streakDays}
            points={Math.round(streakDays * 1.5)}
            multiplier={1.5}
            themeColor="orange"
          />
          {/* Open Source placeholder */}
          <div className="relative overflow-hidden rounded-3xl border border-dashed border-border bg-white/20 dark:bg-card/80 p-5 flex flex-col items-center justify-center text-center gap-2 opacity-70">
            <GitBranch className="h-6 w-6 text-muted-foreground/60" />
            <p className="text-sm font-black text-slate-700 dark:text-zinc-300">Open Source Sync</p>
            <p className="text-xs text-muted-foreground font-semibold">Integrations Queue</p>
          </div>
        </div>
      </section>

      {/* ── Tier Ladder Stepper ──────────────────────────────────────── */}
      <section>
        <div className="flex items-center gap-2 mb-5 text-left">
          <Trophy className="h-4.5 w-4.5 text-yellow-500" />
          <h2 className="text-sm font-black text-slate-800 dark:text-zinc-200 uppercase tracking-widest font-display">Tier Ladder</h2>
        </div>
        
        <div className="relative pl-6 space-y-4.5 before:absolute before:left-[11px] before:top-2.5 before:bottom-2.5 before:w-0.5 before:bg-border/60">
          {[
            { label: "Seed", threshold: 0, color: "text-slate-500 dark:text-slate-400", bg: "bg-slate-400 dark:bg-slate-500", description: "Default starting tier for new builders" },
            { label: "Hustler", threshold: 50, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500 dark:bg-emerald-400", description: "Traction begins. Connect and log streaks." },
            { label: "Builder", threshold: 150, color: "text-cyan-600 dark:text-cyan-400", bg: "bg-cyan-500 dark:bg-cyan-400", description: "Consistently shipping and launching products." },
            { label: "Visionary", threshold: 300, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-600 dark:bg-purple-400", description: "Top-tier execution and collaborative excellence." },
            { label: "Legend", threshold: 500, color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-500 dark:bg-yellow-400", description: "Ecosystem authority with massive verified traction." },
          ].map(({ label, threshold, color, bg, description }) => {
            const isCurrentTier = tier.label === label;
            const isUnlocked = currentScore >= threshold;
            return (
              <div
                key={label}
                className={cn(
                  "relative flex items-center justify-between p-4.5 rounded-2xl border transition-all duration-300",
                  isCurrentTier
                    ? "border-blue-500/20 bg-blue-500/[0.03] dark:bg-blue-500/[0.04] shadow-[0_8px_20px_-8px_rgba(59,130,246,0.12)] scale-[1.005]"
                    : "border-border/60 bg-white/40 dark:bg-card/80"
                )}
              >
                {/* Stepper Bullet Dot */}
                <div className={cn(
                  "absolute -left-[20px] h-3 w-3 rounded-full border-2 border-background z-10 transition-colors duration-500",
                  isUnlocked ? bg : "bg-zinc-200 dark:bg-zinc-800"
                )} />
                
                <div className="flex flex-col gap-0.5 text-left pr-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("text-sm font-black", isCurrentTier ? color : isUnlocked ? "text-foreground" : "text-muted-foreground")}>
                      {label}
                    </span>
                    {isCurrentTier && (
                      <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-[8.5px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                        Active
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-muted-foreground leading-normal">{description}</span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {isUnlocked && !isCurrentTier && (
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                  )}
                  <span className={cn(
                    "text-xs font-mono font-bold whitespace-nowrap",
                    isUnlocked ? "text-foreground" : "text-muted-foreground"
                  )}>
                    {threshold === 0 ? "Entry" : `${threshold}+ pts`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Quick Actions ────────────────────────────────────────────── */}
      <section>
        <div className="flex items-center gap-2 mb-5 text-left">
          <Zap className="h-4.5 w-4.5 text-blue-500" />
          <h2 className="text-sm font-black text-slate-800 dark:text-zinc-200 uppercase tracking-widest font-display">Boost Your Score</h2>
        </div>
        <div className="grid gap-3.5">
          <QuickAction
            href="/dashboard/bounties"
            icon={Trophy}
            label="Solve an Engineering Bounty"
            sub="Merge a verified PR to earn escrow rewards and +250 XP"
            pts="+250 XP"
          />
          <QuickAction
            href="/dashboard/partnerships"
            icon={Users}
            label="Form a Cross-Startup Partnership"
            sub="Connect API or co-marketing alliances with verified ventures"
            pts="+150 XP"
          />
          <QuickAction
            href="/dashboard/build-log"
            icon={TrendingUp}
            label="Post a Build Update"
            sub="Document your daily execution and maintain a streak"
            pts="1.5 / day"
          />
          <QuickAction
            href="/dashboard/challenges"
            icon={Target}
            label="Join an Active Challenge"
            sub="Complete milestones for community bonus points"
            pts="10–50"
          />
          <QuickAction
            href="/dashboard/matches"
            icon={Users}
            label="Accept a Co-founder Match"
            sub="Establish mutual connections with complementary builders"
            pts="18"
          />
          <QuickAction
            href="/dashboard/launches"
            icon={Rocket}
            label="Launch Your Next Product"
            sub="Ship dynamic MVP/v1 details and gain platform visibility"
            pts="20"
          />
          <QuickAction
            href="/dashboard/founders"
            icon={Star}
            label="Endorse a Fellow Founder"
            sub="Verify credibility tags for mutual network boosts"
            pts="10"
          />
        </div>
      </section>

    </div>
  );
}
