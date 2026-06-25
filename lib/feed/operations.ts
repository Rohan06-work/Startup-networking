import type { PostType, PostWithAuthor } from "@/src/domain/entities/Post";

export type FeedOperationsStatus = "quiet" | "active" | "surging";

export interface FeedOperationsSummary {
  totalPosts: number;
  hiringPosts: number;
  launchPosts: number;
  aiBuildPosts: number;
  updatePosts: number;
  engagementSignals: number;
  activeBuilders: number;
  openJobs: number;
  trendingTags: number;
  suggestedProfiles: number;
  relevanceScore: number;
  status: FeedOperationsStatus;
  primaryAction: string;
}

function countByType(posts: PostWithAuthor[], type: PostType): number {
  return posts.filter((post) => post.type === type).length;
}

export function summarizeFeedOperations(
  posts: PostWithAuthor[],
  options: {
    openJobs?: number | null;
    trendingTags?: number | null;
    suggestedProfiles?: number | null;
  } = {},
): FeedOperationsSummary {
  const engagementSignals = posts.reduce(
    (total, post) =>
      total +
      (post.likes_count || 0) +
      (post.comments_count || 0) * 2 +
      (post.reposts_count || 0) * 3,
    0,
  );
  const activeBuilders = new Set(posts.map((post) => post.author_id)).size;
  const hiringPosts = countByType(posts, "hiring");
  const launchPosts = countByType(posts, "launch");
  const aiBuildPosts = countByType(posts, "ai_build");
  const updatePosts = countByType(posts, "update") + countByType(posts, "text");
  const openJobs = Math.max(0, Math.floor(options.openJobs || 0));
  const trendingTags = Math.max(0, Math.floor(options.trendingTags || 0));
  const suggestedProfiles = Math.max(0, Math.floor(options.suggestedProfiles || 0));
  const relevanceScore = Math.min(
    100,
    Math.round(posts.length * 1.4 + activeBuilders * 5 + trendingTags * 4 + suggestedProfiles * 3 + openJobs * 0.8),
  );
  const status: FeedOperationsStatus =
    relevanceScore >= 75 ? "surging" : relevanceScore >= 35 ? "active" : "quiet";

  return {
    totalPosts: posts.length,
    hiringPosts,
    launchPosts,
    aiBuildPosts,
    updatePosts,
    engagementSignals,
    activeBuilders,
    openJobs,
    trendingTags,
    suggestedProfiles,
    relevanceScore,
    status,
    primaryAction:
      hiringPosts > 0
        ? "Review hiring signals"
        : launchPosts > 0
        ? "Inspect new launches"
        : aiBuildPosts > 0
        ? "Review AI builds"
        : "Start a founder update",
  };
}
