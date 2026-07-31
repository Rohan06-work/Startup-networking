import { describe, it, expect } from "vitest";
import {
  calculateAdamicAdarCloseness,
  rankFeedByAdamicAdarCloseness,
} from "@/lib/feed/operations";
import type { PostWithAuthor } from "@/src/domain/entities/Post";

describe("Adamic-Adar Feed Ranking Engine (lib/feed/operations.ts)", () => {
  const viewerId = "user-viewer";
  const directFriendId = "user-friend";
  const mutualFriendId = "user-mutual";
  const strangerId = "user-stranger";
  const hubNodeId = "user-hub"; // High-degree node (influencer)

  const networkGraph = new Map<string, Set<string>>([
    [viewerId, new Set([directFriendId, hubNodeId])],
    [directFriendId, new Set([viewerId, mutualFriendId, hubNodeId])],
    [mutualFriendId, new Set([directFriendId, hubNodeId])],
    [strangerId, new Set([])],
    [hubNodeId, new Set([viewerId, directFriendId, mutualFriendId, "u1", "u2", "u3", "u4", "u5", "u6", "u7", "u8"])],
  ]);

  const connectionDegreeMap = new Map<string, number>([
    [directFriendId, 3],
    [hubNodeId, 11],
  ]);

  it("calculates Adamic-Adar closeness index correctly weighted by node degree", () => {
    const viewerConn = networkGraph.get(viewerId)!;
    const friendConn = networkGraph.get(directFriendId)!;
    const strangerConn = networkGraph.get(strangerId)!;

    const closenessFriend = calculateAdamicAdarCloseness(viewerConn, friendConn, connectionDegreeMap);
    const closenessStranger = calculateAdamicAdarCloseness(viewerConn, strangerConn, connectionDegreeMap);

    expect(closenessFriend).toBeGreaterThan(0);
    expect(closenessStranger).toBe(0);
  });

  it("ranks feed posts prioritizing mutual network closeness", () => {
    const posts: PostWithAuthor[] = [
      {
        id: "post-stranger",
        author_id: strangerId,
        content: "Hello from stranger",
        type: "text",
        created_at: new Date().toISOString(),
        likes_count: 5,
        comments_count: 1,
      } as any,
      {
        id: "post-friend",
        author_id: directFriendId,
        content: "New SaaS launch!",
        type: "launch",
        created_at: new Date().toISOString(),
        likes_count: 2,
        comments_count: 1,
      } as any,
    ];

    const ranked = rankFeedByAdamicAdarCloseness(posts, viewerId, networkGraph, connectionDegreeMap);
    expect(ranked[0].id).toBe("post-friend"); // Friend outranks stranger despite stranger having more raw likes
  });
});
