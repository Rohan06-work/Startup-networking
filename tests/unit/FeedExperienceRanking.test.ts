import { describe, expect, it } from "vitest";
import { calculateFeedTrendingScore } from "@/lib/feed/operations";
import { prioritizeDashboardActions } from "@/lib/dashboard/action-priorities";

describe("feed experience ranking", () => {
  it("rewards recent repost velocity over stale cumulative likes", () => {
    const now = new Date("2026-08-04T12:00:00.000Z");
    const stalePopular = calculateFeedTrendingScore(
      { likes_count: 120, comments_count: 18, reposts_count: 4, created_at: "2026-07-21T12:00:00.000Z" },
      now
    );
    const freshShared = calculateFeedTrendingScore(
      { likes_count: 18, comments_count: 7, reposts_count: 9, created_at: "2026-08-04T09:00:00.000Z" },
      now
    );

    expect(freshShared).toBeGreaterThan(stalePopular);
  });

  it("keeps malformed dates safe and deterministic", () => {
    expect(calculateFeedTrendingScore({ likes_count: 2, comments_count: 1, reposts_count: 0, created_at: "not-a-date" })).toBeGreaterThan(0);
  });

  it("puts unresolved work before zero-count dashboard actions", () => {
    const actions = prioritizeDashboardActions({
      pendingConnections: 0,
      unreadNotifications: 2,
      unreadMessages: 5,
      profileCompletionScore: 90,
    });

    expect(actions.map((action) => action.id)).toEqual([
      "messages",
      "notifications",
      "profile",
      "connections",
    ]);
  });
});
