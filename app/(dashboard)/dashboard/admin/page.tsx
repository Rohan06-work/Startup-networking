import { redirect } from "next/navigation";
import { BookOpen } from "lucide-react";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { AdminLiveMonitor } from "../../../../components/dashboard/AdminLiveMonitor";
import { AdminSubscriptionManager } from "../../../../components/dashboard/AdminSubscriptionManager";
import { AdminControlCenter } from "../../../../components/dashboard/AdminControlCenter";
import { AdminBlogManager } from "../../../../components/dashboard/AdminBlogManager";
import { AdminTaskOrchestrator } from "../../../../components/dashboard/admin/AdminTaskOrchestrator";
import { AdminAuditLedger } from "../../../../components/dashboard/admin/AdminAuditLedger";
import { AdminOperationsOverview } from "../../../../components/dashboard/admin/AdminOperationsOverview";
import { AdminAnalyticsPanel } from "../../../../components/dashboard/admin/AdminAnalyticsPanel";
import { AdminAgentsPanel } from "../../../../components/dashboard/admin/AdminAgentsPanel";
import { AdminSecurityPanel } from "../../../../components/dashboard/admin/AdminSecurityPanel";
import { AdminIssuesPanel } from "../../../../components/dashboard/admin/AdminIssuesPanel";
import { AdminContactInbox, type ContactMessage } from "../../../../components/dashboard/admin/AdminContactInbox";
import { AdminShell } from "../../../../components/dashboard/admin/AdminShell";
import { AdminEcosystemManager } from "../../../../components/dashboard/admin/AdminEcosystemManager";
import { AdminCommunityManager } from "../../../../components/dashboard/admin/AdminCommunityManager";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const normalizeEmail = (value: string) => {
    const normalized = value.trim().toLowerCase();
    const [local, domain] = normalized.split("@");
    if (!local || !domain) return normalized;
    if (domain === "gmail.com" || domain === "googlemail.com") {
      const localNoPlus = local.split("+")[0].replace(/\./g, "");
      return `${localNoPlus}@gmail.com`;
    }
    return normalized;
  };

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => normalizeEmail(email))
    .filter(Boolean);
  const currentEmail = normalizeEmail(user.email || "");
  const isAdmin = adminEmails.length > 0 && adminEmails.includes(currentEmail);

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6">
          <h1 className="text-2xl font-bold text-foreground">Admin Access Required</h1>
          <p className="text-sm text-muted-foreground mt-3">
            Your account is not in <code>ADMIN_EMAILS</code>. Add your email to enable admin monitoring.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">Signed in as: <code>{user.email}</code></p>
        </div>
      </div>
    );
  }

  const adminClient = (await createAdminClient()) as any;
  const params = await searchParams;
  const currentTab = typeof params.tab === "string" ? params.tab : "overview";
  const userQuery = typeof params.user_query === "string" ? params.user_query : "";
  const editUserId = typeof params.edit_user_id === "string" ? params.edit_user_id : "";

  // Lightweight global badge counts for the admin shell sidebar
  const [
    pendingStartupsCountRes,
    openReportsCountRes,
    pendingVerificationCountRes,
    openIssuesCountRes,
    unreadContactsCountRes,
  ] = await Promise.all([
    adminClient.from("startups").select("id", { count: "exact", head: true }).eq("is_published", false),
    adminClient.from("moderation_reports").select("id", { count: "exact", head: true }).in("status", ["open", "reviewing"]),
    adminClient.from("verification_reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
    adminClient.from("system_issues").select("id", { count: "exact", head: true }).eq("status", "open"),
    adminClient.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);

  const pendingBacklog =
    (pendingStartupsCountRes.count ?? 0) +
    (openReportsCountRes.count ?? 0) +
    (pendingVerificationCountRes.count ?? 0);

  // Conditional Data Ingestion per active Admin Section
  let searchedUsers: any[] = [];
  let editingUserProfile: any = null;
  let featureFlags: any[] = [];
  let pendingStartups: any[] = [];
  let draftJobs: any[] = [];
  let pendingVerification: any[] = [];
  let openReports: any[] = [];
  let recentUsers: any[] = [];
  let dbBlogs: any[] = [];
  let systemIssues: any[] = [];
  let contactMessages: ContactMessage[] = [];

  // Ecosystem Manager datasets
  let allStartups: any[] = [];
  let allJobs: any[] = [];
  let allBounties: any[] = [];
  let allPartnerships: any[] = [];
  let allTrials: any[] = [];

  // Community Manager datasets
  let allReviews: any[] = [];
  let allEvents: any[] = [];
  let allLaunches: any[] = [];

  if (currentTab === "billing") {
    if (userQuery) {
      const { data } = await supabase
        .from("profiles")
        .select("id, username, full_name, role, open_to_connect, billing_tier, subscription_status, stripe_customer_id, stripe_subscription_id, created_at")
        .or(`username.ilike.%${userQuery}%,full_name.ilike.%${userQuery}%`)
        .limit(10);
      searchedUsers = data || [];
    }

    if (editUserId) {
      const { data } = await supabase
        .from("profiles")
        .select("id, username, full_name, billing_tier, subscription_status, stripe_customer_id, stripe_subscription_id")
        .eq("id", editUserId)
        .maybeSingle();
      editingUserProfile = data;
    }
  } else if (currentTab === "control") {
    const [
      flagsRes,
      pendingStartupsRes,
      draftJobsRes,
      pendingVerificationRes,
      openReportsRes,
      recentUsersRes,
    ] = await Promise.all([
      adminClient.from("feature_flags").select("*").order("key"),
      adminClient.from("startups").select("id, name, is_published, created_at").eq("is_published", false).order("created_at", { ascending: false }).limit(12),
      adminClient.from("jobs").select("id, title, status, created_at").eq("status", "draft").order("created_at", { ascending: false }).limit(12),
      adminClient.from("verification_reviews").select("id, profile_id, status, evidence, created_at, profile:profiles(full_name, username)").eq("status", "pending").order("created_at", { ascending: true }).limit(15),
      adminClient.from("moderation_reports").select("id, target_type, target_id, reason, details, status, created_at, reporter:profiles(full_name, username)").in("status", ["open", "reviewing"]).order("created_at", { ascending: true }).limit(15),
      adminClient.from("profiles").select("id, username, full_name, role, open_to_connect, billing_tier, created_at").order("created_at", { ascending: false }).limit(50),
    ]);

    featureFlags = flagsRes.data || [];
    pendingStartups = pendingStartupsRes.data || [];
    draftJobs = draftJobsRes.data || [];
    pendingVerification = pendingVerificationRes.data || [];
    openReports = openReportsRes.data || [];
    recentUsers = recentUsersRes.data || [];
  } else if (currentTab === "ecosystem") {
    const [startupsRes, jobsRes, bountiesRes, partnershipsRes, trialsRes] = await Promise.all([
      adminClient
        .from("startups")
        .select("id, name, stage, industry, is_published, created_at")
        .order("created_at", { ascending: false })
        .limit(60),
      adminClient
        .from("jobs")
        .select("id, title, status, created_at, startup:startups(name)")
        .order("created_at", { ascending: false })
        .limit(60),
      adminClient
        .from("bounties")
        .select("id, title, reward_amount, reward_currency, track, status, created_at, startup:startups(name)")
        .order("created_at", { ascending: false })
        .limit(60),
      adminClient
        .from("startup_partnerships")
        .select("id, title, collaboration_type, status, created_at, initiator_startup:startups!initiator_startup_id(name), partner_startup:startups!partner_startup_id(name)")
        .order("created_at", { ascending: false })
        .limit(60),
      adminClient
        .from("cofounder_trials")
        .select("id, project_name, project_description, status, created_at")
        .order("created_at", { ascending: false })
        .limit(60),
    ]);

    allStartups = startupsRes.data || [];
    allJobs = jobsRes.data || [];
    allBounties = bountiesRes.data || [];
    allPartnerships = partnershipsRes.data || [];
    allTrials = trialsRes.data || [];
  } else if (currentTab === "community") {
    const [reviewsRes, eventsRes, launchesRes] = await Promise.all([
      adminClient
        .from("platform_reviews")
        .select("id, rating, quote, metric_label, company_name, is_published, created_at, author:profiles(full_name, username)")
        .order("created_at", { ascending: false })
        .limit(60),
      adminClient
        .from("events")
        .select("id, title, format, event_type, status, starts_at")
        .order("starts_at", { ascending: false })
        .limit(60),
      adminClient
        .from("launches")
        .select("id, title, tagline, votes_count, created_at, startup:startups(name)")
        .order("created_at", { ascending: false })
        .limit(60),
    ]);

    allReviews = reviewsRes.data || [];
    allEvents = eventsRes.data || [];
    allLaunches = launchesRes.data || [];
  } else if (currentTab === "blogs") {
    try {
      const { data } = await supabase
        .from("blogs")
        .select("id, title, category, author, created_at, excerpt, content, read_time")
        .order("created_at", { ascending: false });
      dbBlogs = data || [];
    } catch (err) {
      console.warn("Blogs table read error:", err);
    }
  } else if (currentTab === "issues") {
    try {
      const { data } = await adminClient
        .from("system_issues")
        .select("*")
        .order("created_at", { ascending: false });
      systemIssues = data || [];
    } catch (err) {
      console.warn("System issues read error:", err);
    }
  } else if (currentTab === "contact") {
    try {
      const { data } = await adminClient
        .from("contact_messages")
        .select("id, name, email, subject, message, status, created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      contactMessages = (data || []) as ContactMessage[];
    } catch (err) {
      console.warn("Contact messages table read error:", err);
    }
  }

  return (
    <AdminShell
      currentTab={currentTab}
      counts={{
        pendingBacklog: pendingBacklog > 0 ? pendingBacklog : undefined,
        openIssues: (openIssuesCountRes.count ?? 0) > 0 ? openIssuesCountRes.count ?? 0 : undefined,
        unreadContacts: (unreadContactsCountRes.count ?? 0) > 0 ? unreadContactsCountRes.count ?? 0 : undefined,
      }}
    >
      {currentTab === "overview" && <AdminOperationsOverview />}

      {currentTab === "analytics" && <AdminAnalyticsPanel />}

      {currentTab === "agents" && <AdminAgentsPanel />}

      {currentTab === "monitor" && <AdminLiveMonitor />}

      {currentTab === "billing" && (
        <AdminSubscriptionManager
          initialUserQuery={userQuery}
          initialSearchedUsers={searchedUsers}
          initialEditingUser={editingUserProfile}
        />
      )}

      {currentTab === "orchestrator" && <AdminTaskOrchestrator />}

      {currentTab === "audit" && <AdminAuditLedger />}

      {currentTab === "control" && (
        <AdminControlCenter
          featureFlags={featureFlags}
          pendingStartups={pendingStartups}
          draftJobs={draftJobs}
          pendingVerification={pendingVerification}
          openReports={openReports}
          recentUsers={recentUsers}
        />
      )}

      {currentTab === "ecosystem" && (
        <AdminEcosystemManager
          startups={allStartups}
          jobs={allJobs}
          bounties={allBounties}
          partnerships={allPartnerships}
          trials={allTrials}
        />
      )}

      {currentTab === "community" && (
        <AdminCommunityManager
          reviews={allReviews}
          events={allEvents}
          launches={allLaunches}
        />
      )}

      {currentTab === "security" && <AdminSecurityPanel />}

      {currentTab === "blogs" && (
        <section className="rounded-2xl border border-border/80 bg-card p-6">
          <div className="mb-6 text-left">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Blog Control Panel
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Post, update, and manage your dynamic platform blogs manually or using the AI Drafting Assistant.
            </p>
          </div>
          <AdminBlogManager initialBlogs={dbBlogs} />
        </section>
      )}

      {currentTab === "issues" && (
        <section className="rounded-2xl border border-border/80 bg-card p-6">
          <AdminIssuesPanel issues={systemIssues} />
        </section>
      )}

      {currentTab === "contact" && <AdminContactInbox messages={contactMessages} />}
    </AdminShell>
  );
}
