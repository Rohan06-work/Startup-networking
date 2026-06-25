import { describe, expect, it } from "vitest";
import {
  PlatformIntelligenceService,
  type FeedRankingPost,
  type JobMatchInput,
  type ProfileSignal,
  type StartupMatchInput,
} from "@/src/domain/services/PlatformIntelligenceService";

const service = new PlatformIntelligenceService();

const baseProfile: ProfileSignal = {
  id: "profile-1",
  role: "founder",
  bio: "AI infrastructure founder building developer tools and analytics for SaaS teams.",
  location: "Bengaluru",
  open_to_connect: true,
  tags: ["AI", "Developer Tools", "SaaS"],
};

describe("PlatformIntelligenceService", () => {
  it("scores complete profiles higher than sparse profiles", () => {
    const complete = service.scoreProfileCompleteness({
      ...baseProfile,
      full_name: "Aarya Shah",
      website: "https://example.com",
      linkedin_url: "https://linkedin.com/in/aarya",
      twitter_handle: "aarya",
    });

    const sparse = service.scoreProfileCompleteness({
      id: "profile-2",
      role: "candidate",
      bio: null,
      location: null,
      open_to_connect: false,
      tags: [],
    });

    expect(complete.score).toBeGreaterThan(sparse.score);
    expect(complete.missing).toHaveLength(0);
    expect(sparse.missing).toContain("bio");
  });

  it("ranks startup matches by semantic, stage, location, and hiring signals", () => {
    const startups: StartupMatchInput[] = [
      {
        id: "generic-marketplace",
        name: "Local Bazaar",
        tagline: "Neighborhood commerce",
        description: "Marketplace for local stores",
        industry: "Commerce",
        stage: "growth",
        location: "Mumbai",
        tags: ["Marketplace"],
        open_jobs_count: 0,
      },
      {
        id: "ai-devtools",
        name: "TracePilot",
        tagline: "AI analytics for developer workflows",
        description: "Developer tools for SaaS teams using AI observability.",
        industry: "Developer Tools",
        stage: "seed",
        location: "Bengaluru",
        tags: ["AI", "SaaS", "Developer Tools"],
        open_jobs_count: 3,
      },
    ];

    const matches = service.rankStartupMatches(baseProfile, startups);

    expect(matches[0].id).toBe("ai-devtools");
    expect(matches[0].score).toBeGreaterThan(matches[1].score);
    expect(matches[0].reasons.join(" ")).toMatch(/shared/i);
  });

  it("prioritizes job matches with skill overlap, remote fit, and salary alignment", () => {
    const jobs: JobMatchInput[] = [
      {
        id: "sales-role",
        title: "Enterprise Sales Lead",
        description: "Own outbound sales motion.",
        type: "full-time",
        location: "Delhi",
        is_remote: false,
        salary_min: 30000,
        salary_max: 50000,
        tags: ["Sales"],
      },
      {
        id: "ai-engineer",
        title: "AI Developer Tools Engineer",
        description: "Build AI observability and analytics for SaaS engineering teams.",
        type: "full-time",
        location: "Remote",
        is_remote: true,
        salary_min: 90000,
        salary_max: 140000,
        tags: ["AI", "Developer Tools", "SaaS"],
      },
    ];

    const matches = service.rankJobMatches(
      { ...baseProfile, preferredSalaryMin: 80000, remotePreference: "remote" },
      jobs
    );

    expect(matches[0].id).toBe("ai-engineer");
    expect(matches[0].score).toBeGreaterThan(0.7);
  });

  it("ranks feed posts using recency, engagement, content quality, and personalization", () => {
    const posts: FeedRankingPost[] = [
      {
        id: "old-viral",
        content: "Old generic update",
        type: "text",
        likes_count: 100,
        comments_count: 10,
        created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ["Commerce"],
      },
      {
        id: "fresh-relevant",
        content: "Shipping an AI developer tools launch for SaaS teams with demo and metrics.",
        type: "launch",
        likes_count: 12,
        comments_count: 4,
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        tags: ["AI", "Developer Tools"],
      },
    ];

    const ranked = service.rankFeed(baseProfile, posts);

    expect(ranked[0].id).toBe("fresh-relevant");
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score);
  });

  it("treats future activity timestamps as current instead of decaying them", () => {
    const now = new Date("2026-06-22T00:00:00.000Z");
    const futureTimestamp = new Date("2026-07-22T00:00:00.000Z");

    expect(service.activityDecayScore(futureTimestamp, now)).toBe(1);
  });

  it("normalizes the mutual-network signal before applying its ranking weight", () => {
    expect(service.mutualNetworkBoost(0)).toBe(0);
    expect(service.mutualNetworkBoost(5)).toBe(1);
    expect(service.mutualNetworkBoost(50)).toBe(1);
  });

  it("gives a meaningful lift to trusted mutual connections", () => {
    const candidate: ProfileSignal = {
      ...baseProfile,
      id: "candidate",
      role: "candidate",
      lastActiveAt: new Date(),
      mutualConnectionCount: 0,
    };

    const withoutMutuals = service.scoreFounderMatch(baseProfile, candidate);
    const withMutuals = service.scoreFounderMatch(baseProfile, {
      ...candidate,
      mutualConnectionCount: 5,
    });

    expect(withMutuals.score - withoutMutuals.score).toBeGreaterThanOrEqual(0.14);
  });
});
