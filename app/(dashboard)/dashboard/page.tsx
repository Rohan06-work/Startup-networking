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
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <header className="mb-8 flex flex-col gap-6 border-b border-border/70 pb-7 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="neo-pill mb-4 inline-flex items-center gap-2 border-brand-500/25 bg-brand-500/10 text-brand-300">
            Live Data
          </p>
          <h1 className="text-gradient text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back, {profile.full_name?.split(" ")[0] || "Builder"}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            All dashboard numbers below are fetched from your database in real time.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/jobs/new">
            <Button variant="outline" className="h-11 rounded-xl border-border/80 bg-card/60 px-5 font-medium hover:bg-muted/70">
              Post a Job
            </Button>
          </Link>
          <Link href="/dashboard/startups/new">
            <Button className="h-11 rounded-xl bg-brand-600 px-5 font-semibold text-white shadow-[0_16px_26px_-18px_rgba(37,99,235,0.95)] hover:bg-brand-500">
              Launch Startup
            </Button>
          </Link>
          {isAdmin && (
            <Link href="/dashboard/admin">
              <Button className="h-11 rounded-xl border border-border/70 bg-card/80 font-semibold text-foreground hover:bg-muted">
                <Shield className="mr-2 h-4 w-4" /> Admin Panel
              </Button>
            </Link>
          )}
        </div>
      </header>

      <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {liveStats.map((stat) => (
          <div key={stat.label} className="premium-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              <stat.icon className="h-5 w-5 text-brand-300" />
            </div>
            <p className="mt-2 text-3xl font-bold text-foreground">{stat.value}</p>
          </div>
        ))}
      </section>

      <section className="premium-card mb-8 border-brand-500/20 bg-brand-500/5 p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">Action Queue</h2>
            <p className="text-sm text-muted-foreground">Highest-impact tasks to keep your momentum up.</p>
          </div>
          <Sparkles className="h-5 w-5 text-brand-300" />
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {actionQueue.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group rounded-xl border border-border/70 bg-card/60 p-4 transition-colors hover:bg-card/90"
            >
              <div className="mb-3 flex items-center justify-between">
                <item.icon className="h-4 w-4 text-brand-300" />
                <span className="text-2xl font-bold text-foreground">{item.value}</span>
              </div>
              <p className="text-sm font-semibold text-foreground">{item.label}</p>
              <p className="mt-1 text-xs text-muted-foreground group-hover:text-foreground/80">{item.cta}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="premium-card p-5 sm:p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">Recent Startup Activity</h2>
          <div className="space-y-3">
            {recentStartups.map((startup) => (
              <Link
                key={startup.id}
                href={`/dashboard/startups/${startup.id}`}
                className="block rounded-xl border border-border/70 bg-card/60 px-4 py-3 transition-colors hover:bg-card/90"
              >
                <p className="font-semibold text-foreground">{startup.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {startup.stage || "Unknown stage"} • {startup.member_count} members • {startup.open_jobs_count} open jobs
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="premium-card p-5 sm:p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">Recent Job Listings</h2>
          <div className="space-y-3">
            {(recentJobs || []).map((job: { id: string; title: string; created_at: string; startup: { name: string } | null }) => (
              <Link
                key={job.id}
                href={`/dashboard/jobs/${job.id}`}
                className="block rounded-xl border border-border/70 bg-card/60 px-4 py-3 transition-colors hover:bg-card/90"
              >
                <p className="font-semibold text-foreground">{job.title}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {job.startup?.name || "Unknown startup"} • {formatRelativeTime(job.created_at)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
