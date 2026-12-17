"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CreditCard,
  FileText,
  Flag,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Terminal,
  Users,
  BarChart3,
  Cpu,
} from "lucide-react";
import {
  getTelemetryIssues,
  getTelemetryMetrics,
  getRecentPlatformActivity,
  type TelemetryIssue,
} from "@/lib/actions/adminMonitor.actions";
import {
  countIncidentsBySeverity,
  type AdminTelemetryMetrics,
} from "@/lib/admin/telemetry";
import { Avatar } from "@/components/shared/Avatar";
import { Clock } from "lucide-react";

const initialMetrics: AdminTelemetryMetrics = {
  usersCount: 0,
  activeSubscribers: 0,
  failedBilling: 0,
  failedAutopilot: 0,
  activeReports: 0,
  pendingVerification: 0,
  pendingStartups: 0,
  draftJobs: 0,
  auditEvents24h: 0,
  analyticsEvents24h: 0,
  dbLatencyMs: 0,
  cacheHitRate: 0,
  apiSuccessRate: 0,
  systemLoad: 0,
  memoryMb: 0,
  queueDepth: 0,
  healthScore: 100,
  status: "healthy",
  generatedAt: new Date(0).toISOString(),
};

function statusClass(status: AdminTelemetryMetrics["status"]) {
  if (status === "critical") return "border-red-500/30 bg-red-500/10 text-red-500";
  if (status === "degraded") return "border-amber-500/30 bg-amber-500/10 text-amber-600";
  return "border-emerald-500/30 bg-emerald-500/10 text-emerald-600";
}

function formatSyncTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime()) || date.getTime() === 0) return "Waiting for sync";
  return `Synced ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
}

export function AdminOperationsOverview() {
  const [metrics, setMetrics] = useState<AdminTelemetryMetrics>(initialMetrics);
  const [issues, setIssues] = useState<TelemetryIssue[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const [metricResult, issueResult, activityResult] = await Promise.all([
        getTelemetryMetrics(),
        getTelemetryIssues(),
        getRecentPlatformActivity(),
      ]);

      if (metricResult.data) setMetrics(metricResult.data);
      if (issueResult.data) setIssues(issueResult.data);
      if (activityResult.data) setActivity(activityResult.data);
      
      if (metricResult.error || issueResult.error || activityResult.error) {
        setError(metricResult.error || issueResult.error || activityResult.error || "Unable to load admin telemetry");
      }
    } catch {
      setError("Unable to load admin telemetry");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    refresh();
    const timer = window.setInterval(() => refresh(true), 20000);
    return () => window.clearInterval(timer);
  }, []);

  const incidentCounts = useMemo(() => countIncidentsBySeverity(issues), [issues]);

  const backlogItems = [
    { label: "Billing failures", value: metrics.failedBilling, href: "/dashboard/admin?tab=billing", icon: CreditCard },
    { label: "Autopilot failures", value: metrics.failedAutopilot, href: "/dashboard/admin?tab=monitor", icon: Activity },
    { label: "Trust reports", value: metrics.activeReports, href: "/dashboard/admin?tab=control", icon: Flag },
    { label: "Verification reviews", value: metrics.pendingVerification, href: "/dashboard/admin?tab=control", icon: ShieldCheck },
    { label: "Startup approvals", value: metrics.pendingStartups, href: "/dashboard/admin?tab=control", icon: Users },
    { label: "Job drafts", value: metrics.draftJobs, href: "/dashboard/admin?tab=control", icon: FileText },
  ];

  const workspaces = [
    { label: "Ventures, Bounties & Trials", href: "/dashboard/admin?tab=ecosystem", icon: Users, detail: "Manage all startups, jobs, bounties, partnerships, and trial sandboxes" },
    { label: "Reviews, Events & Launches", href: "/dashboard/admin?tab=community", icon: BookOpen, detail: "Moderate organic landing reviews, community events, and launches" },
    { label: "Users, Flags & Trust", href: "/dashboard/admin?tab=control", icon: Sliders, detail: "Register feature flags, inspect users, review verifications" },
    { label: "AI Agents Console", href: "/dashboard/admin?tab=agents", icon: Cpu, detail: "NL database queries, Poseidon, Aegis, Prometheus" },
    { label: "Analytics HUD", href: "/dashboard/admin?tab=analytics", icon: BarChart3, detail: "Signups, events, billing split, active users" },
    { label: "Live monitor", href: "/dashboard/admin?tab=monitor", icon: Activity, detail: "Telemetry, incident triage, AI diagnostics" },
    { label: "Billing HUD", href: "/dashboard/admin?tab=billing", icon: CreditCard, detail: "Subscription state, customer IDs, gifted access" },
    { label: "Orchestrator", href: "/dashboard/admin?tab=orchestrator", icon: Terminal, detail: "Run audited platform maintenance tasks" },
    { label: "Audit ledger", href: "/dashboard/admin?tab=audit", icon: FileText, detail: "Trace admin actions and system task history" },
  ];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-[1.2fr_2fr]">
        <div className="rounded-lg border border-border/80 bg-card/90 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                Operations Readiness
              </p>
              <div className="mt-4 flex items-end gap-3">
                <span className="text-6xl font-black tracking-tight text-foreground">
                  {metrics.healthScore}
                </span>
                <span className="pb-3 text-sm font-bold text-muted-foreground">health score</span>
              </div>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-black capitalize ${statusClass(metrics.status)}`}>
              {metrics.status}
            </span>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{formatSyncTime(metrics.generatedAt)}</span>
            <span>Queue depth: {metrics.queueDepth}</span>
            <span>DB: {metrics.dbLatencyMs}ms</span>
          </div>
          {error && (
            <div className="mt-4 flex gap-2 rounded-lg border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-500">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
          <button
            type="button"
            onClick={() => refresh(true)}
            disabled={loading || refreshing}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-bold hover:bg-muted disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing || loading ? "animate-spin" : ""}`} />
            Refresh overview
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Users", metrics.usersCount],
            ["Subscribers", metrics.activeSubscribers],
            ["Audit events 24h", metrics.auditEvents24h],
            ["Analytics events 24h", metrics.analyticsEvents24h],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-border/80 bg-card/90 p-5">
              <p className="text-xs font-bold text-muted-foreground">{label}</p>
              <p className="mt-3 text-3xl font-black text-foreground">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(["critical", "high", "medium", "low"] as const).map((severity) => (
          <div key={severity} className="rounded-lg border border-border/80 bg-card/90 p-4">
            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">
              {severity} incidents
            </p>
            <p className="mt-2 text-3xl font-black text-foreground">{incidentCounts[severity]}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-border/80 bg-card/90 p-5 lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-foreground">Management Backlog</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Live operational queues that need admin attention.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {backlogItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center justify-between rounded-lg border border-border/70 bg-background/55 p-4 hover:border-primary/35 hover:bg-muted/40"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate text-sm font-bold text-foreground">{item.label}</span>
                  </span>
                  <span className="text-xl font-black text-foreground">{item.value}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg border border-border/80 bg-card/90 p-5">
          <h2 className="text-lg font-bold text-foreground">Admin Workspaces</h2>
          <div className="mt-4 space-y-2">
            {workspaces.map((workspace) => {
              const Icon = workspace.icon;
              return (
                <Link
                  key={workspace.href}
                  href={workspace.href}
                  className="flex gap-3 rounded-lg border border-border/60 bg-background/45 p-3 hover:border-primary/35 hover:bg-muted/40"
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-foreground">{workspace.label}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      {workspace.detail}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
 
      <section className="rounded-lg border border-border/80 bg-card/90 p-5 text-left">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-500 animate-pulse" />
            Live Platform Ticker
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Real-time user engagement activity telemetry streams.
          </p>
        </div>

        {activity.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
            {activity.map((act) => (
              <div 
                key={act.id} 
                className="flex items-start gap-3 rounded-lg border border-border/60 bg-background/45 p-3 hover:bg-muted/20 transition-all text-xs"
              >
                <Avatar src={act.profile?.avatar_url} name={act.profile?.username} size="sm" className="mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-foreground truncate">
                    @{act.profile?.username || "anonymous"}
                  </p>
                  <p className="text-muted-foreground mt-0.5 capitalize leading-normal font-semibold">
                    {act.event_name.replace(/_/g, " ")}
                  </p>
                  {act.metadata?.target_username && (
                    <span className="text-[10px] text-blue-500 font-bold block mt-0.5">
                      Target: @{act.metadata.target_username}
                    </span>
                  )}
                  <span className="text-[9px] text-zinc-550 block mt-1">
                    {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-xs text-muted-foreground font-bold">
            No live ticker events recorded in this sync window.
          </div>
        )}
      </section>
    </div>
  );
}
