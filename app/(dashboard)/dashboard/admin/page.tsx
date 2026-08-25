import { redirect } from "next/navigation";
import Link from "next/link";
import { Shield, Activity, CreditCard, Sliders, BookOpen, Terminal, FileText, LayoutDashboard, BarChart3, Cpu, Inbox } from "lucide-react";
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
          <h1 className="text-2xl font-bold text-white">Admin Access Required</h1>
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

  // Conditional Data Ingestion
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
      supabase.from("feature_flags").select("*").order("key"),
      supabase.from("startups").select("id, name, is_published, created_at").eq("is_published", false).order("created_at", { ascending: false }).limit(8),
      supabase.from("jobs").select("id, title, status, created_at").eq("status", "draft").order("created_at", { ascending: false }).limit(8),
      adminClient.from("verification_reviews").select("id, profile_id, status, evidence, created_at, profile:profiles(full_name, username)").eq("status", "pending").order("created_at", { ascending: true }).limit(10),
      adminClient.from("moderation_reports").select("id, target_type, target_id, reason, details, status, created_at, reporter:profiles(full_name, username)").in("status", ["open", "reviewing"]).order("created_at", { ascending: true }).limit(10),
      supabase.from("profiles").select("id, username, full_name, role, open_to_connect, billing_tier, created_at").order("created_at", { ascending: false }).limit(10),
    ]);

    featureFlags = flagsRes.data || [];
    pendingStartups = pendingStartupsRes.data || [];
    draftJobs = draftJobsRes.data || [];
    pendingVerification = pendingVerificationRes.data || [];
    openReports = openReportsRes.data || [];
    recentUsers = recentUsersRes.data || [];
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
      const { data } = await supabase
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

  // Active Tab Style helper
  const getTabStyle = (tab: string) => {
    return currentTab === tab
      ? "bg-blue-600 text-white shadow-md shadow-blue-600/15"
      : "text-muted-foreground hover:text-foreground hover:bg-white/5";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <header className="mb-8 text-left">
        <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary">
          <Shield className="h-3.5 w-3.5" /> Platform Administration
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-foreground sm:text-4xl">Platform Control Center</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Monitor platform health, manage operational queues, control billing access, review trust workflows, and audit administrator actions from one command surface.
        </p>
      </header>

      <nav className="mb-8 flex gap-1.5 overflow-x-auto border border-border/60 bg-muted/20 p-1.5 rounded-2xl max-w-max">
        <Link 
          href="/dashboard/admin?tab=overview" 
          className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-all ${getTabStyle("overview")}`}
        >
          <LayoutDashboard className="h-4 w-4" />
          Overview
        </Link>
        <Link 
          href="/dashboard/admin?tab=analytics" 
          className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-all ${getTabStyle("analytics")}`}
        >
          <BarChart3 className="h-4 w-4" />
          Analytics
        </Link>
        <Link 
          href="/dashboard/admin?tab=agents" 
          className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-all ${getTabStyle("agents")}`}
        >
          <Cpu className="h-4 w-4" />
          AI Agents
        </Link>
        <Link 
          href="/dashboard/admin?tab=monitor" 
          className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-all ${getTabStyle("monitor")}`}
        >
          <Activity className="h-4 w-4" />
          Live Monitor
        </Link>
        <Link 
          href="/dashboard/admin?tab=billing" 
          className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-all ${getTabStyle("billing")}`}
        >
          <CreditCard className="h-4 w-4" />
          Billing
        </Link>
        <Link 
          href="/dashboard/admin?tab=orchestrator" 
          className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-all ${getTabStyle("orchestrator")}`}
        >
          <Terminal className="h-4 w-4" />
          Orchestrator
        </Link>
        <Link 
          href="/dashboard/admin?tab=audit" 
          className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-all ${getTabStyle("audit")}`}
        >
          <FileText className="h-4 w-4" />
          Audit Ledger
        </Link>
        <Link 
          href="/dashboard/admin?tab=control" 
          className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-all ${getTabStyle("control")}`}
        >
          <Sliders className="h-4 w-4" />
          Controls
        </Link>
        <Link 
          href="/dashboard/admin?tab=security" 
          className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-all ${getTabStyle("security")}`}
        >
          <Shield className="h-4 w-4" />
          Security Guard
        </Link>
        <Link 
          href="/dashboard/admin?tab=blogs" 
          className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-all ${getTabStyle("blogs")}`}
        >
          <BookOpen className="h-4 w-4" />
          Publisher
        </Link>
        <Link 
          href="/dashboard/admin?tab=issues" 
          className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-all ${getTabStyle("issues")}`}
        >
          <Shield className="h-4 w-4" />
          Issues
        </Link>
        <Link
          href="/dashboard/admin?tab=contact"
          className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-all ${getTabStyle("contact")}`}
        >
          <Inbox className="h-4 w-4" />
          Contact Inbox
        </Link>
      </nav>

      <main className="space-y-6">
        {currentTab === "overview" && (
          <AdminOperationsOverview />
        )}

        {currentTab === "analytics" && (
          <AdminAnalyticsPanel />
        )}

        {currentTab === "agents" && (
          <AdminAgentsPanel />
        )}

        {currentTab === "monitor" && (
          <AdminLiveMonitor />
        )}

        {currentTab === "billing" && (
          <AdminSubscriptionManager
            initialUserQuery={userQuery}
            initialSearchedUsers={searchedUsers}
            initialEditingUser={editingUserProfile}
          />
        )}

        {currentTab === "orchestrator" && (
          <AdminTaskOrchestrator />
        )}

        {currentTab === "audit" && (
          <AdminAuditLedger />
        )}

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

        {currentTab === "security" && (
          <AdminSecurityPanel />
        )}

        {currentTab === "blogs" && (
          <section className="animate-rise-in rounded-lg border border-border/80 bg-card/90 p-6">
            <div className="mb-6 text-left">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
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
          <section className="animate-rise-in rounded-lg border border-border/80 bg-card/90 p-6">
            <AdminIssuesPanel issues={systemIssues} />
          </section>
        )}

        {currentTab === "contact" && <AdminContactInbox messages={contactMessages} />}
      </main>
    </div>
  );
}
