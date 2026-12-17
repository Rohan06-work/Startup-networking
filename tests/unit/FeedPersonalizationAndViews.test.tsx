import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { buildExecutionArenaItems, rankTrendingTopics } from "@/lib/feed/personalization";
import { PostActionBar } from "@/components/social/PostActionBar";
import { PlatformIntelligenceService } from "@/src/domain/services/PlatformIntelligenceService";

vi.mock("@/lib/actions/social.actions", () => ({
  likePost: vi.fn().mockResolvedValue({ data: null, error: null }),
  unlikePost: vi.fn().mockResolvedValue({ data: null, error: null }),
  toggleRepost: vi.fn().mockResolvedValue({ data: null, error: null, reposted: true }),
}));

vi.mock("@/components/social/PostEngagementModal", () => ({
  PostEngagementModal: () => null,
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const insertedRows: Array<{ table: string; payload: any }> = [];
const mockSingleEmpty = vi.fn().mockResolvedValue({ data: [], error: null });

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "11111111-1111-4111-8111-111111111111" } },
      }),
    },
  })),
  createAdminClient: vi.fn(async () => ({
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            gte: () => ({ limit: mockSingleEmpty }),
            eq: () => ({ limit: mockSingleEmpty }),
          }),
          maybeSingle: vi.fn().mockResolvedValue({
            data: { author_id: "33333333-3333-4333-8333-333333333333", views_count: 1 },
          }),
        }),
      }),
      insert: vi.fn(async (payload: any) => {
        insertedRows.push({ table, payload });
        return { error: null };
      }),
    }),
  })),
}));

describe("feed personalization & real view tracking", () => {
  beforeEach(() => {
    insertedRows.length = 0;
  });

  it("ranks trending topics by real velocity + user preferences", () => {
    const now = new Date("2026-12-16T10:00:00.000Z");
    const ranked = rankTrendingTopics(
      [
        {
          id: "p1",
          content: "Shipping an #ai copilot with real users",
          likes_count: 3,
          comments_count: 1,
          reposts_count: 1,
          views_count: 25,
          created_at: "2026-12-16T08:00:00.000Z",
        },
        {
          id: "p2",
          content: "Launching #saas billing tools #ai",
          likes_count: 1,
          comments_count: 0,
          reposts_count: 0,
          views_count: 10,
          created_at: "2026-12-16T09:00:00.000Z",
        },
      ],
      { preferredTopics: ["saas"], limit: 5, now },
    );

    expect(ranked.find((t) => t.slug === "saas")?.matchesPreference).toBe(true);
    expect(ranked[0].totalViews).toBeGreaterThan(0);
  });

  it("builds personalized Execution Arena items from real open bounties and jobs without synthetic XP", () => {
    const items = buildExecutionArenaItems({
      viewerRole: "candidate",
      viewerSkills: ["typescript", "nextjs"],
      viewerTopics: ["ai"],
      bounties: [
        {
          id: "b1",
          title: "NextJS TypeScript Feed Engine",
          reward_amount: 400,
          reward_currency: "USD",
          skills: ["typescript", "nextjs"],
          status: "open",
        },
      ],
      jobs: [
        {
          id: "j1",
          title: "Founding TypeScript Engineer",
          type: "full-time",
          is_remote: true,
          salary_max: 160000,
          description: "Build TypeScript AI workflows",
        },
      ],
      activeBuildersCount: 4,
      openJobsCount: 7,
    });

    expect(items.some((item) => item.subtitle.includes("250 XP"))).toBe(false);
    expect(items[0].title).toBe("NextJS TypeScript Feed Engine");
  });

  it("boosts posts matching explicit user preferredTopics in rankFeed", () => {
    const service = new PlatformIntelligenceService();
    const now = new Date("2026-12-16T10:00:00.000Z");
    const ranked = service.rankFeed(
      {
        id: "viewer",
        role: "founder",
        bio: null,
        location: null,
        open_to_connect: true,
        preferredTopics: ["robotics"],
      },
      [
        {
          id: "other",
          content: "General team update on Q4 roadmap and hiring plans",
          type: "text",
          likes_count: 1,
          comments_count: 0,
          views_count: 5,
          created_at: "2026-12-16T09:30:00.000Z",
        },
        {
          id: "preferred",
          content: "New actuator prototype benchmark #robotics",
          type: "text",
          likes_count: 1,
          comments_count: 0,
          views_count: 5,
          created_at: "2026-12-16T09:30:00.000Z",
        },
      ],
      now,
    );

    expect(ranked[0].id).toBe("preferred");
    expect(ranked[0].reasons.some((r) => r.includes("#robotics"))).toBe(true);
  });

  it("renders exact real views count in PostActionBar without synthetic multiplication", () => {
    render(
      <PostActionBar
        postId="11111111-1111-4111-8111-111111111111"
        initialLiked={false}
        initialLikesCount={5}
        initialReposted={false}
        initialRepostsCount={0}
        commentsCount={2}
        viewsCount={0}
      />,
    );

    const viewButton = screen.getByTitle("View post reach analytics");
    expect(viewButton).toHaveTextContent("0");
  });

  it("writes real views to profile_views and post_views tables", async () => {
    const { trackProfileView } = await import("@/lib/actions/analytics.actions");
    const { recordPostViewAction } = await import("@/lib/actions/post-analytics.actions");

    await trackProfileView("22222222-2222-4222-8222-222222222222");
    await recordPostViewAction("44444444-4444-4444-8444-444444444444");

    expect(insertedRows.some((r) => r.table === "profile_views")).toBe(true);
    expect(insertedRows.some((r) => r.table === "product_analytics")).toBe(true);
    expect(insertedRows.some((r) => r.table === "post_views")).toBe(true);
  });
});
