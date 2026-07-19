import { describe, expect, it, vi, beforeEach } from "vitest";

const { mockSupabaseClient } = vi.hoisted(() => {
  const mockGetUser = vi.fn();
  const mockFrom = vi.fn();
  return {
    mockSupabaseClient: {
      auth: {
        getUser: mockGetUser,
      },
      from: mockFrom,
      _mockGetUser: mockGetUser,
      _mockFrom: mockFrom,
    },
  };
});

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue(mockSupabaseClient),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { syncTelemetry, refreshFounderScore } from "@/lib/actions/growth.actions";

describe("Proof-of-Execution (PoE) Protocol Actions", () => {
  const { _mockGetUser, _mockFrom } = mockSupabaseClient;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("syncTelemetry correctly adds github commits and recalculates score", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    // Mock DB queries for founder_scores select
    const mockScoresRow = {
      github_commits_count: 10,
      linear_tickets_completed: 5,
      stripe_revenue_usd: 1000,
      revenue_growth_rate: 10,
      launches_count: 1,
      successful_hires_count: 1,
      endorsements_count: 2,
      collaborations_count: 1,
      open_source_points: 0,
      build_streak_days: 4,
    };

    const mockSingleScore = vi.fn().mockResolvedValue({
      data: mockScoresRow,
      error: null,
    });

    const mockSelectScores = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: mockSingleScore,
      }),
    });

    const mockUpsertScores = vi.fn().mockResolvedValue({ error: null });

    const mockInsertLogs = vi.fn().mockResolvedValue({ error: null });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "profiles") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: {
                  id: "user-123",
                  full_name: "John Builder",
                  username: "johnb",
                  avatar_url: "https://avatar.png",
                  verification_status: "trusted",
                  billing_tier: "founder",
                },
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "founder_scores") {
        return {
          select: mockSelectScores,
          upsert: mockUpsertScores,
        };
      }
      if (table === "launches") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ count: 1, error: null }),
          }),
        };
      }
      if (table === "applications") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              in: vi.fn().mockResolvedValue({ count: 1, error: null }),
            }),
          }),
        };
      }
      if (table === "founder_endorsements") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ count: 2, error: null }),
          }),
        };
      }
      if (table === "connections") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              or: vi.fn().mockResolvedValue({ count: 1, error: null }),
            }),
          }),
        };
      }
      if (table === "jobs") {
        return {
          select: vi.fn().mockReturnValue({
            in: vi.fn().mockResolvedValue({ data: [], error: null })
          })
        };
      }
      if (table === "startup_members") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ data: [], error: null })
          })
        };
      }
      if (table === "build_logs") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                limit: vi.fn().mockResolvedValue({ data: [], error: null }),
              }),
              gte: vi.fn().mockResolvedValue({ count: 0, error: null }),
            }),
          }),
          insert: mockInsertLogs,
        };
      }
      if (table === "posts") {
        return {
          insert: vi.fn().mockResolvedValue({ error: null }),
        };
      }
      if (table === "founder_score_events" || table === "growth_events") {
        return {
          insert: vi.fn().mockResolvedValue({ error: null }),
        };
      }
      return {};
    });

    const res = await syncTelemetry("github", { githubCommitsCount: 5 });

    expect(res.error).toBeNull();
    expect(res.data?.score).toBeDefined();

    // Verify database updates were made with next value 10 + 5 = 15
    expect(mockUpsertScores).toHaveBeenCalledWith(
      expect.objectContaining({
        profile_id: "user-123",
        github_commits_count: 15,
      })
    );

    // Verify build log creation
    expect(mockInsertLogs).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Pushed 5 commits to GitHub",
        stage: "users",
        metric_name: "github",
        metric_value: 5,
      })
    );
  });
});
