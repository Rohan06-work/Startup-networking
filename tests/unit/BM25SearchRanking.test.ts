import { describe, it, expect } from "vitest";
import {
  calculateBM25Score,
  rankSearchResults,
  computeIDF,
  calculateRecencyDecay,
} from "@/lib/search/ranking";
import type { SearchResultItem } from "@/lib/search/contracts";

describe("BM25 Search Ranking Engine (lib/search/ranking.ts)", () => {
  const corpus: SearchResultItem[] = [
    {
      id: "1",
      type: "profile",
      title: "Alex Rivera — AI Founder & Full-Stack Developer",
      subtitle: "Building autonomous developer tooling and SaaS platforms in San Francisco",
      imageUrl: null,
      href: "/founders/alex-rivera",
      metadata: { trusted: true, founderScore: 92, created_at: new Date().toISOString() },
    },
    {
      id: "2",
      type: "startup",
      title: "DevTool AI",
      subtitle: "AI Developer Tooling for modern engineering teams",
      imageUrl: null,
      href: "/startups/devtool-ai",
      metadata: { category: "Developer Tools", created_at: new Date().toISOString() },
    },
    {
      id: "3",
      type: "profile",
      title: "Elena Rostova — B2B Sales Lead",
      subtitle: "Scaling Enterprise Fintech revenue and growth strategies",
      imageUrl: null,
      href: "/founders/elena-rostova",
      metadata: { founderScore: 85, created_at: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString() },
    },
  ];

  it("calculates Robertson-Spärck Jones IDF correctly", () => {
    const idfRare = computeIDF(1, 100);
    const idfCommon = computeIDF(50, 100);
    expect(idfRare).toBeGreaterThan(idfCommon);
  });

  it("calculates exponential recency decay", () => {
    const freshDecay = calculateRecencyDecay(new Date().toISOString(), 0.01);
    const oldDecay = calculateRecencyDecay(new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString(), 0.01);
    expect(freshDecay).toBeGreaterThan(oldDecay);
    expect(freshDecay).toBeCloseTo(1.0, 1);
  });

  it("ranks AI & Founder search query accurately using BM25", () => {
    const ranked = rankSearchResults("AI Founder", corpus);
    expect(ranked[0].id).toBe("1"); // Alex Rivera is #1 with exact title match for AI Founder
    expect(ranked[1].id).toBe("2"); // DevTool AI is second
    expect(ranked[2].id).toBe("3");
  });

  it("boosts exact phrase matches", () => {
    const scoreExact = calculateBM25Score("DevTool AI", corpus[1], corpus);
    const scorePartial = calculateBM25Score("DevTool", corpus[1], corpus);
    expect(scoreExact).toBeGreaterThan(scorePartial);
  });
});
