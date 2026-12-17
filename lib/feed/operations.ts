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

export interface FeedTrendSignal {
  likes_count?: number | null;
  comments_count?: number | null;
  reposts_count?: number | null;
  views_count?: number | null;
  created_at: string;
}

/**
 * Gives recent conversation and reshares more weight than historical totals.
 * This keeps the Trending view useful instead of turning it into an all-time
 * popularity list.
 */
export function calculateFeedTrendingScore(signal: FeedTrendSignal, now = new Date()): number {
  const publishedAt = new Date(signal.created_at).getTime();
  const ageHours = Number.isFinite(publishedAt)
    ? Math.max(1, (now.getTime() - publishedAt) / 36e5)
    : 72;
  const engagement =
    Math.max(0, signal.likes_count || 0) +
    Math.max(0, signal.comments_count || 0) * 2 +
    Math.max(0, signal.reposts_count || 0) * 3 +
    Math.log1p(Math.max(0, signal.views_count || 0)) * 0.35;
  const velocity = Math.log1p(engagement) / Math.pow(ageHours, 0.7);
  const freshness = Math.exp(-ageHours / 72);

  return Math.round((velocity + freshness) * 1000) / 1000;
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

/**
 * Calculates Adamic-Adar Network Closeness Index between viewer and author:
 * A(x, y) = sum_{u in N(x) intersect N(y)} 1 / log(max(|N(u)|, 2))
 */
export function calculateAdamicAdarCloseness(
  viewerConnections: Set<string>,
  authorConnections: Set<string>,
  connectionDegreeMap: Map<string, number> = new Map(),
): number {
  if (viewerConnections.size === 0 || authorConnections.size === 0) return 0;

  let index = 0;
  for (const mutualUser of viewerConnections) {
    if (authorConnections.has(mutualUser)) {
      const degree = Math.max(connectionDegreeMap.get(mutualUser) || 5, 2);
      index += 1 / Math.log(degree);
    }
  }

  return Math.round(index * 1000) / 1000;
}

/**
 * Ranks feed posts using Adamic-Adar network closeness combined with engagement signals
 */
export function rankFeedByAdamicAdarCloseness(
  posts: PostWithAuthor[],
  viewerId: string,
  networkGraph: Map<string, Set<string>>,
  connectionDegreeMap: Map<string, number> = new Map(),
): (PostWithAuthor & { adamicAdarScore?: number })[] {
  const viewerConnections = networkGraph.get(viewerId) || new Set();

  return [...posts]
    .map((post) => {
      const isSelf = post.author_id === viewerId;
      const isDirectConnection = viewerConnections.has(post.author_id);
      const authorConnections = networkGraph.get(post.author_id) || new Set();

      const adamicAdarScore = isSelf
        ? 5.0
        : calculateAdamicAdarCloseness(viewerConnections, authorConnections, connectionDegreeMap) +
          (isDirectConnection ? 2.5 : 0);

      const engagementScore =
        (post.likes_count || 0) * 0.5 +
        (post.comments_count || 0) * 1.5 +
        (post.reposts_count || 0) * 2.0;

      const totalScore = adamicAdarScore * 10 + engagementScore;

      return {
        ...post,
        adamicAdarScore: Math.round(adamicAdarScore * 100) / 100,
        _feedScore: totalScore,
      };
    })
    .sort((a: any, b: any) => b._feedScore - a._feedScore);
}
