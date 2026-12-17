import { beforeEach, describe, expect, it, vi } from "vitest";

const mockInsert = vi.fn();
const mockSelect = vi.fn();
const mockSingle = vi.fn();
const mockUpdate = vi.fn();
const mockEq = vi.fn();
const mockOr = vi.fn();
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
      if (table === "startup_partnerships") {
        return {
          insert: mockInsert.mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: mockSingle.mockResolvedValue({
                data: {
                  id: "partnership-1",
                  initiator_startup_id: "startup-a",
                  partner_startup_id: "startup-b",
                  initiator_user_id: "user-123",
                  collaboration_type: "integration",
                  title: "Joint API Integration",
                  pitch: "Let's connect our auth and dev APIs",
                  status: "pending",
                },
                error: null,
              }),
            }),
          }),
          select: mockSelect.mockReturnValue({
            or: mockOr.mockReturnValue({
              order: mockOrder.mockResolvedValue({
                data: [
                  {
                    id: "partnership-1",
                    initiator_startup_id: "startup-a",
                    partner_startup_id: "startup-b",
                    title: "Joint API Integration",
                    status: "pending",
                  },
                ],
                error: null,
              }),
            }),
          }),
          update: mockUpdate.mockReturnValue({
            eq: mockEq.mockResolvedValue({ error: null }),
          }),
        };
      }
      if (table === "startups") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: { owner_id: "owner-456", name: "Startup B" },
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "notifications") {
        return {
          insert: vi.fn().mockResolvedValue({ error: null }),
        };
      }
      return {};
    }),
  }),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Startup Partnership Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("successfully proposes a partnership between two startups", async () => {
    const { proposePartnership } = await import("@/lib/actions/partnership.actions");

    const res = await proposePartnership({
      initiatorStartupId: "startup-a",
      partnerStartupId: "startup-b",
      collaborationType: "integration",
      title: "Joint API Integration",
      pitch: "Let's connect our auth and dev APIs",
      proposedTerms: "2-week sprint pilot",
    });

    expect(res.success).toBe(true);
    expect(res.data).toBeDefined();
    expect(res.data?.id).toBe("partnership-1");
  });

  it("prevents partnership submission with missing title or pitch", async () => {
    const { proposePartnership } = await import("@/lib/actions/partnership.actions");

    const res = await proposePartnership({
      initiatorStartupId: "startup-a",
      partnerStartupId: "startup-b",
      collaborationType: "integration",
      title: "",
      pitch: "",
    });

    expect(res.success).toBe(false);
    expect(res.error).toBe("Title and proposal pitch are required.");
  });

  it("fetches partnerships for a specific startup", async () => {
    const { getStartupPartnerships } = await import("@/lib/actions/partnership.actions");

    const partnerships = await getStartupPartnerships("startup-a");
    expect(partnerships).toHaveLength(1);
    expect(partnerships[0].title).toBe("Joint API Integration");
  });

  it("updates partnership status to accepted", async () => {
    const { updatePartnershipStatus } = await import("@/lib/actions/partnership.actions");

    const res = await updatePartnershipStatus("partnership-1", "accepted");
    expect(res.success).toBe(true);
  });
});
