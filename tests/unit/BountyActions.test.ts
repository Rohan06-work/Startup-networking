import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getBounties,
  getBountyById,
  createBounty,
  submitBounty,
  getBountySubmissions,
  reviewBountySubmission,
} from "@/lib/actions/bounty.actions";

const mockInsert = vi.fn();
const mockSelect = vi.fn();
const mockSingle = vi.fn();
const mockUpdate = vi.fn();
const mockEq = vi.fn();
const mockOrder = vi.fn();

const authMocks = vi.hoisted(() => ({
  getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-123" } }, error: null }),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      getUser: authMocks.getUser,
    },
    from: vi.fn((table: string) => {
      if (table === "bounties") {
        return {
          select: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({
              data: [
                {
                  id: "bounty-1",
                  title: "Fix Next.js hydration bug",
                  reward_amount: 500,
                  status: "open",
                },
              ],
              error: null,
            }),
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: {
                  id: "bounty-1",
                  title: "Fix Next.js hydration bug",
                  reward_amount: 500,
                  status: "open",
                },
                error: null,
              }),
            }),
          }),
          insert: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: {
                  id: "bounty-new",
                  title: "Implement Supabase Auth",
                  reward_amount: 1000,
                  status: "open",
                },
                error: null,
              }),
            }),
          }),
          update: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ error: null }),
          }),
        };
      }
      if (table === "bounty_submissions") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              order: vi.fn().mockResolvedValue({
                data: [
                  {
                    id: "sub-1",
                    bounty_id: "bounty-1",
                    submission_url: "https://github.com/pr/42",
                    status: "pending",
                  },
                ],
                error: null,
              }),
              single: vi.fn().mockResolvedValue({
                data: {
                  id: "sub-1",
                  bounty_id: "bounty-1",
                  user_id: "user-456",
                  submission_url: "https://github.com/pr/42",
                  status: "pending",
                },
                error: null,
              }),
            }),
          }),
          insert: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: {
                  id: "sub-new",
                  bounty_id: "bounty-1",
                  submission_url: "https://github.com/pr/42",
                },
                error: null,
              }),
            }),
          }),
          update: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ error: null }),
          }),
        };
      }
      if (table === "profiles") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: { reputation_score: 100 },
                error: null,
              }),
            }),
          }),
          update: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ error: null }),
          }),
        };
      }
      return {
        select: mockSelect,
        insert: mockInsert,
        update: mockUpdate,
      };
    }),
  }),
}));

describe("Bounty Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches active bounties", async () => {
    const res = await getBounties();
    expect(res.error).toBeNull();
    expect(res.data).toHaveLength(1);
    expect(res.data?.[0].title).toBe("Fix Next.js hydration bug");
  });

  it("fetches bounty by id", async () => {
    const res = await getBountyById("bounty-1");
    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("bounty-1");
  });

  it("creates a new bounty", async () => {
    const res = await createBounty({
      startup_id: "startup-1",
      title: "Implement Supabase Auth",
      reward_amount: 1000,
      skills: ["Next.js", "Supabase"],
    });
    expect(res.error).toBeNull();
    expect(res.data?.title).toBe("Implement Supabase Auth");
  });

  it("submits a PR for a bounty", async () => {
    const res = await submitBounty("bounty-1", "https://github.com/pr/42", "Ready for review");
    expect(res.error).toBeNull();
    expect(res.data?.submission_url).toBe("https://github.com/pr/42");
  });

  it("fetches submissions for a bounty", async () => {
    const res = await getBountySubmissions("bounty-1");
    expect(res.error).toBeNull();
    expect(res.data).toHaveLength(1);
    expect(res.data?.[0].submission_url).toBe("https://github.com/pr/42");
  });

  it("reviews and accepts a bounty submission", async () => {
    const res = await reviewBountySubmission("sub-1", "accepted");
    expect(res.error).toBeNull();
    expect(res.success).toBe(true);
  });

  it("gracefully falls back to demo bounties if database query encounters an error", async () => {
    const { createClient } = await import("@/lib/supabase/server");
    (createClient as any).mockResolvedValueOnce({
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: null, error: { message: "table unmigrated" } }),
        }),
      }),
    });

    const res = await getBounties();
    expect(res.error).toBeNull();
    expect(res.data).not.toBeNull();
    expect(res.data?.length).toBeGreaterThan(0);
    expect(res.data?.[0].title).toBeTruthy();
  });

  it("returns fallback demo submissions for demo bounties without querying database", async () => {
    const res = await getBountySubmissions("demo-bounty-1");
    expect(res.error).toBeNull();
    expect(res.data).not.toBeNull();
    expect(res.data?.length).toBeGreaterThan(0);
    expect(res.data?.[0].bounty_id).toBe("demo-bounty-1");
  });

  it("gracefully falls back when fetching submissions encounters a database error", async () => {
    const { createClient } = await import("@/lib/supabase/server");
    (createClient as any).mockResolvedValueOnce({
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({ data: null, error: { message: "table unmigrated" } }),
          }),
        }),
      }),
    });

    const res = await getBountySubmissions("real-bounty-id");
    expect(res.error).toBeNull();
    expect(res.data).toEqual([]);
  });
});

