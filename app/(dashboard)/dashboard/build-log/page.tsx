import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getBuildLogs, getNetworkBuildLogs, getNetworkExecutionStats } from "@/lib/queries/growth.queries";
import { BuildLogForm } from "./build-log-form";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/Avatar";
import {
  Zap, GitCommit, BarChart3, DollarSign, Users,
  ChevronLeft, ChevronRight, Activity, Flame,
  Layers, ArrowRight, Clock, Building2, User
} from "lucide-react";

export const metadata = {
  title: "Proof of Execution Feed | StartupSync",
};

const STAGE_COLORS: Record<string, string> = {
  idea: "border-yellow-500/20 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  mvp: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  users: "border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  revenue: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  scale: "border-pink-500/20 bg-pink-500/10 text-pink-600 dark:text-pink-400",
  fundraising: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  hiring: "border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
};

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export default async function BuildLogPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string; tab?: string }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  const page = Math.max(1, Number(params?.page || "1") || 1);
  const tab = params?.tab || "network";

  const user = await getCurrentUser();
  if (!user) return null;

  const [networkLogs, myLogs, stats] = await Promise.all([
    tab === "network" ? getNetworkBuildLogs(page, 20) : Promise.resolve([]),
    tab === "mine" ? getBuildLogs(user.id, page, 20) : Promise.resolve([]),
    getNetworkExecutionStats(),
  ]);

  const logs = tab === "network" ? networkLogs : myLogs;
  const hasNextPage = logs.length === 20;
  const prevPage = page > 1 ? page - 1 : null;
  const nextPage = hasNextPage ? page + 1 : null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 animate-rise-in relative">

      {/* Ambient background orbs */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-emerald-500/8 dark:bg-emerald-500/8 blur-[120px] mix-blend-screen animate-pulse [animation-duration:20s]" />
        <div className="absolute top-[50%] right-[-5%] w-[500px] h-[500px] rounded-full bg-blue-500/8 dark:bg-blue-500/8 blur-[130px] mix-blend-screen animate-pulse [animation-duration:25s]" />
      </div>

      {/* ── Hero Header ─────────────────────────── */}
      <header className="relative mb-10 overflow-hidden rounded-[2.5rem] p-8 sm:p-10 premium-glass-card shadow-2xl shadow-emerald-500/5 group flex flex-col gap-8 md:flex-row md:items-end md:justify-between border border-white/20 dark:border-white/10 text-left">
        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/10 dark:from-white/10 dark:to-white/5 pointer-events-none" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none group-hover:scale-110 transition-transform duration-1000" />

        <div className="relative z-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-300 shadow-sm backdrop-blur-md">
            <Zap className="h-4 w-4 text-emerald-500 animate-pulse" />
            Verified Signals • Build in Public
          </span>

          <h1 className="font-display text-5xl font-black tracking-tight text-slate-900 dark:text-white drop-shadow-sm">
            Proof of <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-blue-600 dark:from-emerald-400 dark:to-blue-400">Execution</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-base font-medium max-w-2xl leading-relaxed">
            The network-wide execution feed. Every milestone, commit, and revenue signal — verified and timestamped. No self-promotion, just raw building velocity.
          </p>
        </div>
      </header>

      {/* ── Network Execution Stats ────────────── */}
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-4 mb-10">
        <StatCard
          label="Active Builders"
          value={stats.totalFounders}
          icon="users"
        />
        <StatCard
          label="Commits Tracked"
          value={stats.totalCommits}
          icon="gitCommit"
        />
        <StatCard
          label="Tickets Shipped"
          value={stats.totalTickets}
          icon="activity"
        />
        <StatCard
          label="Revenue Verified"
          value={stats.totalRevenue}
          icon="dollarSign"
          format="currency"
        />
      </div>

      {/* ── Tab Switcher ──────────────────────── */}
      <div className="flex items-center gap-3 mb-8 border-b border-border/60 pb-4">
        <Link href="/dashboard/build-log?tab=network">
          <Button
            variant={tab === "network" ? "default" : "outline"}
            className={`rounded-xl text-xs font-black uppercase tracking-wider h-10 px-5 ${tab === "network" ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20" : ""}`}
          >
            <Activity className="h-4 w-4 mr-1.5" /> Network Feed
          </Button>
        </Link>
        <Link href="/dashboard/build-log?tab=mine">
          <Button
            variant={tab === "mine" ? "default" : "outline"}
            className={`rounded-xl text-xs font-black uppercase tracking-wider h-10 px-5 ${tab === "mine" ? "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20" : ""}`}
          >
            <User className="h-4 w-4 mr-1.5" /> My Milestones
          </Button>
        </Link>
      </div>

      {/* ── My Milestones: Show Form ─────────── */}
      {tab === "mine" && (
        <div className="mb-10">
          <BuildLogForm />
        </div>
      )}

      {/* ── Execution Timeline ──────────────────── */}
      <div className="space-y-6 text-left">
        <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Flame className="h-5 w-5 text-orange-500" />
          {tab === "network" ? "Live Execution Stream" : "Your Build Timeline"}
        </h2>

        <div className="relative">
          {/* Timeline connector line */}
          {logs.length > 0 && (
            <div className="absolute left-[23px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-emerald-500/30 via-blue-500/20 to-transparent hidden md:block" />
          )}

          <div className="space-y-5">
            {logs.map((log: any) => {
              const stageCls = STAGE_COLORS[log.stage] || STAGE_COLORS.mvp;
              const author = log.author || { full_name: "You", username: user.username, avatar_url: user.avatar_url };

              return (
                <div key={log.id} className="flex gap-4 md:gap-5 group">
                  {/* Timeline dot */}
                  <div className="hidden md:flex flex-col items-center pt-5 shrink-0">
                    <div className="h-3 w-3 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 shadow-sm group-hover:scale-125 transition-transform z-10" />
                  </div>

                  {/* Card */}
                  <Card variant="glass" className="flex-1 p-5 hover:border-emerald-500/20 transition-all group-hover:-translate-y-0.5">
                    <CardContent className="p-0 space-y-3">
                      {/* Author row */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Avatar src={author.avatar_url} name={author.full_name || author.username} size="sm" />
                          <div>
                            <p className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
                              {author.full_name || `@${author.username}`}
                            </p>
                            {author.role && (
                              <p className="text-[10px] font-bold text-muted-foreground">{author.role}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] uppercase font-black tracking-wider px-2 py-0.5 rounded-md border ${stageCls}`}>
                            {log.stage}
                          </span>
                          <span className="text-[10px] font-bold text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {timeAgo(log.created_at)}
                          </span>
                        </div>
                      </div>

                      {/* Title */}
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                        {log.title}
                      </h3>

                      {/* Body */}
                      <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400 leading-relaxed bg-slate-50 dark:bg-zinc-950/40 border border-border/40 rounded-xl p-3">
                        {log.body}
                      </p>

                      {/* Metric + Startup badges */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {log.metric_name && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/5 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                            <BarChart3 className="h-3 w-3" />
                            {log.metric_name}: {log.metric_value ?? "—"}
                          </span>
                        )}
                        {log.startup && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/20 bg-indigo-500/5 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            <Building2 className="h-3 w-3" />
                            {log.startup.name}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>

        {logs.length === 0 && (
          <div className="rounded-[2rem] border border-dashed border-border bg-card/10 p-12 text-center flex flex-col items-center justify-center space-y-3">
            <Zap className="h-10 w-10 text-muted-foreground/50" />
            <h3 className="text-sm font-black text-slate-800 dark:text-zinc-200">
              {tab === "network" ? "No public execution logs yet" : "No milestones logged yet"}
            </h3>
            <p className="text-xs text-muted-foreground max-w-sm">
              {tab === "network"
                ? "Be the first builder to publish a verified execution milestone to the network feed."
                : "Log your first build milestone above to start your public execution history."}
            </p>
          </div>
        )}
      </div>

      {/* ── Pagination ───────────────────────────── */}
      {logs.length > 0 && (
        <div className="mt-10 flex items-center justify-between border-t border-border/60 pt-6">
          {prevPage ? (
            <Link href={`/dashboard/build-log?tab=${tab}&page=${prevPage}`}>
              <Button variant="outline" className="h-10 rounded-xl px-4 text-xs font-black uppercase tracking-wider flex items-center gap-1">
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
            </Link>
          ) : (
            <div />
          )}
          <span className="text-xs font-black text-muted-foreground uppercase">Page {page}</span>
          {nextPage ? (
            <Link href={`/dashboard/build-log?tab=${tab}&page=${nextPage}`}>
              <Button variant="outline" className="h-10 rounded-xl px-4 text-xs font-black uppercase tracking-wider flex items-center gap-1">
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          ) : (
            <div />
          )}
        </div>
      )}

      {/* ── Cross-links ────────────────────────── */}
      <div className="mt-8 rounded-[2rem] border border-white/20 dark:border-white/10 bg-white/30 dark:bg-zinc-900/30 p-6 backdrop-blur-xl">
        <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-4">Amplify Your Execution</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/distribution">
            <Button variant="outline" className="rounded-xl text-xs font-bold flex items-center gap-1.5 h-9">
              <ArrowRight className="h-3.5 w-3.5" /> Create Distribution Campaign
            </Button>
          </Link>
          <Link href="/dashboard/leaderboards">
            <Button variant="outline" className="rounded-xl text-xs font-bold flex items-center gap-1.5 h-9">
              <ArrowRight className="h-3.5 w-3.5" /> Track Leaderboard Ranking
            </Button>
          </Link>
          <Link href="/dashboard/settings">
            <Button variant="outline" className="rounded-xl text-xs font-bold flex items-center gap-1.5 h-9">
              <ArrowRight className="h-3.5 w-3.5" /> Connect Telemetry (GitHub, Stripe)
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
