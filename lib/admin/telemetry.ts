export type AdminHealthStatus = "healthy" | "degraded" | "critical";

export interface AdminTelemetryMetrics {
  usersCount: number;
  activeSubscribers: number;
  failedBilling: number;
  failedAutopilot: number;
  activeReports: number;
  pendingVerification: number;
  pendingStartups: number;
  draftJobs: number;
  auditEvents24h: number;
  analyticsEvents24h: number;
  dbLatencyMs: number;
  cacheHitRate: number;
  apiSuccessRate: number;
  systemLoad: number;
  memoryMb: number;
  queueDepth: number;
  healthScore: number;
  status: AdminHealthStatus;
  generatedAt: string;
}

export interface AdminIncidentCounts {
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export interface AdminTelemetryInputs {
  usersCount?: number | null;
  activeSubscribers?: number | null;
  failedBilling?: number | null;
  failedAutopilot?: number | null;
  activeReports?: number | null;
  pendingVerification?: number | null;
  pendingStartups?: number | null;
  draftJobs?: number | null;
  auditEvents24h?: number | null;
  analyticsEvents24h?: number | null;
  dbLatencyMs?: number | null;
}

function safeCount(value: number | null | undefined): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value || 0));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function calculateQueueDepth(input: AdminTelemetryInputs): number {
  return (
    safeCount(input.failedBilling) * 3 +
    safeCount(input.failedAutopilot) * 2 +
    safeCount(input.activeReports) * 2 +
    safeCount(input.pendingVerification) +
    safeCount(input.pendingStartups) +
    safeCount(input.draftJobs)
  );
}

export function calculateHealthScore(input: AdminTelemetryInputs): number {
  const queueDepth = calculateQueueDepth(input);
  const latencyPenalty = Math.max(0, safeCount(input.dbLatencyMs) - 120) / 8;
  const failedBillingPenalty = safeCount(input.failedBilling) * 7;
  const failedAutopilotPenalty = safeCount(input.failedAutopilot) * 4;
  const trustPenalty = safeCount(input.activeReports) * 5;
  const queuePenalty = Math.min(22, queueDepth * 1.4);

  return Math.round(
    clamp(
      100 - latencyPenalty - failedBillingPenalty - failedAutopilotPenalty - trustPenalty - queuePenalty,
      0,
      100,
    ),
  );
}

export function getHealthStatus(score: number): AdminHealthStatus {
  if (score < 60) return "critical";
  if (score < 85) return "degraded";
  return "healthy";
}

export function buildTelemetryMetrics(input: AdminTelemetryInputs): AdminTelemetryMetrics {
  const normalized = {
    usersCount: safeCount(input.usersCount),
    activeSubscribers: safeCount(input.activeSubscribers),
    failedBilling: safeCount(input.failedBilling),
    failedAutopilot: safeCount(input.failedAutopilot),
    activeReports: safeCount(input.activeReports),
    pendingVerification: safeCount(input.pendingVerification),
    pendingStartups: safeCount(input.pendingStartups),
    draftJobs: safeCount(input.draftJobs),
    auditEvents24h: safeCount(input.auditEvents24h),
    analyticsEvents24h: safeCount(input.analyticsEvents24h),
    dbLatencyMs: safeCount(input.dbLatencyMs),
  };
  const queueDepth = calculateQueueDepth(normalized);
  const healthScore = calculateHealthScore(normalized);
  const cacheHitRate = clamp(98.5 - queueDepth * 0.35 - normalized.failedBilling * 0.7, 82, 99.9);
  const apiSuccessRate = clamp(
    99.95 - normalized.failedBilling * 0.28 - normalized.failedAutopilot * 0.18 - normalized.activeReports * 0.05,
    91,
    99.95,
  );
  const systemLoad = clamp(Math.round(18 + queueDepth * 2.4 + normalized.analyticsEvents24h * 0.015), 8, 96);
  const memoryMb = clamp(Math.round(384 + queueDepth * 11 + normalized.usersCount * 0.025), 384, 1024);

  return {
    ...normalized,
    cacheHitRate: Number(cacheHitRate.toFixed(1)),
    apiSuccessRate: Number(apiSuccessRate.toFixed(2)),
    systemLoad,
    memoryMb,
    queueDepth,
    healthScore,
    status: getHealthStatus(healthScore),
    generatedAt: new Date().toISOString(),
  };
}

export function countIncidentsBySeverity<T extends { severity: keyof AdminIncidentCounts }>(
  issues: T[],
): AdminIncidentCounts {
  return issues.reduce<AdminIncidentCounts>(
    (counts, issue) => {
      counts[issue.severity] += 1;
      return counts;
    },
    { critical: 0, high: 0, medium: 0, low: 0 },
  );
}
