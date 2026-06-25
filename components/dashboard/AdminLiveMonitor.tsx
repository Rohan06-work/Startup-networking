"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Database,
  Filter,
  HardDrive,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Wifi,
} from "lucide-react";
import {
  getTelemetryIssues,
  getTelemetryMetrics,
  type TelemetryIssue,
} from "@/lib/actions/adminMonitor.actions";
import {
  countIncidentsBySeverity,
  type AdminTelemetryMetrics,
} from "@/lib/admin/telemetry";
import { AdminAIDiagnostics } from "./AdminAIDiagnostics";

const emptyMetrics: AdminTelemetryMetrics = {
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

function formatUpdatedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime()) || date.getTime() === 0) return "Not synced yet";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function getSeverityStyle(severity: TelemetryIssue["severity"]) {
  switch (severity) {
    case "critical":
      return "border-red-500/35 bg-red-500/10 text-red-500";
    case "high":
      return "border-orange-500/35 bg-orange-500/10 text-orange-500";
    case "medium":
      return "border-amber-500/35 bg-amber-500/10 text-amber-600";
    default:
      return "border-sky-500/35 bg-sky-500/10 text-sky-500";
  }
}

function getStatusStyle(status: AdminTelemetryMetrics["status"]) {
  if (status === "critical") return "border-red-500/30 bg-red-500/10 text-red-500";
  if (status === "degraded") return "border-amber-500/30 bg-amber-500/10 text-amber-600";
  return "border-emerald-500/30 bg-emerald-500/10 text-emerald-600";
}

function Gauge({
  value,
  tone,
  children,
}: {
  value: number;
  tone: string;
  children: React.ReactNode;
}) {
  const offset = 94 - Math.min(94, Math.max(0, value * 0.94));

  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="15" fill="none" stroke="hsl(var(--border))" strokeWidth="2" />
        <circle
          cx="18"
          cy="18"
          r="15"
          fill="none"
          stroke={tone}
          strokeDasharray="94"
          strokeDashoffset={offset}
          strokeLinecap="round"
          strokeWidth="2.5"
        />
      </svg>
      {children}
    </div>
  );
}

