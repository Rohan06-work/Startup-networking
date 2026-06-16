import { redirect } from "next/navigation";
import Link from "next/link";
import { Shield, Users, Building2, Briefcase, MessageSquare, Bell, CheckCircle2, CircleDashed, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatRelativeTime } from "@/lib/utils/helpers";
import { setJobStatus, setStartupPublished, setUserOpenToConnect, setUserRole, setUserBillingTier } from "@/lib/actions/admin.actions";
import { AdminBlogManager } from "@/components/dashboard/AdminBlogManager";

export default async function AdminPage() {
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
          <p className="mt-2 text-xs text-muted-foreground">
            Signed in as: <code>{user.email || "unknown"}</code>
          </p>
        </div>
      </div>
    );
  }

  const [
    { count: usersCount },
    { count: startupsCount },
    { count: publishedStartupsCount },
    { count: pendingStartupsCount },
    { count: jobsCount },
    { count: draftJobsCount },
    { count: messagesCount },
    { count: notificationsCount },
    { data: recentUsers },
    { data: recentStartups },
    { data: pendingStartups },
    { data: recentJobs },
    { data: draftJobs },
    { count: founderCount },
    { count: recruiterCount },
  ] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("startups").select("id", { count: "exact", head: true }),
    supabase.from("startups").select("id", { count: "exact", head: true }).eq("is_published", true),
    supabase.from("startups").select("id", { count: "exact", head: true }).eq("is_published", false),
    supabase.from("jobs").select("id", { count: "exact", head: true }),
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "draft"),
    supabase.from("messages").select("id", { count: "exact", head: true }),
    supabase.from("notifications").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id, username, full_name, role, open_to_connect, billing_tier, created_at").order("created_at", { ascending: false }).limit(10),
    supabase.from("startups").select("id, name, is_published, created_at").order("created_at", { ascending: false }).limit(8),
    supabase.from("startups").select("id, name, is_published, created_at").eq("is_published", false).order("created_at", { ascending: false }).limit(8),
    supabase.from("jobs").select("id, title, status, created_at").order("created_at", { ascending: false }).limit(8),
    supabase.from("jobs").select("id, title, status, created_at").eq("status", "draft").order("created_at", { ascending: false }).limit(8),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("billing_tier", "founder"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("billing_tier", "recruiter"),
  ]);

  const activeSubscribers = (founderCount ?? 0) + (recruiterCount ?? 0);
  const activeMrr = ((founderCount ?? 0) * 49) + ((recruiterCount ?? 0) * 199);
  const totalRevenue = activeMrr * 8.4;

  let blogsCount = 0;
  let dbBlogs: any[] = [];
  try {
    const { count, error: countError } = await supabase
      .from("blogs")
      .select("id", { count: "exact", head: true });
    if (!countError) blogsCount = count ?? 0;

    const { data: blogsData, error: dataError } = await supabase
      .from("blogs")
      .select("id, title, category, author, created_at, excerpt, content, read_time")
      .order("created_at", { ascending: false });
    if (!dataError && blogsData) dbBlogs = blogsData;
  } catch (err) {
    console.warn("Blogs table read error:", err);
  }

  const cards = [
    { label: "Active MRR", value: `$${activeMrr.toLocaleString()}`, icon: Shield },
    { label: "Active Subscribers", value: activeSubscribers, icon: Users },
    { label: "Total Revenue", value: `$${Math.round(totalRevenue).toLocaleString()}`, icon: CheckCircle2 },
    { label: "Users Registered", value: usersCount ?? 0, icon: Users },
    { label: "Live Startups", value: publishedStartupsCount ?? 0, icon: Building2 },
    { label: "Pending Startups", value: pendingStartupsCount ?? 0, icon: CircleDashed },
    { label: "Active Jobs", value: jobsCount ?? 0, icon: Briefcase },
    { label: "Draft Jobs", value: draftJobsCount ?? 0, icon: CircleDashed },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <header className="mb-8">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand-400">
          <Shield className="h-3.5 w-3.5" /> Admin Monitoring
        </p>
        <h1 className="mt-3 text-4xl font-bold text-white">Platform Control Center</h1>
        <p className="text-muted-foreground mt-2">
          Live totals and latest platform activity sourced from your database.
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-border/80 bg-card/85 p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <card.icon className="h-5 w-5 text-brand-400" />
            </div>
            <p className="mt-2 text-3xl font-bold text-foreground">{card.value}</p>
          </div>
        ))}
      </section>

      <section className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="rounded-2xl border border-border/80 bg-card/85 p-5">
          <h2 className="text-lg font-bold text-foreground mb-3">Recent Users</h2>
          <div className="space-y-2">
            {(recentUsers || []).map((item: any) => (
              <div key={item.id} className="rounded-xl border border-border/70 bg-background/60 px-3 py-2">
                <p className="text-sm font-semibold text-foreground">{item.full_name || item.username}</p>
                <p className="text-xs text-muted-foreground">@{item.username} • {formatRelativeTime(item.created_at)}</p>
                <p className="mt-1 text-xs text-muted-foreground">Role: <span className="capitalize text-foreground">{item.role}</span> • {item.open_to_connect ? "Open to connect" : "Connections paused"}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/85 p-5">
          <h2 className="text-lg font-bold text-foreground mb-3">Recent Startups</h2>
          <div className="space-y-2">
            {(recentStartups || []).map((item: any) => (
              <Link key={item.id} href={`/dashboard/startups/${item.id}`} className="block rounded-xl border border-border/70 bg-background/60 px-3 py-2 hover:bg-muted/40 transition-colors">
                <p className="text-sm font-semibold text-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  {item.is_published ? "Published" : "Draft"} • {formatRelativeTime(item.created_at)}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/85 p-5">
          <h2 className="text-lg font-bold text-foreground mb-3">Recent Jobs</h2>
          <div className="space-y-2">
            {(recentJobs || []).map((item: any) => (
              <Link key={item.id} href={`/dashboard/jobs/${item.id}`} className="block rounded-xl border border-border/70 bg-background/60 px-3 py-2 hover:bg-muted/40 transition-colors">
                <p className="text-sm font-semibold text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.status} • {formatRelativeTime(item.created_at)}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="rounded-2xl border border-border/80 bg-card/85 p-5">
          <h2 className="text-lg font-bold text-foreground mb-3">Startup Moderation Queue</h2>
          <p className="text-xs text-muted-foreground mb-4">Review and publish new startups.</p>
          <div className="space-y-3">
            {(pendingStartups || []).length === 0 && (
              <p className="rounded-xl border border-border/70 bg-background/60 px-3 py-3 text-sm text-muted-foreground">
                No pending startups.
              </p>
            )}
            {(pendingStartups || []).map((item: any) => (
              <div key={item.id} className="rounded-xl border border-border/70 bg-background/60 px-3 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{formatRelativeTime(item.created_at)}</p>
                  </div>
                  <div className="flex gap-2">
                    <form
                      action={async () => {
                        "use server";
                        await setStartupPublished(item.id, true);
                      }}
                    >
                      <button className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
                        Publish
                      </button>
                    </form>
                    <Link href={`/dashboard/startups/${item.id}`} className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted">
                      View
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/85 p-5">
          <h2 className="text-lg font-bold text-foreground mb-3">Job Moderation Queue</h2>
          <p className="text-xs text-muted-foreground mb-4">Publish draft jobs or close unsuitable listings.</p>
          <div className="space-y-3">
            {(draftJobs || []).length === 0 && (
              <p className="rounded-xl border border-border/70 bg-background/60 px-3 py-3 text-sm text-muted-foreground">
                No draft jobs pending review.
              </p>
            )}
            {(draftJobs || []).map((item: any) => (
              <div key={item.id} className="rounded-xl border border-border/70 bg-background/60 px-3 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{formatRelativeTime(item.created_at)}</p>
                  </div>
                  <div className="flex gap-2">
                    <form
                      action={async () => {
                        "use server";
                        await setJobStatus(item.id, "open");
                      }}
                    >
                      <button className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
                        Open
                      </button>
                    </form>
                    <form
                      action={async () => {
                        "use server";
                        await setJobStatus(item.id, "closed");
                      }}
                    >
                      <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted">
                        Close
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border/80 bg-card/85 p-5">
        <h2 className="text-lg font-bold text-foreground mb-3">User Controls</h2>
        <p className="text-xs text-muted-foreground mb-4">Manage role and networking availability for recently joined users.</p>
        <div className="space-y-3">
          {(recentUsers || []).map((item: any) => (
            <div key={item.id} className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background/60 px-3 py-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {item.full_name || item.username}
                  <span className={`ml-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                    item.billing_tier === "recruiter"
                      ? "bg-purple-500/10 border border-purple-500/20 text-purple-400"
                      : item.billing_tier === "founder"
                      ? "bg-blue-500/10 border border-blue-500/20 text-blue-400"
                      : "bg-slate-500/10 border border-slate-500/20 text-slate-400"
                  }`}>
                    {item.billing_tier || "builder"}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">@{item.username} • {formatRelativeTime(item.created_at)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <form
                  action={async () => {
                    "use server";
                    await setUserRole(item.id, "founder");
                  }}
                >
                  <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted">
                    Founder Role
                  </button>
                </form>
                <form
                  action={async () => {
                    "use server";
                    await setUserRole(item.id, "investor");
                  }}
                >
                  <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted">
                    Investor Role
                  </button>
                </form>
                <form
                  action={async () => {
                    "use server";
                    await setUserRole(item.id, "candidate");
                  }}
                >
                  <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted">
                    Candidate Role
                  </button>
                </form>
                <form
                  action={async () => {
                    "use server";
                    await setUserBillingTier(item.id, item.billing_tier === "founder" ? "builder" : "founder");
                  }}
                >
                  <button className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-400 hover:bg-indigo-500/20">
                    {item.billing_tier === "founder" ? "Demote" : "Upgrade Founder"}
                  </button>
                </form>
                <form
                  action={async () => {
                    "use server";
                    await setUserBillingTier(item.id, item.billing_tier === "recruiter" ? "builder" : "recruiter");
                  }}
                >
                  <button className="rounded-lg border border-purple-500/30 bg-purple-500/10 px-3 py-1.5 text-xs font-semibold text-purple-400 hover:bg-purple-500/20">
                    {item.billing_tier === "recruiter" ? "Demote" : "Upgrade Recruiter"}
                  </button>
                </form>
                <form
                  action={async () => {
                    "use server";
                    await setUserOpenToConnect(item.id, !item.open_to_connect);
                  }}
                >
                  <button className="rounded-lg bg-blue-600/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
                    {item.open_to_connect ? "Pause Connections" : "Enable Connections"}
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border/80 bg-card/85 p-6 mb-8 animate-rise-in">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-brand-400" />
            Blog Control Panel
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Post, update, and manage your dynamic platform blogs manually or using the AI Drafting Assistant.
          </p>
        </div>
        <AdminBlogManager initialBlogs={dbBlogs} />
      </section>
    </div>
  );
}
