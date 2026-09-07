import { describe, expect, it } from "vitest";
import { getNextFeedSpotlight, isSavedFeedPost } from "@/lib/feed/experience";

describe("feed experience helpers", () => {
  it("selects the highest-signal visible post for the spotlight", () => {
    expect(
      getNextFeedSpotlight([
        { id: "quiet", likes_count: 1, comments_count: 0, reposts_count: 0, created_at: "2026-08-01T00:00:00Z" },
        { id: "hot", likes_count: 4, comments_count: 3, reposts_count: 2, created_at: "2026-08-04T10:00:00Z" },
      ], new Date("2026-08-04T12:00:00Z"))?.id,
    ).toBe("hot");
  });

  it("checks saved posts without mutating the saved collection", () => {
    const saved = new Set(["post-1"]);
    expect(isSavedFeedPost(saved, "post-1")).toBe(true);
    expect(isSavedFeedPost(saved, "post-2")).toBe(false);
    expect([...saved]).toEqual(["post-1"]);
  });
});
