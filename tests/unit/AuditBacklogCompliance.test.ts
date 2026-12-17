import { describe, expect, it } from "vitest";
import {
  formatCompensation,
  formatEquityRange,
  formatMajorSalary,
  inferCurrencyFromLocation,
} from "@/lib/money/compensation";
import { authHref, isUuid, safeReturnTo, startupHref } from "@/lib/routes/safe-redirect";
import { filterOutTestRecords, isTestOrDemoRecord } from "@/lib/moderation/demo-filter";
import { scoreDirection, scoreReciprocal } from "@/lib/matching/reciprocal";
import { transitionIntro } from "@/lib/introductions/state-machine";
import { BILLING_POLICY, PLAN_CATALOG } from "@/lib/billing/plans";

describe("Compensation & Currency Consistency (SS-001)", () => {
  it("formats INR compensation accurately without inflating into USD millions", () => {
    expect(inferCurrencyFromLocation("Bengaluru, India")).toBe("INR");
    expect(
      formatCompensation({
        currency: "INR",
        minMinor: 120_000_000, // ₹12,00,000
        maxMinor: 180_000_000, // ₹18,00,000
        period: "year",
      })
    ).toBe("₹12 L - ₹18 L/yr");

    expect(formatMajorSalary(1_200_000, 1_800_000, "Bengaluru, India")).toBe("₹12 L - ₹18 L/yr");
  });

  it("formats USD and equity ranges cleanly with null safety", () => {
    expect(
      formatCompensation({
        currency: "USD",
        minMinor: 14_000_000,
        maxMinor: 18_000_000,
        period: "year",
      })
    ).toBe("$140k - $180k/yr");
    expect(formatCompensation({ currency: "USD", minMinor: null, maxMinor: null, period: "year" })).toBe(
      "Compensation not disclosed"
    );
    expect(formatEquityRange(25, 100)).toBe("0.25% - 1% equity");
    expect(formatEquityRange(null, null)).toBe("No equity");
  });
});

describe("Safe Routing & Return-To Validation (SS-003, SS-008)", () => {
  it("rejects open redirects and self-referential auth loops", () => {
    expect(safeReturnTo("https://evil.example/phish")).toBe("/dashboard");
    expect(safeReturnTo("//evil.example")).toBe("/dashboard");
    expect(safeReturnTo("/\\evil.example")).toBe("/dashboard");
    expect(safeReturnTo("/login?next=/dashboard")).toBe("/dashboard");
    expect(safeReturnTo("/jobs/abc-123")).toBe("/jobs/abc-123");
  });

  it("builds auth links preserving safe destination and canonical startup routes", () => {
    expect(authHref("login", "/jobs/role-1")).toBe("/login?next=%2Fjobs%2Frole-1");
    expect(authHref("signup", "https://evil.example")).toBe("/signup");
    expect(startupHref("saasify")).toBe("/startups/saasify");
    expect(isUuid("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    expect(isUuid("saasify")).toBe(false);
  });
});

describe("Demo & Test Account Exclusion (SS-002)", () => {
  it("filters test-data and demo profiles while keeping real profiles", () => {
    const records = [
      { id: "1", username: "test-data", full_name: "Test Data" },
      { id: "2", username: "demo-founder", full_name: "Demo Founder" },
      { id: "3", username: "rohan-builder", full_name: "Rohan Kaushik" },
    ];
    expect(isTestOrDemoRecord(records[0])).toBe(true);
    expect(filterOutTestRecords(records).map((r) => r.username)).toEqual(["rohan-builder"]);
  });
});

describe("Coverage-Aware Reciprocal Matching & Double Opt-In Intros", () => {
  it("returns null score when signal coverage is below 50%", () => {
    const lowCoverage = scoreDirection([
      { key: "skills", weight: 40, score: 1, reason: "Strong TypeScript" },
      { key: "stage", weight: 40, score: null },
      { key: "location", weight: 20, score: null },
    ]);
    expect(lowCoverage.score).toBeNull();
    expect(lowCoverage.coverage).toBe(0.4);
  });

  it("computes geometric reciprocal score only when both sides are eligible and covered", () => {
    const full = scoreDirection([
      { key: "skills", weight: 60, score: 0.9, reason: "Shared AI stack" },
      { key: "stage", weight: 40, score: 0.8, reason: "Seed alignment" },
    ]);
    const valid = scoreReciprocal({ aOpen: true, bOpen: true, notBlocked: true }, full, full);
    expect(valid.status).toBe("scored");
    expect(valid.score).toBe(86);

    const closed = scoreReciprocal({ aOpen: false, bOpen: true, notBlocked: true }, full, full);
    expect(closed.status).toBe("ineligible");
    expect(closed.score).toBeNull();
  });

  it("enforces double opt-in state transitions for warm introductions", () => {
    expect(transitionIntro("requested", "accept", "initiator").allowed).toBe(false);
    expect(transitionIntro("requested", "decline", "initiator").allowed).toBe(false);
    expect(transitionIntro("requested", "accept", "target")).toEqual({
      allowed: true,
      nextState: "accepted",
    });
    expect(transitionIntro("accepted", "complete", "target")).toEqual({
      allowed: true,
      nextState: "completed",
    });
  });
});

describe("Billing & Refund Policy Catalog (SS-004)", () => {
  it("keeps refund window and billing trial distinct from 30-day cofounder agreements", () => {
    expect(BILLING_POLICY.refundWindowDays).toBe(14);
    expect(BILLING_POLICY.billingTrialDays).toBe(14);
    expect(BILLING_POLICY.cofounderTrialAgreementDays).toBe(30);
    expect(PLAN_CATALOG.founder.monthlyUsd).toBe(19);
    expect(PLAN_CATALOG.recruiter.monthlyUsd).toBe(79);
  });
});
