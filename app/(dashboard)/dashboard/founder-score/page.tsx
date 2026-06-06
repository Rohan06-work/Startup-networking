import { getCurrentUser } from "@/lib/actions/auth.actions";
import { refreshFounderScore } from "@/lib/actions/growth.actions";
import { getFounderScore } from "@/lib/queries/growth.queries";
import { SubmitButton } from "@/components/shared/SubmitButton";
import Link from "next/link";
import {
  Trophy,
  Flame,
  Rocket,
  Users,
  Star,
  GitBranch,
  Zap,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Target,
  Award,
  Activity,
} from "lucide-react";

/* ── Score Tier Config ─────────────────────────────────────────────── */
function getTier(score: number): {
  label: string;
  color: string;
  ring: string;
  glow: string;
  bg: string;
  borderColor: string;
  description: string;
  nextTier: string;
  nextThreshold: number;
} {
  if (score >= 500)
    return {
      label: "Legend",
      color: "text-yellow-300",
      ring: "stroke-yellow-400",
      glow: "shadow-[0_0_60px_rgba(250,204,21,0.35)]",
      bg: "from-yellow-500/20 to-amber-500/10",
      borderColor: "border-yellow-400/30",
      description: "You are among the top 1% of founders on the platform.",
      nextTier: "—",
      nextThreshold: 9999,
    };
  if (score >= 300)
    return {
      label: "Visionary",
      color: "text-purple-300",
      ring: "stroke-purple-400",
      glow: "shadow-[0_0_60px_rgba(192,132,252,0.35)]",
      bg: "from-purple-500/20 to-violet-500/10",
      borderColor: "border-purple-400/30",
      description: "Your execution is setting the standard. Legend is within reach.",
      nextTier: "Legend",
      nextThreshold: 500,
    };
  if (score >= 150)
    return {
      label: "Builder",
      color: "text-cyan-300",
      ring: "stroke-cyan-400",
      glow: "shadow-[0_0_60px_rgba(34,211,238,0.3)]",
      bg: "from-cyan-500/20 to-blue-500/10",
      borderColor: "border-cyan-400/30",
      description: "You are consistently shipping. Maintain the momentum.",
      nextTier: "Visionary",
      nextThreshold: 300,
    };
  if (score >= 50)
    return {
      label: "Hustler",
      color: "text-emerald-300",
      ring: "stroke-emerald-400",
      glow: "shadow-[0_0_50px_rgba(52,211,153,0.3)]",
      bg: "from-emerald-500/20 to-teal-500/10",
      borderColor: "border-emerald-400/30",
      description: "You are gaining traction. Keep building and connecting.",
      nextTier: "Builder",
      nextThreshold: 150,
    };
  return {
    label: "Seed",
    color: "text-slate-400",
    ring: "stroke-slate-500",
    glow: "shadow-[0_0_30px_rgba(148,163,184,0.15)]",
    bg: "from-slate-500/10 to-slate-600/5",
    borderColor: "border-slate-500/20",
    description: "Every legend started here. Make your first moves.",
    nextTier: "Hustler",
    nextThreshold: 50,
  };
}

/* ── Score Ring SVG ────────────────────────────────────────────────── */
function ScoreRing({
  score,
  maxScore = 600,
  ringClass,
}: {
  score: number;
  maxScore?: number;
  ringClass: string;
}) {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.min(score, maxScore);
  const dashOffset = circumference - (clampedScore / maxScore) * circumference;

  return (
    <svg width="200" height="200" className="rotate-[-90deg]">
      {/* Track */}
      <circle
        cx="100"
        cy="100"
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="12"
      />
      {/* Progress */}
      <circle
        cx="100"
        cy="100"
        r={radius}
        fill="none"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        className={`${ringClass} transition-all duration-1000`}
        style={{ filter: "drop-shadow(0 0 8px currentColor)" }}
      />
      {/* Tick marks */}
      {[0, 90, 180, 270].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const x1 = 100 + (radius - 6) * Math.cos(rad);
        const y1 = 100 + (radius - 6) * Math.sin(rad);
        const x2 = 100 + (radius + 6) * Math.cos(rad);
        const y2 = 100 + (radius + 6) * Math.sin(rad);
        return (
          <line
            key={angle}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="2"
          />
        );
      })}
    </svg>
  );
}

