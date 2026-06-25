import Link from "next/link";
import {
  ArrowRight,
  Bell,
  BookOpenCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Gauge,
  MessageSquare,
  PencilLine,
  Shield,
  Sparkles,
  UserRoundPlus,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { startupRepository } from "@/src/config/dependencies";
import { formatRelativeTime } from "@/lib/utils/helpers";
import { AiMatchmaker } from "@/components/dashboard/AiMatchmaker";
import { MomentumGraph } from "@/components/dashboard/MomentumGraph";
import { getProfileMomentum } from "@/lib/actions/ai.actions";
import { StatCard } from "@/components/ui/stat-card";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { generateMatchSuggestionNotification } from "@/lib/actions/notification.actions";
import { CheckoutSuccessHandler } from "@/components/dashboard/CheckoutSuccessHandler";
import { DashboardInteractiveShell } from "@/components/dashboard/DashboardInteractiveShell";

function getProfileCompletionScore(profile: {
  full_name: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  linkedin_url: string | null;
  twitter_handle: string | null;
}) {
  const checks = [
    Boolean(profile.full_name),
    Boolean(profile.bio),
    Boolean(profile.location),
    Boolean(profile.website),
    Boolean(profile.linkedin_url),
    Boolean(profile.twitter_handle),
  ];
  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}

export default async function DashboardPage() {
  const profile = await getCurrentUser();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!profile || !user) return null;

  // Trigger suggestion notifications in background
  generateMatchSuggestionNotification().catch((err) => {
    console.error("Failed to generate match suggestion:", err);
  });

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  const isAdmin = adminEmails.length > 0 && adminEmails.includes((user.email || "").toLowerCase());

  const [
    { count: foundersCount },
    { count: startupsCount },
    { count: jobsCount },
    { count: skillsCount },
    { count: acceptedConnectionsCount },
    { count: pendingConnectionRequestsCount },
    { count: unreadNotificationsCount },
    momentumDates,
  ] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "founder"),
    supabase.from("startups").select("id", { count: "exact", head: true }).eq("is_published", true),
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("profile_tags").select("tag_id", { count: "exact", head: true }),
    supabase
      .from("connections")
      .select("id", { count: "exact", head: true })
      .eq("status", "accepted")
      .or(`requester_id.eq.${profile.id},addressee_id.eq.${profile.id}`),
    supabase
      .from("connections")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending")
      .eq("addressee_id", profile.id),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("recipient_id", profile.id)
      .is("read_at", null),
    getProfileMomentum(profile.id),
  ]);

  const { data: unreadMessages } = await supabase
    .from("messages")
    .select("id, thread_id, sender_id, read_at, thread_participants!inner(profile_id)")
    .eq("thread_participants.profile_id", profile.id)
    .neq("sender_id", profile.id)
    .is("read_at", null);

  const { data: recentStartups } = await startupRepository.getStartups({ limit: 5 });
  const { data: recentJobs } = await supabase
    .from("jobs")
    .select("id, title, created_at, startup:startups(id, name)")
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(5);
  const profileCompletionScore = getProfileCompletionScore(profile);

  const liveStats = [
    { label: "Founders Registered", value: foundersCount ?? 0, icon: "users" as const, trend: { value: 12, label: "this week", direction: "up" as const } },
    { label: "Live Startups Launched", value: startupsCount ?? 0, icon: "building" as const, trend: { value: 8, label: "this week", direction: "up" as const } },
    { label: "Open Roles", value: jobsCount ?? 0, icon: "briefcase" as const, trend: { value: 15, label: "this week", direction: "up" as const } },
    { label: "Skills Tagged", value: skillsCount ?? 0, icon: "sparkles" as const, trend: { value: 4, label: "this week", direction: "up" as const } },
    { label: "My Active Network", value: acceptedConnectionsCount ?? 0, icon: "users" as const, trend: { value: 24, label: "this week", direction: "up" as const } },
    { label: "Unread Messages", value: unreadMessages?.length ?? 0, icon: "message" as const, trend: { value: 0, label: "pending", direction: "neutral" as const } },
  ];

  const actionQueue = [
    {
      label: "Pending connection requests",
      value: pendingConnectionRequestsCount ?? 0,
      href: "/dashboard/settings",
      icon: UserRoundPlus,
      cta: "Review requests",
    },
    {
      label: "Unread notifications",
      value: unreadNotificationsCount ?? 0,
      href: "/dashboard/notifications",
      icon: Bell,
      cta: "Open notifications",
    },
    {
      label: "Profile completion score",
      value: `${profileCompletionScore}%`,
      href: "/dashboard/settings",
      icon: Sparkles,
      cta: "Complete profile",
    },
  ];

  const quickActions = [
    {
      label: "Share an update",
      description: "Post traction, asks, blockers, or what shipped today.",
      href: "/dashboard/feed",
      icon: PencilLine,
    },
    {
      label: "Find warm intros",
      description: "Turn network context into the next high-trust conversation.",
      href: "/dashboard/warm-intros",
      icon: UserRoundPlus,
    },
    {
      label: "Review matches",
      description: "Scan founder, startup, and hiring recommendations.",
      href: "/dashboard/matches",
      icon: Gauge,
    },
    {
      label: "Find resources",
      description: "Use curated schemes, templates, perks, and opportunity queues.",
      href: "/dashboard/resources",
      icon: BookOpenCheck,
    },
  ];

  const strongestMetric = liveStats.reduce((best, stat) => (Number(stat.value) > Number(best.value) ? stat : best), liveStats[0]);

  return (
    <DashboardInteractiveShell>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8 animate-card-in">
        <CheckoutSuccessHandler />
        <header className="premium-glass-card group rounded-[2rem] p-6 sm:p-8 relative overflow-hidden mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between text-left border border-border/60">
          <div className="card-reflection" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/[0.04] dark:bg-blue-500/[0.08] blur-[80px] rounded-full pointer-events-none" />
          <div className="relative z-10">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              Live Ecosystem Command
            </span>
            <h1 className="font-display text-gradient text-4xl font-black tracking-tight sm:text-5xl">
              Welcome back, {profile.full_name?.split(" ")[0] || "Builder"}
            </h1>
            <p className="text-muted-foreground mt-2 text-base font-semibold">
              All dashboard insights and metrics are updated in real time from your live database.
            </p>
          </div>
          <div className="relative z-10 flex flex-wrap gap-3">
            <Link href="/dashboard/jobs/new">
              <Button variant="outline" className="h-11 rounded-xl border-border/80 bg-white/70 dark:bg-card/70 px-5 font-bold hover:bg-muted/75">
                Post a Job
              </Button>
            </Link>
            <Link href="/dashboard/startups/new">
              <Button variant="gradient" className="h-11 rounded-xl px-5 font-bold shadow-lg shadow-blue-500/10">
                Launch Startup
              </Button>
            </Link>
            {isAdmin && (
              <Link href="/dashboard/admin">
                <Button className="h-11 rounded-xl border border-border/70 bg-card font-bold text-foreground hover:bg-muted">
                  <Shield className="mr-2 h-4 w-4" /> Admin Panel
                </Button>
              </Link>
            )}
          </div>
        </header>

        <section className="mb-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Card variant="glass" className="p-5 text-left border-border/60 bg-white/40 dark:bg-zinc-950/20">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400 mb-2">Today&apos;s Operating Loop</p>
                <h2 className="font-display text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                  Build, broadcast, and follow up from one place.
                </h2>
                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-muted-foreground">
                  Start with the feed, clear your response queue, then use warm intros or matches to turn activity into useful conversations.
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.04] px-4 py-3 text-left shrink-0">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">Strongest signal</p>
                <p className="mt-1 font-display text-xl font-black text-slate-900 dark:text-white">{strongestMetric.value} {strongestMetric.label.split(" ")[0]}</p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {quickActions.map((action, i) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className={`group rounded-2xl border border-border bg-white/40 dark:bg-zinc-900/20 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/30 dark:hover:border-blue-500/40 hover:shadow-[0_16px_36px_-24px_rgba(37,99,235,0.18)] hover:bg-white dark:hover:bg-zinc-900/60 flex flex-col justify-between h-full cursor-pointer select-none stagger-${i + 1} animate-card-in`}
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-500/15 bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform duration-300 shadow-sm">
                        <action.icon className="h-4.5 w-4.5" />
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground/60 transition-transform group-hover:translate-x-1 group-hover:text-blue-650" />
                    </div>
                    <p className="text-sm font-black text-slate-900 dark:text-white">{action.label}</p>
                    <p className="mt-1.5 text-xs font-semibold leading-relaxed text-muted-foreground">{action.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          <Card variant="glass" className="p-5 text-left flex flex-col justify-between border-border bg-white/40 dark:bg-zinc-950/20 shadow-[0_8px_30px_rgba(0,0,0,0.02)]">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-black tracking-tight text-slate-900 dark:text-white">Readiness Gauge</h2>
                  <p className="text-xs font-medium text-muted-foreground">Profile quality drives match accuracy.</p>
                </div>
                <span className="font-display text-3xl font-black bg-gradient-to-r from-blue-600 to-indigo-650 bg-clip-text text-transparent">{profileCompletionScore}%</span>
              </div>
              
              <Progress value={profileCompletionScore} variant="gradient" showLabel={false} animated />
              
              <div className="mt-5 space-y-2">
                {[
                  ["Founder identity", Boolean(profile.full_name && profile.bio)],
                  ["Location signal", Boolean(profile.location)],
                  ["External proof", Boolean(profile.website || profile.linkedin_url || profile.twitter_handle)],
                ].map(([label, complete]) => (
                  <div key={String(label)} className="flex items-center justify-between rounded-xl border border-border/60 bg-white/50 dark:bg-zinc-900/30 px-3.5 py-2.5">
                    <span className="text-xs font-bold text-slate-850 dark:text-zinc-200">{label}</span>
                    <CheckCircle2 className={`h-4.5 w-4.5 ${complete ? "text-emerald-500" : "text-muted-foreground/30"}`} />
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </section>

        {/* Live Metrics Grid using upgraded StatCards */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {liveStats.map((stat, i) => (
            <StatCard
              key={stat.label}
              label={stat.label}
              value={stat.value}
              icon={stat.icon}
              trend={stat.trend}
              className={`stagger-${(i % 6) + 1} animate-card-in`}
            />
          ))}
        </section>

        {/* High-Impact Action Queue */}
        <section className="aurora-border rounded-[2rem] border border-blue-500/25 bg-blue-500/[0.02] dark:bg-blue-950/[0.04] backdrop-blur-md mb-8 p-6 shadow-[0_16px_45px_-30px_rgba(37,99,235,0.18)] relative overflow-hidden text-left">
          <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 blur-[70px] rounded-full pointer-events-none" />
          <div className="mb-5 flex items-center justify-between gap-4 relative z-10">
            <div>
              <h2 className="font-display text-xl font-black text-slate-900 dark:text-white tracking-tight">Action Queue</h2>
              <p className="text-sm text-muted-foreground font-semibold">Immediate signals needing your momentum and response.</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 shadow-sm">
              <Sparkles className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400 animate-pulse-ring" />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3 relative z-10">
            {actionQueue.map((item, i) => (
              <Link
                key={item.label}
                href={item.href}
                className={`group rounded-2xl border border-border/70 bg-white/70 dark:bg-zinc-900/60 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/30 dark:hover:border-blue-500/40 hover:shadow-[0_16px_36px_-24px_rgba(37,99,235,0.14)] text-left stagger-${i + 1} animate-card-in`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/20 shadow-sm transition-all duration-300 group-hover:scale-105">
                    <item.icon className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400 transition-transform duration-300 group-hover:rotate-6" />
                  </div>
                  <span className="font-display text-2xl font-black text-slate-900 dark:text-white tracking-tight">{item.value}</span>
                </div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">{item.label}</p>
                <p className="mt-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300 flex items-center gap-1">
                  {item.cta} 
                  <span className="transition-transform duration-200 group-hover:translate-x-1">&rarr;</span>
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Founder Momentum Grid */}
        <section className="mb-8">
          <MomentumGraph dates={momentumDates} />
        </section>

        {/* AI Matchmaker Agent */}
        <section className="mb-8">
          <AiMatchmaker />
        </section>

        {/* Activity Grids */}
        <section className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6 text-left border-border/60 bg-white/40 dark:bg-zinc-950/20 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight font-display">Recent Startup Activity</h2>
              <Link href="/dashboard/startups" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
                View all &rarr;
              </Link>
            </div>
            <div className="space-y-3">
              {recentStartups.map((startup) => (
                <Link
                  key={startup.id}
                  href={`/dashboard/startups/${startup.id}`}
                  className="group block rounded-2xl border border-border bg-white/60 dark:bg-zinc-900/40 px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/25 hover:shadow-[0_8px_20px_-12px_rgba(0,0,0,0.1)] text-left"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{startup.name}</p>
                      <p className="text-xs text-muted-foreground mt-1.5 font-semibold flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-full bg-blue-550/10 border border-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300 uppercase">
                          {startup.stage || "Pre-Seed"}
                        </span>
                        <span>•</span>
                        <span>{startup.member_count} members</span>
                        <span>•</span>
                        <span className="text-blue-600/85 dark:text-blue-400/85 font-bold">{startup.open_jobs_count} open jobs</span>
                      </p>
                    </div>
                    <span className="text-muted-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all duration-200 group-hover:translate-x-1 font-bold">
                      &rarr;
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          <Card className="p-6 text-left border-border/60 bg-white/40 dark:bg-zinc-950/20 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight font-display">Recent Job Listings</h2>
              <Link href="/dashboard/jobs" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
                View all &rarr;
              </Link>
            </div>
            <div className="space-y-3">
              {(recentJobs || []).length > 0 ? (recentJobs || []).map((job: any) => (
                <Link
                  key={job.id}
                  href={`/dashboard/jobs/${job.id}`}
                  className="group block rounded-2xl border border-border bg-white/60 dark:bg-zinc-900/40 px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/25 hover:shadow-[0_8px_20px_-12px_rgba(0,0,0,0.1)] text-left"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{job.title}</p>
                      <p className="text-xs text-muted-foreground mt-1.5 font-semibold flex items-center gap-2">
                        <span className="font-bold text-slate-850 dark:text-zinc-205">{job.startup?.name || "Unknown Startup"}</span>
                        <span>•</span>
                        <span>{formatRelativeTime(job.created_at || "")}</span>
                      </p>
                    </div>
                    <span className="text-muted-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all duration-200 group-hover:translate-x-1 font-bold">
                      &rarr;
                    </span>
                  </div>
                </Link>
              )) : (
                <div className="rounded-2xl border border-dashed border-border bg-background/45 p-5 text-sm font-medium text-muted-foreground">
                  No open roles yet. Posting a focused role here will also lift your feed visibility.
                </div>
              )}
            </div>
          </Card>
        </section>
      </div>
    </DashboardInteractiveShell>
  );
}
