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
  createAdminClient: vi.fn().mockResolvedValue(mockSupabaseClient),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/actions/notification.actions", () => ({
  createNotifications: vi.fn().mockResolvedValue(null),
}));

vi.mock("@/lib/queries/message.queries", () => ({
  getThreadsForUser: vi.fn().mockResolvedValue([{ id: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11" }]),
}));

import {
  sendMessage,
  fetchThreadsAction,
} from "@/lib/actions/message.actions";

describe("Message Server Actions", () => {
  const { _mockGetUser, _mockFrom } = mockSupabaseClient;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sendMessage returns error when not authenticated", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: null } });
    const formData = new FormData();
    formData.append("body", "hello");
    formData.append("thread_id", "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11");

    const res = await sendMessage(formData);
    expect(res.data).toBeNull();
    expect(res.error).toBe("Not authenticated");
  });

  it("sendMessage inserts message when authenticated and participant", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    // Mock check if participant
    const mockMaybeSingle = vi.fn().mockResolvedValue({ data: { thread_id: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11" }, error: null });
    const mockEqProfile = vi.fn().mockReturnValue({ maybeSingle: mockMaybeSingle });
    const mockEqThread = vi.fn().mockReturnValue({ eq: mockEqProfile });
    const mockSelectParticipant = vi.fn().mockReturnValue({ eq: mockEqThread });

    // Mock message insert
    const mockInsertMessage = vi.fn().mockResolvedValue({ error: null });

    // Mock thread update timestamp
    const mockEqUpdateThread = vi.fn().mockResolvedValue({ error: null });
    const mockUpdateThread = vi.fn().mockReturnValue({ eq: mockEqUpdateThread });

    // Mock fetch other participants
    const mockNeqProfile = vi.fn().mockResolvedValue({ data: [{ profile_id: "user-456" }], error: null });
    const mockEqParticipants = vi.fn().mockReturnValue({ neq: mockNeqProfile });
    const mockSelectParticipants = vi.fn().mockReturnValue({ eq: mockEqParticipants });

    // Mock get profile name
    const mockSingleProfile = vi.fn().mockResolvedValue({ data: { full_name: "Jane Doe", username: "janedoe", avatar_url: "avatar.png" }, error: null });
    const mockEqProfileId = vi.fn().mockReturnValue({ single: mockSingleProfile });
    const mockSelectProfile = vi.fn().mockReturnValue({ eq: mockEqProfileId });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "thread_participants") {
        return {
          select: (fields: string) => {
            if (fields === "thread_id") {
              return mockSelectParticipant();
            }
            return mockSelectParticipants();
          }
        };
      }
      if (table === "messages") {
        return {
          insert: mockInsertMessage,
        };
      }
      if (table === "message_threads") {
        return {
          update: mockUpdateThread,
        };
      }
      if (table === "profiles") {
        return {
          select: vi.fn().mockImplementation((fields: string) => {
            if (fields === "billing_tier") {
              return {
                eq: vi.fn().mockReturnValue({
                  single: vi.fn().mockResolvedValue({ data: { billing_tier: "founder" }, error: null })
                })
              };
            }
            return mockSelectProfile();
          })
        };
      }
      return {};
    });

    const formData = new FormData();
    formData.append("body", "hello");
    formData.append("thread_id", "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11");

    const res = await sendMessage(formData);
    expect(res.error).toBeNull();
    expect(mockInsertMessage).toHaveBeenCalledWith({
      thread_id: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
      sender_id: "user-123",
      body: "hello",
    });
  });

  it("fetchThreadsAction returns threads for user", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    const res = await fetchThreadsAction();
    expect(res.data).toEqual([{ id: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11" }]);
    expect(res.error).toBeNull();
  });
});
