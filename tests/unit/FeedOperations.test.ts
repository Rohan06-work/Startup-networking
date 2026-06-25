import { describe, expect, it } from "vitest";
import { summarizeFeedOperations } from "@/lib/feed/operations";
import type { PostWithAuthor } from "@/src/domain/entities/Post";

function makePost(overrides: Partial<PostWithAuthor>): PostWithAuthor {
  return {
    id: overrides.id || "post-1",
    author_id: overrides.author_id || "user-1",
    startup_id: null,
    content: "",
    media_urls: [],
    type: overrides.type || "text",
    is_public: true,
    visibility: "public",
    likes_count: overrides.likes_count ?? 0,
    comments_count: overrides.comments_count ?? 0,
    reposts_count: overrides.reposts_count ?? 0,
    created_at: "2026-06-24T00:00:00.000Z",
    updated_at: "2026-06-24T00:00:00.000Z",
    author: {
      id: overrides.author_id || "user-1",
      username: "builder",
      full_name: null,
      avatar_url: null,
      verification_status: "unverified",
    },
  };
}

describe("summarizeFeedOperations", () => {
  it("counts post categories and unique active builders", () => {
    const summary = summarizeFeedOperations(
      [
        makePost({ id: "1", author_id: "a", type: "hiring" }),
        makePost({ id: "2", author_id: "b", type: "launch" }),
        makePost({ id: "3", author_id: "b", type: "ai_build" }),
      ],
      { openJobs: 5, trendingTags: 2, suggestedProfiles: 3 },
    );

    expect(summary.hiringPosts).toBe(1);
    expect(summary.launchPosts).toBe(1);
    expect(summary.aiBuildPosts).toBe(1);
    expect(summary.activeBuilders).toBe(2);
    expect(summary.primaryAction).toBe("Review hiring signals");
  });

  it("weights comments and reposts higher than likes", () => {
    const summary = summarizeFeedOperations([
      makePost({ likes_count: 2, comments_count: 3, reposts_count: 4 }),
    ]);

    expect(summary.engagementSignals).toBe(20);
  });
});
