import { describe, expect, it } from "vitest";
import {
  generateDeterministicDealMemo,
  generateInvestorDealMemo,
  type DealMemoInput,
} from "@/lib/actions/deal-memo.actions";

describe("Deal Memo Generator", () => {
  const sampleInput: DealMemoInput = {
    companyName: "HyperCloud",
    tagline: "Serverless edge caching for Next.js and AI agents",
    stage: "Seed",
    targetRaise: "$1.5M on a $12M Post-Money SAFE",
    pitchSummary: "HyperCloud deploys sub-10ms distributed caches worldwide, reducing AI token latency by 75% for 400+ active enterprise clients.",
    tractionMetrics: "$24k MRR, 38% MoM growth, 450 paid teams",
    keyMoat: "Global edge routing patents and proprietary cache invalidation protocol.",
  };

  it("generates a high-quality deterministic deal memo", async () => {
    const memo = await generateDeterministicDealMemo(sampleInput);

    expect(memo.companyName).toBe("HyperCloud");
    expect(memo.stage).toBe("Seed");
    expect(memo.investabilityScore).toBeGreaterThanOrEqual(80);
    expect(memo.tamSamSom.tam).toBeDefined();
    expect(memo.valueProposition.length).toBeGreaterThan(0);
    expect(memo.keyRisksAndMitigations.length).toBeGreaterThanOrEqual(2);
    expect(memo.investmentCommitteeVerdict).toBe("STRONG CONVICTION");
  });

  it("handles early-stage ideas gracefully", async () => {
    const memo = await generateDeterministicDealMemo({
      companyName: "IdeaCraft",
      tagline: "Collaborative whiteboard for game designers",
      stage: "Idea",
      targetRaise: "$250k Pre-Seed",
      pitchSummary: "We are designing a modern multiplayer canvas for indie game developers.",
    });

    expect(memo.companyName).toBe("IdeaCraft");
    expect(memo.investabilityScore).toBeLessThan(88);
    expect(memo.investmentCommitteeVerdict).toBeDefined();
    expect(memo.tractionAudit.highlights).toBeDefined();
  });

  it("runs generateInvestorDealMemo with fallback when API key is not present", async () => {
    const res = await generateInvestorDealMemo(sampleInput);

    expect(res.error).toBeNull();
    expect(res.data).not.toBeNull();
    expect(res.data?.companyName).toBe("HyperCloud");
    expect(res.data?.investabilityScore).toBeGreaterThan(60);
  });

  it("validates missing company name or pitch", async () => {
    const res = await generateInvestorDealMemo({
      companyName: "",
      tagline: "",
      stage: "Seed",
      targetRaise: "",
      pitchSummary: "",
    });

    expect(res.data).toBeNull();
    expect(res.error).toContain("required");
  });
});
