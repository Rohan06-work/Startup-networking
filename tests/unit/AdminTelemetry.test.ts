import { describe, expect, it } from "vitest";
import {
  buildTelemetryMetrics,
  calculateHealthScore,
  calculateQueueDepth,
  countIncidentsBySeverity,
} from "@/lib/admin/telemetry";

describe("admin telemetry helpers", () => {
  it("weights operational queues by incident impact", () => {
    expect(
      calculateQueueDepth({
        failedBilling: 2,
        failedAutopilot: 3,
        activeReports: 4,
        pendingVerification: 5,
        pendingStartups: 6,
        draftJobs: 7,
      }),
    ).toBe(38);
  });

  it("keeps healthy platforms near the top of the score range", () => {
    expect(
      calculateHealthScore({
        dbLatencyMs: 42,
        failedBilling: 0,
        failedAutopilot: 0,
        activeReports: 0,
      }),
    ).toBe(100);
  });

  it("degrades health when failures and backlog increase", () => {
    const score = calculateHealthScore({
      dbLatencyMs: 420,
      failedBilling: 3,
      failedAutopilot: 4,
      activeReports: 5,
      pendingVerification: 8,
    });

    expect(score).toBeLessThan(60);
  });

  it("builds bounded, deterministic telemetry metrics", () => {
    const metrics = buildTelemetryMetrics({
      usersCount: 1200,
      activeSubscribers: 120,
      failedBilling: 1,
      failedAutopilot: 2,
      activeReports: 3,
      pendingVerification: 4,
      pendingStartups: 5,
      draftJobs: 6,
      auditEvents24h: 7,
      analyticsEvents24h: 800,
      dbLatencyMs: 95,
    });

    expect(metrics.queueDepth).toBe(28);
    expect(metrics.cacheHitRate).toBeGreaterThanOrEqual(82);
    expect(metrics.apiSuccessRate).toBeLessThanOrEqual(99.95);
    expect(metrics.systemLoad).toBeGreaterThan(0);
    expect(metrics.memoryMb).toBeLessThanOrEqual(1024);
  });

  it("counts incidents by severity", () => {
    expect(
      countIncidentsBySeverity([
        { severity: "critical" },
        { severity: "high" },
        { severity: "high" },
        { severity: "medium" },
      ]),
    ).toEqual({ critical: 1, high: 2, medium: 1, low: 0 });
  });
});
