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
  updateThreadCategory,
  deleteThread,
  addMessageReaction,
  removeMessageReaction,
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
    const mockEqRestoreProfile = vi.fn().mockResolvedValue({ error: null });
    const mockEqRestoreThread = vi.fn().mockReturnValue({ eq: mockEqRestoreProfile });
    const mockUpdateParticipant = vi.fn().mockReturnValue({ eq: mockEqRestoreThread });

    // Mock get profile name
    const mockSingleProfile = vi.fn().mockResolvedValue({ data: { full_name: "Jane Doe", username: "janedoe", avatar_url: "avatar.png" }, error: null });
    const mockEqProfileId = vi.fn().mockReturnValue({ single: mockSingleProfile });
    const mockSelectProfile = vi.fn().mockReturnValue({ eq: mockEqProfileId });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "thread_participants") {
        return {
          update: mockUpdateParticipant,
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
      attachments: [],
      reply_to_id: null,
    });
  });

  it("fetchThreadsAction returns threads for user", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    const res = await fetchThreadsAction();
    expect(res.data).toEqual([{ id: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11" }]);
    expect(res.error).toBeNull();
  });

  it("updateThreadCategory moves only the authenticated user's inbox row", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    const mockEqProfile = vi.fn().mockResolvedValue({ error: null });
    const mockEqThread = vi.fn().mockReturnValue({ eq: mockEqProfile });
    const mockUpdate = vi.fn().mockReturnValue({ eq: mockEqThread });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "thread_participants") {
        return { update: mockUpdate };
      }
      return {};
    });

    const res = await updateThreadCategory(
      "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
      "general"
    );

    expect(res.error).toBeNull();
    expect(mockUpdate).toHaveBeenCalledWith({ inbox_category: "general" });
    expect(mockEqThread).toHaveBeenCalledWith("thread_id", "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11");
    expect(mockEqProfile).toHaveBeenCalledWith("profile_id", "user-123");
  });

  it("updateThreadCategory rejects unsupported inbox categories", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    const res = await updateThreadCategory(
      "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
      "spam" as any
    );

    expect(res.data).toBeNull();
    expect(res.error).toBe("Invalid inbox category");
    expect(_mockFrom).not.toHaveBeenCalled();
  });

  it("deleteThread soft-deletes only the authenticated user's inbox row", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    const mockEqProfile = vi.fn().mockResolvedValue({ error: null });
    const mockEqThread = vi.fn().mockReturnValue({ eq: mockEqProfile });
    const mockUpdate = vi.fn().mockReturnValue({ eq: mockEqThread });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "thread_participants") {
        return { update: mockUpdate };
      }
      return {};
    });

    const res = await deleteThread("a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11");

    expect(res.error).toBeNull();
    expect(mockUpdate).toHaveBeenCalledWith({
      deleted_at: expect.any(String),
    });
    expect(mockEqThread).toHaveBeenCalledWith("thread_id", "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11");
    expect(mockEqProfile).toHaveBeenCalledWith("profile_id", "user-123");
  });

  it("sendMessage inserts message with attachments when authenticated and participant", async () => {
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
    const mockNeqProfile = vi.fn().mockResolvedValue({ data: [], error: null });
    const mockEqParticipants = vi.fn().mockReturnValue({ neq: mockNeqProfile });
    const mockSelectParticipants = vi.fn().mockReturnValue({ eq: mockEqParticipants });

    // Mock thread participant restore
    const mockEqRestoreProfile = vi.fn().mockResolvedValue({ error: null });
    const mockEqRestoreThread = vi.fn().mockReturnValue({ eq: mockEqRestoreProfile });
    const mockUpdateParticipant = vi.fn().mockReturnValue({ eq: mockEqRestoreThread });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "thread_participants") {
        return {
          update: mockUpdateParticipant,
          select: (fields: string) => {
            if (fields === "thread_id") {
              return mockSelectParticipant();
            }
            return mockSelectParticipants();
          }
        };
      }
      if (table === "messages") {
        return { insert: mockInsertMessage };
      }
      if (table === "message_threads") {
        return { update: mockUpdateThread };
      }
      if (table === "profiles") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({ data: { billing_tier: "founder" }, error: null })
            })
          })
        };
      }
      return {};
    });

    const formData = new FormData();
    formData.append("thread_id", "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11");
    formData.append("attachments", JSON.stringify([{ name: "test.png", url: "https://x.com/test.png", type: "image/png" }]));

    const res = await sendMessage(formData);
    expect(res.error).toBeNull();
    expect(mockInsertMessage).toHaveBeenCalledWith({
      thread_id: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
      sender_id: "user-123",
      body: "",
      attachments: [{ name: "test.png", url: "https://x.com/test.png", type: "image/png" }],
      reply_to_id: null,
    });
  });

  it("addMessageReaction inserts reaction when authenticated and authorized", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    // Mock message fetch
    const mockSingleMessage = vi.fn().mockResolvedValue({ data: { thread_id: "thread-1" }, error: null });
    const mockEqMessage = vi.fn().mockReturnValue({ single: mockSingleMessage });
    const mockSelectMessage = vi.fn().mockReturnValue({ eq: mockEqMessage });

    // Mock check participant
    const mockMaybeSingleParticipant = vi.fn().mockResolvedValue({ data: { thread_id: "thread-1" }, error: null });
    const mockEqProfile = vi.fn().mockReturnValue({ maybeSingle: mockMaybeSingleParticipant });
    const mockEqThread = vi.fn().mockReturnValue({ eq: mockEqProfile });
    const mockSelectParticipant = vi.fn().mockReturnValue({ eq: mockEqThread });

    // Mock reaction insert
    const mockInsertReaction = vi.fn().mockResolvedValue({ error: null });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "messages") {
        return { select: mockSelectMessage };
      }
      if (table === "thread_participants") {
        return { select: mockSelectParticipant };
      }
      if (table === "message_reactions") {
        return { insert: mockInsertReaction };
      }
      return {};
    });

    const res = await addMessageReaction("msg-1", "🔥");
    expect(res.error).toBeNull();
    expect(mockInsertReaction).toHaveBeenCalledWith({
      message_id: "msg-1",
      user_id: "user-123",
      emoji: "🔥",
    });
  });

  it("removeMessageReaction deletes reaction when authenticated", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    // Mock message fetch
    const mockSingleMessage = vi.fn().mockResolvedValue({ data: { thread_id: "thread-1" }, error: null });
    const mockEqMessage = vi.fn().mockReturnValue({ single: mockSingleMessage });
    const mockSelectMessage = vi.fn().mockReturnValue({ eq: mockEqMessage });

    // Mock reaction delete
    const mockEqEmoji = vi.fn().mockResolvedValue({ error: null });
    const mockEqUser = vi.fn().mockReturnValue({ eq: mockEqEmoji });
    const mockEqReaction = vi.fn().mockReturnValue({ eq: mockEqUser });
    const mockDelete = vi.fn().mockReturnValue({ eq: mockEqReaction });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "messages") {
        return { select: mockSelectMessage };
      }
      if (table === "message_reactions") {
        return { delete: mockDelete };
      }
      return {};
    });

    const res = await removeMessageReaction("msg-1", "🔥");
    expect(res.error).toBeNull();
    expect(mockDelete).toHaveBeenCalled();
    expect(mockEqReaction).toHaveBeenCalledWith("message_id", "msg-1");
    expect(mockEqUser).toHaveBeenCalledWith("user_id", "user-123");
    expect(mockEqEmoji).toHaveBeenCalledWith("emoji", "🔥");
  });
});
