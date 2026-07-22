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
  Activity,
  Flame,
  CheckCircle,
  Search,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/Avatar";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { startupRepository } from "@/src/config/dependencies";
import { cn, formatRelativeTime } from "@/lib/utils/helpers";
import { AiMatchmaker } from "@/components/dashboard/AiMatchmaker";
import { MomentumGraph } from "@/components/dashboard/MomentumGraph";
import { getProfileMomentum } from "@/lib/actions/ai.actions";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent } from "@/components/ui/card";
import { generateMatchSuggestionNotification } from "@/lib/actions/notification.actions";
import { CheckoutSuccessHandler } from "@/components/dashboard/CheckoutSuccessHandler";
import { DashboardInteractiveShell } from "@/components/dashboard/DashboardInteractiveShell";
import { scoreApplications } from "@/lib/actions/recruiting.actions";
import { AccountAnalyticsCard } from "@/components/dashboard/AccountAnalyticsCard";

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

  const billingTier = (profile as any).billing_tier || "builder";

  // Fetch startups and applications dynamically for premium tiers
  const { data: myStartups } = await supabase
    .from("startups")
    .select("id, name")
    .eq("owner_id", profile.id);
  const myStartupIds = (myStartups ?? []).map((s: any) => s.id);

  let recentApplications: any[] = [];
  let openJobsForMyStartupsCount = 0;
  let totalSourcedCount = 0;

  if (myStartupIds.length > 0) {
    const { data: myJobs } = await supabase
      .from("jobs")
      .select("id, title")
      .in("startup_id", myStartupIds)
      .eq("status", "open");

    openJobsForMyStartupsCount = myJobs?.length || 0;
    const myJobIds = (myJobs ?? []).map((j: any) => j.id);

    // Get total sourced candidates in pipeline
    const { count: pipelineCount } = await supabase
      .from("candidate_pipeline")
      .select("id", { count: "exact", head: true })
      .in("startup_id", myStartupIds);
    totalSourcedCount = pipelineCount ?? 0;

    if (myJobIds.length > 0) {
      const { data: apps } = await (supabase as any)
        .from("applications")
        .select(`
          *,
          applicant:profiles(
            *,
            profile_tags(tags(name)),
            founder_scores(
              score, rank_label, build_streak_days, launches_count, 
              successful_hires_count, endorsements_count, collaborations_count, open_source_points
            )
          ),
          job:jobs(
            *,
            job_tags(tags(name))
          )
        `)
        .in("job_id", myJobIds)
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(3);
      recentApplications = await scoreApplications(apps || []);
    }
  }

  // Build dynamic liveStats based on billing tier
  let liveStats: any[] = [];
  if (billingTier === "founder") {
    liveStats = [
      { label: "My Open Roles", value: openJobsForMyStartupsCount, icon: "briefcase" as const, trend: { value: 0, label: "active roles", direction: "neutral" as const } },
      { label: "Awaiting Review", value: recentApplications.length, icon: "sparkles" as const, trend: { value: recentApplications.length, label: "applications", direction: "neutral" as const } },
      { label: "Pipeline Size", value: totalSourcedCount, icon: "users" as const, trend: { value: 0, label: "in dashboard", direction: "neutral" as const } },
      { label: "My Active Network", value: acceptedConnectionsCount ?? 0, icon: "users" as const, trend: { value: 24, label: "this week", direction: "up" as const } },
      { label: "Unread Messages", value: unreadMessages?.length ?? 0, icon: "message" as const, trend: { value: 0, label: "pending", direction: "neutral" as const } },
    ];
  } else if (billingTier === "recruiter") {
    liveStats = [
      { label: "Startups Sourced For", value: myStartups?.length ?? 0, icon: "building" as const, trend: { value: 0, label: "ventures", direction: "neutral" as const } },
      { label: "Candidates in Pipeline", value: totalSourcedCount, icon: "users" as const, trend: { value: 0, label: "scouted", direction: "neutral" as const } },
      { label: "Ecosystem Open Roles", value: jobsCount ?? 0, icon: "briefcase" as const, trend: { value: 15, label: "this week", direction: "up" as const } },
      { label: "Skills Tagged", value: skillsCount ?? 0, icon: "sparkles" as const, trend: { value: 4, label: "this week", direction: "up" as const } },
      { label: "My Active Network", value: acceptedConnectionsCount ?? 0, icon: "users" as const, trend: { value: 24, label: "this week", direction: "up" as const } },
      { label: "Unread Messages", value: unreadMessages?.length ?? 0, icon: "message" as const, trend: { value: 0, label: "pending", direction: "neutral" as const } },
    ];
  } else {
    // builder
    liveStats = [
      { label: "Founders Registered", value: foundersCount ?? 0, icon: "users" as const, trend: { value: 12, label: "this week", direction: "up" as const } },
      { label: "Live Startups Launched", value: startupsCount ?? 0, icon: "building" as const, trend: { value: 8, label: "this week", direction: "up" as const } },
      { label: "Open Roles", value: jobsCount ?? 0, icon: "briefcase" as const, trend: { value: 15, label: "this week", direction: "up" as const } },
      { label: "Skills Tagged", value: skillsCount ?? 0, icon: "sparkles" as const, trend: { value: 4, label: "this week", direction: "up" as const } },
      { label: "My Active Network", value: acceptedConnectionsCount ?? 0, icon: "users" as const, trend: { value: 24, label: "this week", direction: "up" as const } },
      { label: "Unread Messages", value: unreadMessages?.length ?? 0, icon: "message" as const, trend: { value: 0, label: "pending", direction: "neutral" as const } },
    ];
  }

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

  let quickActions: any[] = [];
  if (billingTier === "founder") {
    quickActions = [
      { label: "Post a Job", description: "Draft transparent salaries, equity, and questions.", href: "/dashboard/jobs/new", icon: PencilLine, color: "blue" },
      { label: "Review Applications", description: "Review direct applications, resumes, and questionnaires.", href: "/dashboard/recruiting?tab=applications", icon: BookOpenCheck, color: "violet" },
      { label: "Hiring Pipeline", description: "Organize sourced talent in active pipeline stages.", href: "/dashboard/recruiting?tab=pipeline", icon: Gauge, color: "emerald" },
      { label: "AI Synergy Room", description: "Check sprint and culture alignment score.", href: "/dashboard/sandbox/synergy-room", icon: Sparkles, color: "amber" },
    ];
  } else if (billingTier === "recruiter") {
    quickActions = [
      { label: "Talent Scouting", description: "Search community database with semantic queries.", href: "/dashboard/recruiting?tab=pipeline", icon: Sparkles, color: "amber" },
      { label: "Manage Clients", description: "Manage hiring pipelines for your startups.", href: "/dashboard/recruiting?tab=pipeline", icon: Users, color: "violet" },
      { label: "Outreach Center", description: "Generate AI-assisted recruiter outreach notes.", href: "/dashboard/recruiting?tab=pipeline", icon: MessageSquare, color: "blue" },
      { label: "Post client role", description: "Add new opportunities to the platform.", href: "/dashboard/jobs/new", icon: PencilLine, color: "emerald" },
    ];
  } else {
    // builder
    quickActions = [
      { label: "Share an update", description: "Post traction, asks, blockers, or what shipped today.", href: "/dashboard/feed", icon: PencilLine, color: "blue" },
      { label: "Find warm intros", description: "Turn network context into the next high-trust conversation.", href: "/dashboard/warm-intros", icon: UserRoundPlus, color: "violet" },
      { label: "Review matches", description: "Scan founder, startup, and hiring recommendations.", href: "/dashboard/matches", icon: Gauge, color: "emerald" },
      { label: "AI Synergy Room", description: "Test compatibility alignment with other founders.", href: "/dashboard/sandbox/synergy-room", icon: Sparkles, color: "amber" },
    ];
  }

  const strongestMetric = liveStats.reduce((best, stat) => (Number(stat.value) > Number(best.value) ? stat : best), liveStats[0]);

  return (
    <DashboardInteractiveShell>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 animate-rise-in relative">
        <CheckoutSuccessHandler />

        {/* Dynamic ambient background orbs */}
        <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/10 dark:bg-blue-500/10 blur-[120px] mix-blend-screen animate-pulse [animation-duration:20s]" />
          <div className="absolute top-[40%] right-[-5%] w-[500px] h-[500px] rounded-full bg-violet-500/10 dark:bg-violet-500/10 blur-[130px] mix-blend-screen animate-pulse [animation-duration:25s]" />
          <div className="absolute bottom-[-10%] left-[20%] w-[450px] h-[450px] rounded-full bg-emerald-500/10 dark:bg-emerald-500/10 blur-[100px] mix-blend-screen animate-pulse [animation-duration:18s]" />
        </div>

        {/* ── Welcome Header Area ─────────────────────────── */}
        <header className="relative mb-10 overflow-hidden rounded-[2.5rem] p-8 sm:p-10 premium-glass-card shadow-2xl shadow-blue-500/5 group flex flex-col gap-8 md:flex-row md:items-end md:justify-between border border-white/20 dark:border-white/10">
          <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/10 dark:from-white/10 dark:to-white/5 pointer-events-none" />
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none group-hover:scale-110 transition-transform duration-1000" />
          
          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap gap-2.5 items-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/15 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-blue-700 dark:text-blue-300 shadow-sm backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                {profile.role === "investor" ? "INVESTOR DEALROOM" : profile.role === "jobseeker" || profile.role === "engineer" ? "TALENT SIGNAL" : "FOUNDER CONSOLE"}
              </span>

              {/* Subscription Tier Pill */}
              <span className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-black uppercase tracking-wider shadow-sm backdrop-blur-md",
                billingTier === "founder" || billingTier === "pro" || billingTier === "enterprise"
                  ? "bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-500/30"
                  : "bg-slate-100 dark:bg-zinc-800/80 text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-zinc-700"
              )}>
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                {billingTier === "founder" || billingTier === "pro" ? "PRO SCALE PLAN" : billingTier === "enterprise" ? "VENTURE VC PLAN" : "FREE BUILDER PLAN"}
              </span>

              {profile.verification_status === "trusted" && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300 shadow-sm backdrop-blur-md">
                  <CheckCircle className="h-4 w-4" /> Verified Partner
                </span>
              )}
            </div>
            
            <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white drop-shadow-sm">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 dark:from-blue-400 dark:to-violet-400">{profile.full_name?.split(" ")[0] || "Builder"}</span>
            </h1>
            <p className="text-slate-600 dark:text-slate-300 text-base font-medium max-w-2xl leading-relaxed">
              {profile.role === "investor" 
                ? "Your dealflow queue and high-signal stealth launch metrics are indexed and updated in real time."
                : profile.role === "jobseeker" || profile.role === "engineer"
                ? "Your verified proof-of-work and high-trust job matches are synchronized across 2,400+ startups."
                : "Ecosystem command dashboard is indexed and running. Verify warm outreach matches and metrics in real time."}
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap gap-3">
            {profile.role === "investor" ? (
              <>
                <Link href="/dashboard/startups">
                  <Button variant="outline" className="h-12 rounded-xl border-white/20 bg-white/40 dark:bg-black/20 px-6 font-bold hover:bg-white/60 dark:hover:bg-white/10 backdrop-blur-md transition-all shadow-sm">
                    Discover Dealflow
                  </Button>
                </Link>
                <Link href="/dashboard/warm-intros">
                  <Button className="h-12 rounded-xl px-6 font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/30 transition-all">
                    Warm Intros Queue
                  </Button>
                </Link>
              </>
            ) : profile.role === "jobseeker" || profile.role === "engineer" ? (
              <>
                <Link href="/dashboard/jobs">
                  <Button className="h-12 rounded-xl px-6 font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30 transition-all">
                    Browse Transparent Jobs
                  </Button>
                </Link>
                <Link href="/dashboard/settings">
                  <Button variant="outline" className="h-12 rounded-xl border-white/20 bg-white/40 dark:bg-black/20 px-6 font-bold backdrop-blur-md transition-all shadow-sm">
                    Verified Proof-of-Work
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/dashboard/jobs/new">
                  <Button variant="outline" className="h-12 rounded-xl border-white/20 bg-white/40 dark:bg-black/20 px-6 font-bold hover:bg-white/60 dark:hover:bg-white/10 backdrop-blur-md transition-all duration-300 shadow-sm hover:shadow-md">
                    Post a Job
                  </Button>
                </Link>
                <Link href="/dashboard/startups/new">
                  <Button className="h-12 rounded-xl px-6 font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30 group relative overflow-hidden transition-all duration-300 hover:shadow-blue-500/40 hover:-translate-y-0.5">
                    <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:animate-shimmer-sweep pointer-events-none" />
                    Launch Startup
                  </Button>
                </Link>
              </>
            )}
            {isAdmin && (
              <Link href="/dashboard/admin">
                <Button className="h-12 rounded-xl border border-white/20 bg-white/40 dark:bg-black/20 font-bold hover:bg-white/60 dark:hover:bg-white/10 backdrop-blur-md transition-all duration-300 shadow-sm">
                  <Shield className="mr-2 h-4 w-4 text-violet-500" /> Admin Panel
                </Button>
              </Link>
            )}
          </div>
        </header>

        {/* ── Account Reach & Profile Visitors Widget ── */}
        <section className="mb-8">
          <AccountAnalyticsCard userId={profile.id} />
        </section>

        {/* ── Upper Info Grid ────────────────────────────── */}
        <section className="mb-10 grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
          {/* Today's Loop Card */}
          <Card className="p-8 text-left border-white/20 bg-white/50 dark:bg-zinc-900/40 backdrop-blur-3xl rounded-[2.5rem] shadow-xl relative overflow-hidden flex flex-col justify-between hover:shadow-2xl hover:shadow-blue-500/10 transition-shadow duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent pointer-events-none" />
            
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between relative z-10">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400 mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4" /> Today&apos;s Operating Loop
                </p>
                <h2 className="font-display text-3xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                  Broadcasting metrics & matchmaking momentum
                </h2>
                <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-400 max-w-xl">
                  Start by broadcasting posts to the feed, clear connection cues, and follow up AI recommendations to convert traction.
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-4 text-left shrink-0 shadow-inner backdrop-blur-md transform transition-transform hover:scale-105 duration-300">
                <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <Flame className="h-4 w-4 text-orange-500 animate-pulse" /> Strongest signal
                </p>
                <p className="mt-2 font-display text-4xl font-black text-slate-900 dark:text-white leading-none">
                  {strongestMetric.value}
                </p>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mt-1">{strongestMetric.label}</span>
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4 relative z-10">
              {quickActions.map((action, i) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className={cn(
                    "group rounded-2xl border bg-white/40 dark:bg-black/20 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg flex flex-col justify-between h-full cursor-pointer select-none backdrop-blur-md",
                    action.color === "blue" && "border-blue-500/20 hover:border-blue-500/50 hover:bg-blue-500/10 hover:shadow-blue-500/10",
                    action.color === "violet" && "border-violet-500/20 hover:border-violet-500/50 hover:bg-violet-500/10 hover:shadow-violet-500/10",
                    action.color === "emerald" && "border-emerald-500/20 hover:border-emerald-500/50 hover:bg-emerald-500/10 hover:shadow-emerald-500/10",
                    action.color === "amber" && "border-amber-500/20 hover:border-amber-500/50 hover:bg-amber-500/10 hover:shadow-amber-500/10",
                  )}
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <span className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl border shadow-sm transition-all duration-300 group-hover:scale-110",
                        action.color === "blue" && "bg-blue-500/20 border-blue-500/30 text-blue-700 dark:text-blue-300",
                        action.color === "violet" && "bg-violet-500/20 border-violet-500/30 text-violet-700 dark:text-violet-300",
                        action.color === "emerald" && "bg-emerald-500/20 border-emerald-500/30 text-emerald-700 dark:text-emerald-300",
                        action.color === "amber" && "bg-amber-500/20 border-amber-500/30 text-amber-700 dark:text-amber-300",
                      )}>
                        <action.icon className="h-5 w-5" />
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-current" />
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{action.label}</p>
                    <p className="mt-2 text-xs font-medium leading-relaxed text-slate-500 dark:text-slate-400">{action.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
          {/* Dynamically render different secondary panel based on billing tier */}
          {billingTier === "founder" ? (
            <Card className="p-8 text-left border-white/20 bg-white/50 dark:bg-zinc-900/40 backdrop-blur-3xl rounded-[2.5rem] shadow-xl relative overflow-hidden flex flex-col justify-between hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
              <div className="relative z-10 flex-1 flex flex-col justify-between">
                <div className="mb-4">
                  <h2 className="font-display text-2xl font-black tracking-tight text-slate-900 dark:text-white">Recent Applicants</h2>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Direct job submissions waiting for review.</p>
                </div>

                <div className="space-y-3 flex-1 flex flex-col justify-center my-4">
                  {recentApplications.length === 0 ? (
                    <div className="py-8 text-center text-xs font-semibold text-slate-400 border border-dashed border-slate-200 dark:border-zinc-800 rounded-2xl p-4">
                      No pending applications. Post transparent job listings to source talent.
                    </div>
                  ) : (
                    recentApplications.map((app) => (
                      <div key={app.id} className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200/50 dark:border-zinc-800/50 bg-white/40 dark:bg-black/20">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar src={app.applicant?.avatar_url} name={app.applicant?.full_name || app.applicant?.username} size="xs" />
                          <div className="min-w-0">
                            <h4 className="text-xs font-black text-slate-900 dark:text-white truncate">{app.applicant?.full_name || app.applicant?.username}</h4>
                            <p className="text-[10px] text-slate-400 dark:text-zinc-500 truncate mt-0.5">{app.matchScore}% match • {app.job?.title}</p>
                          </div>
                        </div>
                        <Link href="/dashboard/recruiting?tab=applications" className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 shrink-0 bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20">
                          Review
                        </Link>
                      </div>
                    ))
                  )}
                </div>

                <Link href="/dashboard/recruiting?tab=applications" className="mt-2 text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:underline">
                  Manage applications &rarr;
                </Link>
              </div>
            </Card>
          ) : billingTier === "recruiter" ? (
            <Card className="p-8 text-left border-white/20 bg-white/50 dark:bg-zinc-900/40 backdrop-blur-3xl rounded-[2.5rem] shadow-xl relative overflow-hidden flex flex-col justify-between hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
              <div className="relative z-10 flex-1 flex flex-col justify-between">
                <div className="mb-4">
                  <h2 className="font-display text-2xl font-black tracking-tight text-slate-900 dark:text-white">AI Sourcing Engine</h2>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Search the whole candidate pool via natural language.</p>
                </div>

                <form action="/dashboard/recruiting" method="GET" className="space-y-4 my-2">
                  <input type="hidden" name="tab" value="pipeline" />
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      name="scout"
                      placeholder="Search: 'react developer with active streak'..."
                      className="w-full text-xs h-11 pl-10 pr-4 rounded-xl border border-slate-200/85 dark:border-zinc-800/85 bg-white/50 dark:bg-zinc-900/50 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-900 dark:text-white"
                    />
                  </div>
                  <Button type="submit" className="w-full h-11 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs">
                    Scout Candidates
                  </Button>
                </form>
              </div>
            </Card>
          ) : (
            <Card className="p-8 text-left border-white/20 bg-white/50 dark:bg-zinc-900/40 backdrop-blur-3xl rounded-[2.5rem] shadow-xl relative overflow-hidden flex flex-col hover:shadow-2xl hover:shadow-indigo-500/10 transition-shadow duration-500">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
              <div className="relative z-10 flex-1 flex flex-col">
                <div className="mb-6">
                  <h2 className="font-display text-2xl font-black tracking-tight text-slate-900 dark:text-white">Readiness Gauge</h2>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Profile index quality drives matches.</p>
                </div>

                <div className="flex flex-col xl:flex-row items-center gap-8 flex-1 justify-center">
                  {/* SVG circular speedometer dial */}
                  <div className="relative h-32 w-32 flex items-center justify-center shrink-0 group">
                    <div className="absolute inset-0 rounded-full bg-indigo-500/10 blur-xl transition-all duration-500 group-hover:bg-indigo-500/20 group-hover:scale-110" />
                    <svg className="absolute inset-0 h-full w-full transform -rotate-90">
                      <defs>
                        <linearGradient id="dashboard-score-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#3b82f6" />
                          <stop offset="100%" stopColor="#8b5cf6" />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        className="stroke-slate-200 dark:stroke-zinc-800"
                        strokeWidth="6"
                        fill="transparent"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="url(#dashboard-score-grad)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        fill="transparent"
                        strokeDasharray={351}
                        strokeDashoffset={351 - (351 * profileCompletionScore) / 100}
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <div className="text-center z-10">
                      <span className="font-display text-3xl font-black text-slate-900 dark:text-white leading-none block">{profileCompletionScore}%</span>
                      <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest mt-1 block">Ready</span>
                    </div>
                  </div>
                  
                  {/* Checklists */}
                  <div className="flex-1 space-y-2 w-full">
                    {[
                      ["Founder identity", Boolean(profile.full_name && profile.bio)],
                      ["Location signal", Boolean(profile.location)],
                      ["External proof", Boolean(profile.website || profile.linkedin_url || profile.twitter_handle)],
                    ].map(([label, complete]) => (
                      <div key={String(label)} className="flex items-center justify-between rounded-xl border border-white/20 bg-white/40 dark:bg-black/20 px-4 py-3 flex-row text-left backdrop-blur-sm transition-colors hover:bg-white/60 dark:hover:bg-black/40">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{label}</span>
                        <CheckCircle2 className={`h-5 w-5 shrink-0 ${complete ? "text-emerald-500 drop-shadow-sm" : "text-slate-300 dark:text-slate-700"}`} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          )}
        </section>

        {/* ── Live Metrics Grid ───────────────────────────── */}
        <section className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {liveStats.map((stat, i) => (
            <StatCard
              key={stat.label}
              label={stat.label}
              value={stat.value}
              icon={stat.icon}
              trend={stat.trend}
              className={`stagger-${(i % 6) + 1} animate-card-in border-white/20 bg-white/50 dark:bg-zinc-900/40 backdrop-blur-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
            />
          ))}
        </section>

        {/* ── High-Impact Action Queue ────────────────────── */}
        <section className="rounded-[2.5rem] border border-blue-500/20 bg-blue-500/5 dark:bg-blue-900/10 backdrop-blur-3xl mb-10 p-8 shadow-xl relative overflow-hidden text-left">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none" />
          <div className="mb-6 flex items-center justify-between gap-4 relative z-10">
            <div>
              <h2 className="font-display text-2xl font-black text-slate-900 dark:text-white tracking-tight">Action Queue</h2>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mt-1">Immediate signals needing response loops.</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/20 border border-blue-500/30 shadow-inner">
              <Sparkles className="h-6 w-6 text-blue-600 dark:text-blue-400 animate-pulse" />
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-3 relative z-10">
            {actionQueue.map((item, i) => (
              <Link
                key={item.label}
                href={item.href}
                className={`group rounded-2xl border border-white/30 dark:border-white/10 bg-white/60 dark:bg-black/30 p-6 transition-all duration-300 hover:scale-[1.02] hover:border-blue-500/40 hover:bg-white/80 dark:hover:bg-white/5 hover:shadow-xl hover:shadow-blue-500/5 text-left stagger-${i + 1} animate-card-in flex flex-col justify-between min-h-[130px] backdrop-blur-md`}
              >
                <div className="flex items-start justify-between w-full">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-500/20">
                    <item.icon className="h-5 w-5 text-blue-600 dark:text-blue-400 transition-transform duration-300 group-hover:rotate-6" />
                  </div>
                  <span className="font-display text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none drop-shadow-sm">{item.value}</span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-tight">{item.label}</p>
                  <p className="mt-1.5 text-xs font-black text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300 flex items-center gap-1.5 uppercase tracking-wider">
                    {item.cta} 
                    <span className="transition-transform duration-300 group-hover:translate-x-1.5">&rarr;</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Momentum & AI Recommendations ───────────────── */}
        <section className="mb-10 animate-rise-in">
          <MomentumGraph dates={momentumDates} />
        </section>

        <section className="mb-10 animate-rise-in">
          <AiMatchmaker />
        </section>

        {/* ── Activity Grids ────────────────────────────── */}
        <section className="grid gap-8 lg:grid-cols-2">
          {/* Recent Startups */}
          <Card className="p-8 text-left border-white/20 bg-white/50 dark:bg-zinc-900/40 backdrop-blur-3xl rounded-[2.5rem] shadow-xl relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight font-display flex items-center gap-2">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20"><Building2 className="h-5 w-5" /></div>
                Recent Startups
              </h2>
              <Link href="/dashboard/startups" className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors">
                View all &rarr;
              </Link>
            </div>
            <div className="space-y-4">
              {recentStartups.map((startup: any) => (
                <Link
                  key={startup.id}
                  href={`/dashboard/startups/${startup.id}`}
                  className="group block rounded-2xl border border-white/30 dark:border-white/10 bg-white/60 dark:bg-black/30 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/10 text-left backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">{startup.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-semibold flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-md bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 font-black text-indigo-700 dark:text-indigo-300 uppercase tracking-wider">
                          {startup.stage || "Pre-Seed"}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">•</span>
                        <span>{startup.member_count} members</span>
                        <span className="text-slate-300 dark:text-slate-700">•</span>
                        <span className="text-indigo-600 dark:text-indigo-400 font-bold">{startup.open_jobs_count} open jobs</span>
                      </p>
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-400 group-hover:bg-indigo-500 group-hover:text-white transition-all duration-300 group-hover:scale-110 shrink-0">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          {/* Recent Jobs */}
          <Card className="p-8 text-left border-white/20 bg-white/50 dark:bg-zinc-900/40 backdrop-blur-3xl rounded-[2.5rem] shadow-xl relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight font-display flex items-center gap-2">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"><Briefcase className="h-5 w-5" /></div>
                Recent Jobs
              </h2>
              <Link href="/dashboard/jobs" className="text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 transition-colors">
                View all &rarr;
              </Link>
            </div>
            <div className="space-y-4">
              {(recentJobs || []).length > 0 ? (recentJobs || []).map((job: any) => (
                <Link
                  key={job.id}
                  href={`/dashboard/jobs/${job.id}`}
                  className="group block rounded-2xl border border-white/30 dark:border-white/10 bg-white/60 dark:bg-black/30 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/10 text-left backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">{job.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-semibold flex items-center gap-2">
                        <span className="font-bold text-slate-700 dark:text-slate-300">{job.startup?.name || "Unknown Startup"}</span>
                        <span className="text-slate-300 dark:text-slate-700">•</span>
                        <span>{formatRelativeTime(job.created_at || "")}</span>
                      </p>
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-400 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300 group-hover:scale-110 shrink-0">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              )) : (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-zinc-700 bg-white/40 dark:bg-black/20 p-8 text-sm font-medium text-slate-500 text-center backdrop-blur-sm">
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
