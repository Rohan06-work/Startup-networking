import { describe, expect, it } from "vitest";
import type { SearchResultItem } from "@/lib/search/contracts";
import { rankSearchResults } from "@/lib/search/ranking";

function result(
  id: string,
  title: string,
  subtitle: string,
  metadata: SearchResultItem["metadata"] = {},
): SearchResultItem {
  return {
    id,
    type: "startup",
    title,
    subtitle,
    imageUrl: null,
    href: `/dashboard/startups/${id}`,
    metadata,
  };
}

describe("search ranking", () => {
  it("prioritizes exact and prefix title matches over subtitle-only matches", () => {
    const ranked = rankSearchResults("climate", [
      result("subtitle", "Northstar", "Climate intelligence for operators"),
      result("prefix", "Climate Labs", "Risk tooling"),
      result("exact", "Climate", "Founder network"),
    ]);

    expect(ranked.map((item) => item.id)).toEqual([
      "exact",
      "prefix",
      "subtitle",
    ]);
  });

  it("uses metadata as a secondary relevance signal", () => {
    const ranked = rankSearchResults("fintech", [
      result("generic", "Ledgerly", "Modern operations"),
      result("industry", "Flowboard", "Modern operations", {
        industry: "Fintech",
      }),
    ]);

    expect(ranked[0].id).toBe("industry");
  });

  it("returns deterministic ordering for tied results", () => {
    const ranked = rankSearchResults("builder", [
      result("z-result", "Builder network", "Community"),
      result("a-result", "Builder network", "Community"),
    ]);

    expect(ranked.map((item) => item.id)).toEqual(["a-result", "z-result"]);
  });
});