/* ── Score Breakdown Item ──────────────────────────────────────────── */
function BreakdownCard({
  icon: Icon,
  label,
  value,
  points,
  multiplier,
  themeColor,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  points: number;
  multiplier: number;
  themeColor: "blue" | "violet" | "amber" | "emerald" | "orange";
}) {
  const colorMap = {
    blue: {
      text: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-500/[0.03] dark:bg-blue-950/20",
      border: "border-blue-500/10 dark:border-blue-900/30",
      fill: "bg-blue-600 dark:bg-blue-400",
    },
    violet: {
      text: "text-violet-600 dark:text-violet-400",
      bg: "bg-violet-500/[0.03] dark:bg-violet-950/20",
      border: "border-violet-500/10 dark:border-violet-900/30",
      fill: "bg-violet-600 dark:bg-violet-400",
    },
    amber: {
      text: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/[0.03] dark:bg-amber-950/20",
      border: "border-amber-500/10 dark:border-amber-900/30",
      fill: "bg-amber-600 dark:bg-amber-400",
    },
    emerald: {
      text: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/[0.03] dark:bg-emerald-950/20",
      border: "border-emerald-500/10 dark:border-emerald-900/30",
      fill: "bg-emerald-600 dark:bg-emerald-400",
    },
    orange: {
      text: "text-orange-600 dark:text-orange-400",
      bg: "bg-orange-500/[0.03] dark:bg-orange-950/20",
      border: "border-orange-500/10 dark:border-orange-900/30",
      fill: "bg-orange-600 dark:bg-orange-400",
    },
  }[themeColor];

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border ${colorMap.border} ${colorMap.bg} p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm`}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card border border-border ${colorMap.text}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="text-right">
          <p className={`text-2xl font-black ${colorMap.text}`}>{value}</p>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">count</p>
        </div>
      </div>
      <div className="mt-3 text-left">
        <p className="text-sm font-bold text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          ×{multiplier} pts each → <span className={`font-black ${colorMap.text}`}>{points} pts</span>
        </p>
      </div>
      {/* Subtle progress bar */}
      <div className="mt-3 h-1.5 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
        <div
          className={`h-full rounded-full ${colorMap.fill}`}
          style={{ width: `${Math.min(100, (value / Math.max(value, 10)) * 100)}%`, opacity: 0.8 }}
        />
      </div>
    </div>
  );
}

/* ── Quick Action Link ─────────────────────────────────────────────── */
function QuickAction({
  href,
  icon: Icon,
  label,
  sub,
  pts,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  sub: string;
  pts: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-card hover:bg-muted/50 px-5 py-4 transition-all duration-200 shadow-sm hover:shadow-md"
    >
      <div className="flex items-center gap-4 text-left">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 dark:border-blue-900/30 text-blue-600 dark:text-blue-400">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{label}</p>
          <p className="text-xs text-muted-foreground">{sub}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[11px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
          +{pts}
        </span>
        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
      </div>
    </Link>
  );
}

/* ── Main Page ─────────────────────────────────────────────────────── */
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

  const tier = getTier(currentScore);
  const progressToNext =
    tier.nextThreshold < 9999
      ? Math.min(100, Math.round((currentScore / tier.nextThreshold) * 100))
      : 100;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-8">

      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-left">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/8 px-3.5 py-1.5 text-xs font-black uppercase tracking-widest text-yellow-600 dark:text-yellow-400">
            <Trophy className="h-3.5 w-3.5" />
            Founder Credibility Score
          </div>
          <h1 className="text-3xl font-black text-foreground leading-tight">Your Builder Reputation</h1>
          <p className="mt-1.5 text-sm text-muted-foreground max-w-md">
            A live signal from launches, hires, endorsements, collaboration, and execution streaks.
          </p>
        </div>

        <form
          action={async () => {
            "use server";
            await refreshFounderScore();
          }}
        >
          <SubmitButton
            label="Refresh Score"
            pendingLabel="Refreshing..."
            className="flex items-center gap-2 rounded-2xl border border-border bg-card hover:bg-muted px-5 py-2.5 text-sm font-bold text-foreground transition-all shadow-sm"
          />
        </form>
      </div>

      {/* ── Hero Score Card (Styled as a dark dashboard) ──────────────── */}
      <div
        className={`relative overflow-hidden rounded-[2rem] border ${tier.borderColor} bg-slate-950 p-8 dark ${tier.glow}`}
      >
        {/* Ambient glows */}
        <div className={`pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-gradient-to-br ${tier.bg} blur-[80px] opacity-60`} />
        <div className="pointer-events-none absolute bottom-0 right-0 h-48 w-48 rounded-full bg-blue-600/8 blur-[60px]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.04] [background:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center gap-10">

          {/* Score Ring */}
          <div className="relative flex-shrink-0">
            <ScoreRing score={currentScore} ringClass={tier.ring} />
            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className={`text-5xl font-black ${tier.color} tabular-nums leading-none`}>
                {currentScore}
              </p>
              <p className="mt-1 text-xs font-black uppercase tracking-[0.2em] text-slate-400">pts</p>
              <div className={`mt-3 flex items-center gap-1.5 rounded-full border ${tier.borderColor} bg-black/40 px-3 py-1`}>
                <Award className={`h-3.5 w-3.5 ${tier.color}`} />
                <span className={`text-xs font-black ${tier.color}`}>{tier.label}</span>
              </div>
            </div>
          </div>

          {/* Right Content */}
          <div className="flex-1 w-full space-y-6 text-left">
            <div>
              <h2 className={`text-2xl font-black ${tier.color}`}>{tier.label} Founder</h2>
              <p className="mt-1 text-sm text-slate-300">{tier.description}</p>
            </div>

            {/* Progress to next tier */}
            {tier.nextThreshold < 9999 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-400">Progress to {tier.nextTier}</span>
                  <span className={`font-black ${tier.color}`}>
                    {currentScore} / {tier.nextThreshold} pts ({progressToNext}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden border border-white/5">
                  <div
                    className={`h-full rounded-full ${tier.ring.replace("stroke-", "bg-")} transition-all duration-700`}
                    style={{ width: `${progressToNext}%`, filter: "drop-shadow(0 0 4px currentColor)" }}
                  />
                </div>
              </div>
            )}

            {/* Quick stats strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Build Streak", value: `${streakDays}d`, icon: Flame, color: "text-orange-400" },
                { label: "Launches", value: launchesCount, icon: Rocket, color: "text-blue-400" },
                { label: "Hires", value: hiresCount, icon: Users, color: "text-violet-400" },
                { label: "Endorsements", value: endorsementsCount, icon: Star, color: "text-yellow-400" },
              ].map(({ label, value, icon: Icon, color }) => (
                <div
                  key={label}
                  className="rounded-xl border border-white/6 bg-white/[0.03] p-3 text-center"
                >
                  <Icon className={`h-4 w-4 ${color} mx-auto mb-1`} />
                  <p className={`text-xl font-black ${color}`}>{value}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Score Breakdown Grid ─────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-4 text-left">
          <Activity className="h-4 w-4 text-primary" />
          <h2 className="text-base font-black text-foreground uppercase tracking-wider">Score Breakdown</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
          <div className="relative overflow-hidden rounded-2xl border border-dashed border-border bg-muted/20 p-5 flex flex-col items-center justify-center text-center gap-2 opacity-80">
            <GitBranch className="h-6 w-6 text-muted-foreground" />
            <p className="text-sm font-bold text-foreground">Open Source Points</p>
            <p className="text-xs text-muted-foreground">Coming Soon</p>
          </div>
        </div>
      </div>

      {/* ── Tier Ladder ─────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-4 text-left">
          <Trophy className="h-4 w-4 text-yellow-500" />
          <h2 className="text-base font-black text-foreground uppercase tracking-wider">Tier Ladder</h2>
        </div>
        <div className="rounded-2xl border border-border bg-card divide-y divide-border overflow-hidden shadow-sm">
          {[
            { label: "Seed", threshold: 0, color: "text-slate-500 dark:text-slate-400", bg: "bg-slate-400" },
            { label: "Hustler", threshold: 50, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-400" },
            { label: "Builder", threshold: 150, color: "text-cyan-600 dark:text-cyan-400", bg: "bg-cyan-400" },
            { label: "Visionary", threshold: 300, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-400" },
            { label: "Legend", threshold: 500, color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-400" },
          ].map(({ label, threshold, color, bg }) => {
            const isCurrentTier = tier.label === label;
            const isUnlocked = currentScore >= threshold;
            return (
              <div
                key={label}
                className={`flex items-center justify-between px-5 py-3.5 transition-colors ${
                  isCurrentTier ? "bg-muted/40" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`h-2.5 w-2.5 rounded-full ${isUnlocked ? bg : "bg-muted"}`} />
                  <span className={`text-sm font-bold ${isCurrentTier ? color : isUnlocked ? "text-foreground" : "text-muted-foreground"}`}>
                    {label}
                  </span>
                  {isCurrentTier && (
                    <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-black text-primary uppercase tracking-wider">
                      Current
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {isUnlocked && !isCurrentTier && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  )}
                  <span className={`text-xs font-black ${isUnlocked ? "text-foreground" : "text-muted-foreground"}`}>
                    {threshold === 0 ? "Starting tier" : `${threshold}+ pts`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Quick Actions ────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-4 text-left">
          <Zap className="h-4 w-4 text-primary" />
          <h2 className="text-base font-black text-foreground uppercase tracking-wider">Boost Your Score</h2>
        </div>
        <div className="space-y-2">
          <QuickAction
            href="/dashboard/build-log"
            icon={TrendingUp}
            label="Post a Build Update"
            sub="Document your progress & execution"
            pts="1.5 / day"
          />
          <QuickAction
            href="/dashboard/challenges"
            icon={Target}
            label="Join an Active Challenge"
            sub="Complete challenges for bonus points"
            pts="10–50"
          />
          <QuickAction
            href="/dashboard/matches"
            icon={Users}
            label="Accept a Co-founder Match"
            sub="Collaborate with matched founders"
            pts="18"
          />
          <QuickAction
            href="/dashboard/launches"
            icon={Rocket}
            label="Launch Your Next Product"
            sub="Ship it and gain credibility"
            pts="20"
          />
          <QuickAction
            href="/dashboard/founders"
            icon={Star}
            label="Endorse a Fellow Founder"
            sub="Give & receive endorsements"
            pts="10"
          />
        </div>
      </div>

    </div>
  );
}
