import Link from "next/link";
import {
  Bell,
  Briefcase,
  Building2,
  MessageSquare,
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
    { label: "Founders", value: foundersCount ?? 0, icon: Users },
    { label: "Live Startups", value: startupsCount ?? 0, icon: Building2 },
    { label: "Open Jobs", value: jobsCount ?? 0, icon: Briefcase },
    { label: "Tagged Skills", value: skillsCount ?? 0, icon: Sparkles },
    { label: "My Network", value: acceptedConnectionsCount ?? 0, icon: Users },
    { label: "Unread Messages", value: unreadMessages?.length ?? 0, icon: MessageSquare },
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
      label: "Profile completion",
      value: `${profileCompletionScore}%`,
      href: "/dashboard/settings",
      icon: Sparkles,
      cta: "Complete profile",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8 animate-rise-in">
      <header className="mb-8 flex flex-col gap-6 border-b border-border/60 pb-7 md:flex-row md:items-end md:justify-between text-left">
        <div>
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-400">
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
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/jobs/new">
            <Button variant="outline" className="h-11 rounded-xl border-border/80 bg-white/70 dark:bg-card/70 px-5 font-bold hover:bg-muted/75">
              Post a Job
            </Button>
          </Link>
          <Link href="/dashboard/startups/new">
            <Button className="h-11 rounded-xl bg-blue-600 px-5 font-bold text-white shadow-lg hover:bg-blue-700 hover:shadow-blue-500/20">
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

      {/* Live Metrics Grid */}
      <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {liveStats.map((stat) => (
          <div key={stat.label} className="premium-card group relative p-6 text-left">
            <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            <div className="flex items-center justify-between relative z-10">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest font-display">{stat.label}</p>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 shadow-sm transition-all duration-300 group-hover:scale-105">
                <stat.icon className="h-5 w-5 text-blue-600 dark:text-blue-400 transition-transform duration-300 group-hover:rotate-12" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2.5 relative z-10">
              <p className="font-display text-4xl font-black text-slate-900 dark:text-white tracking-tight">{stat.value}</p>
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* High-Impact Action Queue */}
      <section className="rounded-3xl border border-blue-500/20 bg-blue-500/[0.02] dark:bg-blue-950/[0.04] backdrop-blur-md mb-8 p-6 shadow-[0_12px_45px_-30px_rgba(37,99,235,0.12)] relative overflow-hidden text-left">
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 blur-[70px] rounded-full pointer-events-none" />
        <div className="mb-5 flex items-center justify-between gap-4 relative z-10">
          <div>
            <h2 className="font-display text-xl font-extrabold text-foreground tracking-tight">Action Queue</h2>
            <p className="text-sm text-muted-foreground font-semibold">Immediate signals needing your momentum and response.</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 shadow-sm">
            <Sparkles className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400 signal-pulse" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3 relative z-10">
          {actionQueue.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group rounded-2xl border border-border/80 bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_12px_30px_-18px_rgba(37,99,235,0.22)] text-left"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/20 shadow-sm transition-all duration-300">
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

      {/* Activity Grids */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="premium-card p-6 text-left">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground tracking-tight font-display">Recent Startup Activity</h2>
            <Link href="/dashboard/startups" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
              View all &rarr;
            </Link>
          </div>
          <div className="space-y-3">
            {recentStartups.map((startup) => (
              <Link
                key={startup.id}
                href={`/dashboard/startups/${startup.id}`}
                className="group block rounded-2xl border border-border bg-card px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/25 hover:shadow-[0_8px_20px_-12px_rgba(0,0,0,0.1)] text-left"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{startup.name}</p>
                    <p className="text-xs text-muted-foreground mt-1.5 font-semibold flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300 uppercase">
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
        </div>

        <div className="premium-card p-6 text-left">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground tracking-tight font-display">Recent Job Listings</h2>
            <Link href="/dashboard/jobs" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
              View all &rarr;
            </Link>
          </div>
          <div className="space-y-3">
            {(recentJobs || []).map((job: { id: string; title: string; created_at: string; startup: { name: string } | null }) => (
              <Link
                key={job.id}
                href={`/dashboard/jobs/${job.id}`}
                className="group block rounded-2xl border border-border bg-card px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/25 hover:shadow-[0_8px_20px_-12px_rgba(0,0,0,0.1)] text-left"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{job.title}</p>
                    <p className="text-xs text-muted-foreground mt-1.5 font-semibold flex items-center gap-2">
                      <span className="font-bold text-foreground/80">{job.startup?.name || "Unknown Startup"}</span>
                      <span>•</span>
                      <span>{formatRelativeTime(job.created_at)}</span>
                    </p>
                  </div>
                  <span className="text-muted-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all duration-200 group-hover:translate-x-1 font-bold">
                    &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
