import { describe, expect, it } from "vitest";
import {
  decodeSearchCursor,
  encodeSearchCursor,
  searchInputSchema,
} from "@/lib/search/contracts";

describe("search contracts", () => {
  it("normalizes a valid multi-entity search", () => {
    const parsed = searchInputSchema.parse({
      query: "climate",
      types: ["profile", "startup", "job", "post"],
      filters: {
        location: "Singapore",
        stage: "seed",
        remote: true,
        compensationMin: 80000,
      },
      limit: 20,
    });

    expect(parsed.query).toBe("climate");
    expect(parsed.types).not.toContain("repo");
    expect(parsed.limit).toBe(20);
  });

  it("rejects oversized pages and invalid entity types", () => {
    expect(() =>
      searchInputSchema.parse({ query: "ai", types: ["repo"], limit: 100 }),
    ).toThrow();
  });

  it("round-trips opaque cursors", () => {
    const encoded = encodeSearchCursor({ offset: 40 });
    expect(decodeSearchCursor(encoded)).toEqual({ offset: 40 });
    expect(decodeSearchCursor("not-a-cursor")).toBeNull();
  });
});
