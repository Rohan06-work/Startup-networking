import {
  Bell,
  MessageSquare,
  Sparkles,
  UserRoundPlus,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { startupRepository } from "@/src/config/dependencies";
import { AiMatchmaker } from "@/components/dashboard/AiMatchmaker";
import { MomentumGraph } from "@/components/dashboard/MomentumGraph";
import { getProfileMomentum } from "@/lib/actions/ai.actions";
import { generateMatchSuggestionNotification } from "@/lib/actions/notification.actions";
import { CheckoutSuccessHandler } from "@/components/dashboard/CheckoutSuccessHandler";
import { DashboardInteractiveShell } from "@/components/dashboard/DashboardInteractiveShell";
import { scoreApplications } from "@/lib/actions/recruiting.actions";
import { AccountAnalyticsCard } from "@/components/dashboard/AccountAnalyticsCard";
import { prioritizeDashboardActions } from "@/lib/dashboard/action-priorities";
import { GamifiedMilestoneRoadmap } from "@/components/dashboard/GamifiedMilestoneRoadmap";
import { AnalyticsBentoGrid } from "@/components/dashboard/AnalyticsBentoGrid";
import { DashboardActionCenter } from "@/components/dashboard/DashboardActionCenter";
import { LiveEngagementSidebar } from "@/components/dashboard/LiveEngagementSidebar";
import { DashboardWelcomeHeader } from "@/components/dashboard/DashboardWelcomeHeader";
import { DashboardRecentActivity } from "@/components/dashboard/DashboardRecentActivity";
import { DashboardActionQueue } from "@/components/dashboard/DashboardActionQueue";
import { DashboardOperatingLoops } from "@/components/dashboard/DashboardOperatingLoops";
import type { LiveStatItem } from "@/components/dashboard/DashboardLiveMetricsGrid";
import { getProfileCompletion } from "@/lib/launch/policies";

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
    { data: unreadMessages },
    { data: recentStartups },
    { data: recentJobs },
    { data: myStartups },
    { count: profileViewsCount },
    { count: myTagsCount },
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
    supabase
      .from("messages")
      .select("id, thread_id, sender_id, read_at, thread_participants!inner(profile_id)")
      .eq("thread_participants.profile_id", profile.id)
      .neq("sender_id", profile.id)
      .is("read_at", null),
    startupRepository.getStartups({ limit: 5 }),
    supabase
      .from("jobs")
      .select("id, title, created_at, startup:startups(id, name)")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("startups")
      .select("id, name")
      .eq("owner_id", profile.id),
    (supabase as any)
      .from("profile_views")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", profile.id),
    supabase
      .from("profile_tags")
      .select("tag_id", { count: "exact", head: true })
      .eq("profile_id", profile.id),
  ]);

  const profileCompletionScore = getProfileCompletion({
    role: profile.role,
    onboarding_goal: (profile as any).onboarding_goal ?? null,
    bio: profile.bio,
    location: profile.location,
    avatar_url: profile.avatar_url,
    linkedin_url: profile.linkedin_url,
    github_url: (profile as any).github_url ?? null,
    website: profile.website,
    tagsCount: myTagsCount ?? 0,
    startupCount: myStartups?.length ?? 0,
  }).percent;
  const billingTier = (profile as any).billing_tier || "builder";
  const myStartupIds = (myStartups ?? []).map((s: any) => s.id);

  let recentApplications: any[] = [];
  let openJobsForMyStartupsCount = 0;
  let totalSourcedCount = 0;

  if (myStartupIds.length > 0) {
    const [{ data: myJobs }, { count: pipelineCount }] = await Promise.all([
      supabase
        .from("jobs")
        .select("id, title")
        .in("startup_id", myStartupIds)
        .eq("status", "open"),
      supabase
        .from("candidate_pipeline")
        .select("id", { count: "exact", head: true })
        .in("startup_id", myStartupIds),
    ]);

    openJobsForMyStartupsCount = myJobs?.length || 0;
    const myJobIds = (myJobs ?? []).map((j: any) => j.id);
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
  let liveStats: LiveStatItem[] = [];
  if (billingTier === "founder") {
    liveStats = [
      { label: "My Open Roles", value: openJobsForMyStartupsCount, icon: "briefcase" },
      { label: "Awaiting Review", value: recentApplications.length, icon: "sparkles" },
      { label: "Pipeline Size", value: totalSourcedCount, icon: "users" },
      { label: "My Active Network", value: acceptedConnectionsCount ?? 0, icon: "users" },
      { label: "Unread Messages", value: unreadMessages?.length ?? 0, icon: "message" },
    ];
  } else if (billingTier === "recruiter") {
    liveStats = [
      { label: "Startups Sourced For", value: myStartups?.length ?? 0, icon: "building" },
      { label: "Candidates in Pipeline", value: totalSourcedCount, icon: "users" },
      { label: "Ecosystem Open Roles", value: jobsCount ?? 0, icon: "briefcase" },
      { label: "Skills Tagged", value: skillsCount ?? 0, icon: "sparkles" },
      { label: "My Active Network", value: acceptedConnectionsCount ?? 0, icon: "users" },
      { label: "Unread Messages", value: unreadMessages?.length ?? 0, icon: "message" },
    ];
  } else {
    // builder
    liveStats = [
      { label: "Founders Registered", value: foundersCount ?? 0, icon: "users" },
      { label: "Live Startups Launched", value: startupsCount ?? 0, icon: "building" },
      { label: "Open Roles", value: jobsCount ?? 0, icon: "briefcase" },
      { label: "Skills Tagged", value: skillsCount ?? 0, icon: "sparkles" },
      { label: "My Active Network", value: acceptedConnectionsCount ?? 0, icon: "users" },
      { label: "Unread Messages", value: unreadMessages?.length ?? 0, icon: "message" },
    ];
  }

  const strongestMetric = liveStats.reduce(
    (max, curr) => (typeof curr.value === "number" && curr.value > (typeof max.value === "number" ? max.value : 0) ? curr : max),
    liveStats[0] || { label: "Active Network", value: acceptedConnectionsCount ?? 0 }
  );

  const actionDefinitions = {
    connections: {
      label: "Connection requests",
      detail: "People waiting for your response",
      value: String(pendingConnectionRequestsCount ?? 0),
      href: "/dashboard/connections",
      icon: UserRoundPlus,
      cta: "Review requests",
    },
    notifications: {
      label: "Unread notifications",
      detail: "New activity across your network",
      value: String(unreadNotificationsCount ?? 0),
      href: "/dashboard/notifications",
      icon: Bell,
      cta: "Open notifications",
    },
    messages: {
      label: "Unread messages",
      detail: "Conversations waiting for a reply",
      value: String(unreadMessages?.length ?? 0),
      href: "/dashboard/messages",
      icon: MessageSquare,
      cta: "Open messages",
    },
    profile: {
      label: "Profile readiness",
      detail: "A complete profile improves matching",
      value: `${profileCompletionScore}%`,
      href: "/dashboard/settings",
      icon: Sparkles,
      cta: "Complete profile",
    },
  };

  const actionQueue = prioritizeDashboardActions({
    pendingConnections: pendingConnectionRequestsCount ?? 0,
    unreadNotifications: unreadNotificationsCount ?? 0,
    unreadMessages: unreadMessages?.length ?? 0,
    profileCompletionScore,
  }).map(({ id }) => actionDefinitions[id]);

  const currentHour = new Date().getHours();
  const timeGreeting = currentHour < 12 ? "Good morning" : currentHour < 18 ? "Good afternoon" : "Good evening";
  const todayDateFormatted = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(new Date());

  const computedMomentumScore = Math.min(
    100,
    Math.round(
      (momentumDates?.length ?? 0) * 6 +
        (acceptedConnectionsCount ?? 0) * 4 +
        profileCompletionScore * 0.4,
    ),
  );

  return (
    <DashboardInteractiveShell>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 animate-rise-in relative">
        <CheckoutSuccessHandler />

        <DashboardWelcomeHeader
          profile={profile}
          billingTier={billingTier}
          isAdmin={isAdmin}
          timeGreeting={timeGreeting}
          todayDateFormatted={todayDateFormatted}
          startupsCount={startupsCount ?? 0}
        />

        {/* ── 1. Consolidated Telemetry Bento Grid ── */}
        <section className="mb-8">
          <AnalyticsBentoGrid
            stats={{
              viewsCount: profileViewsCount ?? 0,
              momentumScore: computedMomentumScore,
              connectionsCount: acceptedConnectionsCount ?? 0,
              activeApplicationsCount: recentApplications.length,
            }}
          />
        </section>

        {/* ── 2. Role-Adaptive Primary Workspace ── */}
        <section className="mb-8 grid gap-6 lg:grid-cols-[1.45fr_0.55fr] items-start">
          <div className="space-y-6">
            {profile.role === "candidate" ? (
              <>
                <AiMatchmaker />
                <DashboardOperatingLoops
                  billingTier={billingTier}
                  strongestMetric={strongestMetric}
                />
              </>
            ) : (
              <>
                <DashboardActionCenter
                  userRole={profile.role}
                  initialApplicants={recentApplications.map((app) => ({
                    id: app.id,
                    name: app.applicant?.full_name || app.applicant?.username,
                    avatarUrl: app.applicant?.avatar_url,
                    role: app.applicant?.role || "Developer",
                    matchScore: app.matchScore || 85,
                    jobTitle: app.job?.title || "Founding Engineer",
                    appliedDate: "Recent",
                  }))}
                />
                <DashboardOperatingLoops
                  billingTier={billingTier}
                  strongestMetric={strongestMetric}
                />
              </>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            <DashboardActionQueue actionQueue={actionQueue} />
            <LiveEngagementSidebar
              items={[
                ...(recentStartups ?? []).slice(0, 2).map((s: any) => ({
                  id: `startup-${s.id}`,
                  title: s.name,
                  type: s.industry || "Registered Startup",
                  time: s.stage ? `Stage: ${s.stage}` : "Published Venture",
                  badge: "Venture",
                  actionLabel: "Inspect Startup",
                  href: `/dashboard/startups/${s.id}`,
                })),
                ...(recentJobs ?? []).slice(0, 2).map((j: any) => ({
                  id: `job-${j.id}`,
                  title: j.title,
                  type: j.startup?.name || "Open Role",
                  time: "Hiring Now",
                  badge: "Role",
                  actionLabel: "View Role",
                  href: `/dashboard/jobs/${j.id}`,
                })),
              ]}
            />
          </div>
        </section>

        {/* ── 3. Readiness Track (shown prominently until 100% ready) ── */}
        {profileCompletionScore < 100 && (
          <section className="mb-8">
            <GamifiedMilestoneRoadmap
              profile={profile}
              startupsCount={myStartups?.length ?? 0}
              connectionsCount={acceptedConnectionsCount ?? 0}
              applicationsCount={recentApplications.length}
            />
          </section>
        )}

        {/* ── 4. AI Matchmaker (for founders/investors) & Activity Analytics ── */}
        {profile.role !== "candidate" && (
          <section className="mb-8 animate-rise-in">
            <AiMatchmaker />
          </section>
        )}

        <section className="mb-8 grid gap-6 lg:grid-cols-2 items-start animate-rise-in">
          <MomentumGraph dates={momentumDates} />
          <AccountAnalyticsCard userId={profile.id} />
        </section>

        <DashboardRecentActivity
          recentStartups={recentStartups}
          recentJobs={recentJobs || []}
        />
      </div>
    </DashboardInteractiveShell>
  );
}
