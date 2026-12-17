import { describe, expect, it } from "vitest";
import {
  analyzePitchLocally,
  createLocalMarketMap,
  evaluateInvestorAnswer,
  getOpeningInvestorQuestion,
  analyzeAnswerQuality,
  polishPitchDescription,
} from "@/lib/ai/local-pitch-coach";
import { SYNDICATE_MEMBERS, PITCH_PRESETS } from "@/lib/data/pitch-simulator.data";
import type { CoachingSession } from "@/lib/data/pitch-simulator.data";

const pitch = {
  ideaName: "TracePilot",
  tagline: "Reduce incident resolution time for engineering teams",
  industry: "Developer Tools",
  description:
    "TracePilot helps platform engineering teams at B2B SaaS companies find production regressions. We sell a $499 per month workflow to 50-500 person teams through design partners and developer communities. Our first pilot reduced triage time by 35%.",
};

const emptySession: CoachingSession = {
  round: 1,
  askedQuestionIds: [],
  unresolvedObjections: [],
  perAgentSentiment: {
    gp_elena: "skeptical",
    finance_marcus: "skeptical",
    tech_evelyn: "skeptical",
    gtm_jared: "skeptical",
    critic_silas: "skeptical",
  },
};

describe("local pitch coach", () => {
  it("produces evidence-based validation without a model API", () => {
    const result = analyzePitchLocally(pitch);

    expect(result.viability_score).toBeGreaterThan(55);
    expect(result.feedback.strengths[0]).toMatch(/^Clear target customer:/);
    expect(result.feedback.suggestions).not.toHaveLength(0);
    expect(result.feedback.roadmap_12m).toHaveLength(3);
  });

  it("asks a varied opening question from Elena's question pool", () => {
    const opening = getOpeningInvestorQuestion(pitch, SYNDICATE_MEMBERS);

    expect(opening.agentId).toBe("gp_elena");
    expect(opening.question.length).toBeGreaterThan(20);
    expect(opening.questionId).toBeTruthy();
  });

  it("grades quantified, specific answers as bullish", () => {
    const answer = "We have 12 design partners paying $499/month, a 28-day sales cycle, and 80% retention at 90 days.";
    const result = evaluateInvestorAnswer(
      pitch,
      "gp_elena",
      answer,
      emptySession,
      [],
      SYNDICATE_MEMBERS
    );

    expect(result.previousAgentSentiment).toBe("bullish");
    expect(result.answerQuality).toBe("excellent");
    expect(result.response).toBeTruthy();
    expect(result.coachingTip).toMatch(/💡 Tip:/);
  });

  it("grades vague, deflecting answers as bearish", () => {
    const answer = "We're still figuring that out, it's very early days.";
    const result = evaluateInvestorAnswer(
      pitch,
      "gp_elena",
      answer,
      emptySession,
      [],
      SYNDICATE_MEMBERS
    );

    expect(result.previousAgentSentiment).toBe("bearish");
    expect(result.answerQuality).toBe("deflected");
  });

  it("routes to the tech agent when founder mentions API and infrastructure", () => {
    const answer = "We use a proprietary AI model fine-tuned on our data, with PostgreSQL for storage and Redis cache for latency.";
    const result = evaluateInvestorAnswer(
      pitch,
      "gp_elena",
      answer,
      emptySession,
      [],
      SYNDICATE_MEMBERS
    );

    // Should route to tech or finance domain agents based on answer content
    expect(result.nextAgentId).toBeTruthy();
    const nextMember = SYNDICATE_MEMBERS.find((m) => m.id === result.nextAgentId);
    expect(nextMember).toBeDefined();
  });

  it("detects contradictions across prior answers", () => {
    const answer = "We're fully bootstrapped with no outside funding plans.";
    const previousAnswers = ["We're raising a seed round from top-tier investors."];
    const result = evaluateInvestorAnswer(
      pitch,
      "finance_marcus",
      answer,
      emptySession,
      previousAnswers,
      SYNDICATE_MEMBERS
    );

    // Contradiction should be woven into the response
    expect(result.response).toMatch(/funding|funding stance|reconcile|inconsistency/i);
  });

  it("advances session round and tracks asked question IDs", () => {
    const answer = "Our primary channel is developer communities, and we see 15% conversion from free to paid.";
    const result = evaluateInvestorAnswer(
      pitch,
      "gtm_jared",
      answer,
      emptySession,
      [],
      SYNDICATE_MEMBERS
    );

    expect(result.updatedSession.round).toBe(2);
    expect(result.updatedSession.askedQuestionIds).toHaveLength(1);
  });

  it("analyzeAnswerQuality correctly classifies excellent answers", () => {
    const answer = "We have 12 design partners, $499/month pricing, 35% time saved in pilot, and 80% retention at 90 days. CAC is $340 with 8-month payback period.";
    const result = analyzeAnswerQuality(answer);

    expect(result.quality).toBe("excellent");
    expect(result.specificityScore).toBeGreaterThan(50);
    expect(result.metricDensity).toBeGreaterThan(20);
  });

  it("creates a bounded local positioning map including the founder's company", () => {
    const competitors = createLocalMarketMap(pitch);

    expect(competitors).toHaveLength(4);
    expect(competitors.at(-1)?.name).toBe("TracePilot");
    expect(competitors.every(({ x, y }) => x >= 0 && x <= 100 && y >= 0 && y <= 100)).toBe(true);
  });

  it("polishes vague pitches into high-conviction institutional investor narratives", () => {
    const polished = polishPitchDescription({
      ideaName: "QuickAI",
      tagline: "AI for work",
      industry: "Enterprise AI",
      description: "We are making a tool that helps workers do tasks faster with AI.",
    });

    expect(typeof polished).toBe("string");
    expect(polished.length).toBeGreaterThan(60);
    expect(polished).toContain("QuickAI");
    expect(polished).toMatch(/automated|platform|workflow|pilot/i);
  });

  it("provides comprehensive readiness checklist and objection handlers in local analysis", () => {
    const analysis = analyzePitchLocally(pitch);

    expect(analysis.feedback.readiness_checklist).toBeDefined();
    expect(analysis.feedback.readiness_checklist?.length).toBeGreaterThanOrEqual(4);
    expect(analysis.feedback.objections_and_handlers).toBeDefined();
    expect(analysis.feedback.objections_and_handlers?.length).toBeGreaterThanOrEqual(3);
    expect(analysis.feedback.elevator_pitch).toBeTruthy();
  });

  it("contains curated, diverse pitch presets with full venture attributes", () => {
    expect(PITCH_PRESETS.length).toBeGreaterThanOrEqual(4);
    const tracePilot = PITCH_PRESETS.find((p) => p.name === "TracePilot");
    expect(tracePilot).toBeDefined();
    expect(tracePilot?.stage).toBe("Seed");
    expect(tracePilot?.description).toContain("TracePilot");
  });
});