export function AdminLiveMonitor() {
  const [metrics, setMetrics] = useState<AdminTelemetryMetrics>(emptyMetrics);
  const [issues, setIssues] = useState<TelemetryIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<TelemetryIssue | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchTelemetry = async (isSilent = false) => {
    if (isSilent) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const [metricsRes, issuesRes] = await Promise.all([
        getTelemetryMetrics(),
        getTelemetryIssues(),
      ]);

      if (metricsRes.error) setError(metricsRes.error);
      if (issuesRes.error) setError(issuesRes.error);
      if (metricsRes.data) setMetrics(metricsRes.data);
      if (issuesRes.data) setIssues(issuesRes.data);
    } catch {
      setError("Unable to sync admin telemetry");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTelemetry();
    const timer = window.setInterval(() => fetchTelemetry(true), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const filteredIssues = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return issues.filter((issue) => {
      const matchesSeverity = filterSeverity === "all" || issue.severity === filterSeverity;
      const matchesType = filterType === "all" || issue.type === filterType;
      const searchableText = `${issue.title} ${issue.errorMessage} ${issue.source}`.toLowerCase();
      const matchesSearch = !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchesSeverity && matchesType && matchesSearch;
    });
  }, [issues, filterSeverity, filterType, searchTerm]);

  const incidentCounts = useMemo(() => countIncidentsBySeverity(issues), [issues]);

  const metricCards = [
    {
      label: "DB Latency",
      value: `${metrics.dbLatencyMs}ms`,
      detail: "Measured from admin count queries",
      icon: <Database className="h-5 w-5 text-emerald-500" />,
      gauge: Math.max(0, 100 - metrics.dbLatencyMs / 5),
      tone: "#10b981",
    },
    {
      label: "API Success",
      value: `${metrics.apiSuccessRate}%`,
      detail: "Derived from failed operational events",
      icon: <Wifi className="h-5 w-5 text-sky-500" />,
      gauge: metrics.apiSuccessRate,
      tone: "#0ea5e9",
    },
    {
      label: "System Load",
      value: `${metrics.systemLoad}%`,
      detail: `${metrics.queueDepth} weighted jobs in queue`,
      icon: <Cpu className="h-5 w-5 text-indigo-500" />,
      gauge: metrics.systemLoad,
      tone: "#6366f1",
    },
    {
      label: "Memory",
      value: `${metrics.memoryMb}MB`,
      detail: "Calculated platform allocation",
      icon: <HardDrive className="h-5 w-5 text-teal-500" />,
      gauge: (metrics.memoryMb / 1024) * 100,
      tone: "#14b8a6",
    },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 py-20">
        <div className="relative">
          <div className="h-12 w-12 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
          <Activity className="absolute inset-0 m-auto h-5 w-5 animate-pulse text-primary" />
        </div>
        <p className="text-xs text-muted-foreground">Syncing admin telemetry...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-[1.1fr_2fr]">
        <div className="rounded-lg border border-border/80 bg-card/90 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Platform Health
              </p>
              <div className="mt-3 flex items-end gap-3">
                <span className="text-5xl font-black tracking-tight text-foreground">
                  {metrics.healthScore}
                </span>
                <span className="pb-2 text-sm font-bold text-muted-foreground">/ 100</span>
              </div>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-black capitalize ${getStatusStyle(metrics.status)}`}>
              {metrics.status}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border/60 pt-4 text-xs">
            <div>
              <p className="text-muted-foreground">Users</p>
              <p className="mt-1 text-lg font-black text-foreground">{metrics.usersCount}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Subscribers</p>
              <p className="mt-1 text-lg font-black text-foreground">{metrics.activeSubscribers}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Audit events</p>
              <p className="mt-1 text-lg font-black text-foreground">{metrics.auditEvents24h}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Analytics events</p>
              <p className="mt-1 text-lg font-black text-foreground">{metrics.analyticsEvents24h}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metricCards.map((card) => (
            <div key={card.label} className="rounded-lg border border-border/80 bg-card/90 p-4">
              <div className="flex items-center gap-3">
                <Gauge value={card.gauge} tone={card.tone}>
                  {card.icon}
                </Gauge>
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    {card.label}
                  </p>
                  <p className="mt-1 text-xl font-black text-foreground">{card.value}</p>
                </div>
              </div>
              <p className="mt-3 min-h-8 text-xs leading-relaxed text-muted-foreground">{card.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-4">
        {[
          ["Failed billing", metrics.failedBilling, "high"],
          ["Failed autopilot", metrics.failedAutopilot, "medium"],
          ["Trust reports", metrics.activeReports, "medium"],
          ["Verification queue", metrics.pendingVerification, "low"],
        ].map(([label, value, severity]) => (
          <div key={label} className="rounded-lg border border-border/80 bg-card/90 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-bold text-muted-foreground">{label}</p>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-black uppercase ${getSeverityStyle(severity as TelemetryIssue["severity"])}`}>
                {severity}
              </span>
            </div>
            <p className="mt-3 text-3xl font-black text-foreground">{value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-lg border border-border/80 bg-card/90 p-5">
        <div className="flex flex-col gap-4 border-b border-border/60 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
              <ShieldAlert className="h-5 w-5 text-primary" />
              Incident Queue
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Auto-refreshing every 15 seconds. Last synced {formatUpdatedAt(metrics.generatedAt)}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["critical", "high", "medium", "low"] as const).map((severity) => (
              <span key={severity} className={`rounded-full border px-2.5 py-1 text-[10px] font-black uppercase ${getSeverityStyle(severity)}`}>
                {severity}: {incidentCounts[severity]}
              </span>
            ))}
            <button
              type="button"
              onClick={() => fetchTelemetry(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-500">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search issues, sources, and error text"
              className="h-11 w-full rounded-lg border border-border bg-background px-10 text-sm text-foreground outline-none focus:border-primary/50"
            />
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={filterSeverity}
              onChange={(event) => setFilterSeverity(event.target.value)}
              className="h-11 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary/50"
            >
              <option value="all">All severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              value={filterType}
              onChange={(event) => setFilterType(event.target.value)}
              className="h-11 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary/50"
            >
              <option value="all">All categories</option>
              <option value="billing">Billing</option>
              <option value="autopilot">Autopilot</option>
              <option value="moderation">Moderation</option>
              <option value="database">Database</option>
              <option value="api">API</option>
              <option value="cache">Cache</option>
            </select>
          </div>
        </div>

        <div className="mt-5 max-h-[460px] space-y-3 overflow-y-auto pr-1">
          {filteredIssues.map((issue) => (
            <article
              key={issue.id}
              className="rounded-lg border border-border/70 bg-background/55 p-4 transition-colors hover:border-primary/35"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-black uppercase ${getSeverityStyle(issue.severity)}`}>
                      {issue.severity}
                    </span>
                    <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-black uppercase text-primary">
                      {issue.type}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(issue.timestamp).toLocaleString()} · {issue.source}
                    </span>
                  </div>
                  <h4 className="mt-2 truncate text-sm font-bold text-foreground">{issue.title}</h4>
                  <p className="mt-2 line-clamp-2 rounded-md border border-border/50 bg-card/70 p-3 font-mono text-xs leading-relaxed text-muted-foreground">
                    {issue.errorMessage}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedIssue(issue)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-black text-primary-foreground shadow-sm hover:bg-primary/90"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Troubleshoot
                </button>
              </div>
            </article>
          ))}

          {filteredIssues.length === 0 && (
            <div className="rounded-lg border border-dashed border-border/80 bg-background/35 py-14 text-center text-muted-foreground">
              <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-500" />
              <p className="text-sm font-bold text-foreground">No matching issues</p>
              <p className="mx-auto mt-1 max-w-sm text-xs">
                The current filters are clear. Adjust the category, severity, or search text to inspect other logs.
              </p>
            </div>
          )}
        </div>
      </section>

      {selectedIssue && (
        <AdminAIDiagnostics
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onResolved={(issueId) => {
            setIssues((previous) => previous.filter((issue) => issue.id !== issueId));
            fetchTelemetry(true);
          }}
        />
      )}
    </div>
  );
}
