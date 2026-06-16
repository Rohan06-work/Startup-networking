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
    }
  };
});

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue(mockSupabaseClient),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { removeConnection } from "@/lib/actions/profile.actions";
import { getUserConnections } from "@/lib/queries/connection.queries";

describe("Connection Server Actions and Queries", () => {
  const { _mockGetUser, _mockFrom } = mockSupabaseClient;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("removeConnection returns error when not authenticated", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: null } });
    const res = await removeConnection("conn-1");
    expect(res.data).toBeNull();
    expect(res.error).toBe("Not authenticated");
  });

  it("removeConnection deletes connection when authenticated", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });
    const mockOr = vi.fn().mockResolvedValue({ error: null });
    const mockEq = vi.fn().mockReturnValue({ or: mockOr });
    const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });

    const mockSingle = vi.fn().mockResolvedValue({ data: { id: "user-123", username: "user123" }, error: null });
    const mockProfileEq = vi.fn().mockReturnValue({ single: mockSingle });
    const mockProfileSelect = vi.fn().mockReturnValue({ eq: mockProfileEq });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "connections") {
        return {
          delete: mockDelete,
        };
      }
      if (table === "profiles") {
        return {
          select: mockProfileSelect,
        };
      }
      return {};
    });

    const res = await removeConnection("conn-1");
    expect(res.error).toBeNull();
    expect(mockDelete).toHaveBeenCalled();
    expect(mockEq).toHaveBeenCalledWith("id", "conn-1");
    expect(mockOr).toHaveBeenCalledWith("requester_id.eq.user-123,addressee_id.eq.user-123");
  });

  it("getUserConnections returns empty array on DB error", async () => {
    const mockOrder = vi.fn().mockResolvedValue({ data: null, error: { message: "DB error" } });
    const mockOr = vi.fn().mockReturnValue({ order: mockOrder });
    const mockSelect = vi.fn().mockReturnValue({ or: mockOr });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "connections") {
        return {
          select: mockSelect,
        };
      }
      return {};
    });

    const res = await getUserConnections("user-123");
    expect(res).toEqual([]);
  });

  it("getUserConnections queries and maps connections correctly", async () => {
    const mockData = [
      {
        id: "conn-1",
        status: "accepted",
        created_at: "2026-06-16T19:00:00Z",
        requester: { id: "user-123", username: "user123", full_name: "User 123", avatar_url: null, role: "founder", bio: null, location: null },
        addressee: { id: "user-456", username: "user456", full_name: "User 456", avatar_url: null, role: "candidate", bio: null, location: null }
      },
      {
        id: "conn-2",
        status: "pending",
        created_at: "2026-06-16T18:00:00Z",
        requester: { id: "user-789", username: "user789", full_name: "User 789", avatar_url: null, role: "founder", bio: null, location: null },
        addressee: { id: "user-123", username: "user123", full_name: "User 123", avatar_url: null, role: "founder", bio: null, location: null }
      }
    ];

    const mockOrder = vi.fn().mockResolvedValue({ data: mockData, error: null });
    const mockOr = vi.fn().mockReturnValue({ order: mockOrder });
    const mockSelect = vi.fn().mockReturnValue({ or: mockOr });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "connections") {
        return {
          select: mockSelect,
        };
      }
      return {};
    });

    const res = await getUserConnections("user-123");
    expect(res).toHaveLength(2);
    
    // Check first connection (outgoing accepted connection to user-456)
    expect(res[0]).toEqual({
      connectionId: "conn-1",
      status: "accepted",
      createdAt: "2026-06-16T19:00:00Z",
      isOutgoing: true,
      profile: { id: "user-456", username: "user456", full_name: "User 456", avatar_url: null, role: "candidate", bio: null, location: null }
    });

    // Check second connection (incoming pending request from user-789)
    expect(res[1]).toEqual({
      connectionId: "conn-2",
      status: "pending",
      createdAt: "2026-06-16T18:00:00Z",
      isOutgoing: false,
      profile: { id: "user-789", username: "user789", full_name: "User 789", avatar_url: null, role: "founder", bio: null, location: null }
    });
  });
});
