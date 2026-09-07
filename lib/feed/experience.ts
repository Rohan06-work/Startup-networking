import { calculateFeedTrendingScore, type FeedTrendSignal } from "./operations";

export interface FeedSpotlightPost extends FeedTrendSignal {
  id: string;
}

export function getNextFeedSpotlight<T extends FeedSpotlightPost>(posts: T[], now = new Date()): T | undefined {
  return [...posts].sort((left, right) => {
    const scoreDifference = calculateFeedTrendingScore(right, now) - calculateFeedTrendingScore(left, now);
    if (scoreDifference !== 0) return scoreDifference;
    return new Date(right.created_at).getTime() - new Date(left.created_at).getTime();
  })[0];
}

export function isSavedFeedPost(savedPostIds: ReadonlySet<string>, postId: string): boolean {
  return savedPostIds.has(postId);
}
