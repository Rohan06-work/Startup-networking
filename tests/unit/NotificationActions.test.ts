import { describe, expect, it, vi, beforeEach } from "vitest";

const { mockSupabaseClient } = vi.hoisted(() => {
  const mockFrom = vi.fn();
  return {
    mockSupabaseClient: {
      from: mockFrom,
      _mockFrom: mockFrom,
    }
  };
});

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue(mockSupabaseClient),
  createAdminClient: vi.fn().mockResolvedValue(mockSupabaseClient),
}));

import {
  createNotification,
  createNotifications,
  generateMatchSuggestionNotification,
} from "@/lib/actions/notification.actions";

describe("Notification Server Actions", () => {
  const { _mockFrom } = mockSupabaseClient;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("createNotification inserts single notification successfully", async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    _mockFrom.mockReturnValue({ insert: mockInsert });

    const notification = {
      recipient_id: "user-123",
      type: "new_post" as any,
      payload: { excerpt: "hello" },
    };

    const err = await createNotification(notification);
    expect(err).toBeNull();
    expect(mockInsert).toHaveBeenCalledWith(notification);
  });

  it("createNotifications inserts multiple notifications successfully", async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    _mockFrom.mockReturnValue({ insert: mockInsert });

    const notifications = [
      {
        recipient_id: "user-123",
        type: "new_post" as any,
        payload: { excerpt: "hello" },
      },
      {
        recipient_id: "user-456",
        type: "build_log_update" as any,
        payload: { title: "build log" },
      }
    ];

    const err = await createNotifications(notifications);
    expect(err).toBeNull();
    expect(mockInsert).toHaveBeenCalledWith(notifications);
  });

  it("generateMatchSuggestionNotification creates suggestions when conditions are met", async () => {
    // 1. mock the select count for recent suggestions
    const mockGte = vi.fn().mockResolvedValue({ count: 0, error: null });
    const mockEqType = vi.fn().mockReturnValue({ gte: mockGte });
    const mockEqRecipient = vi.fn().mockReturnValue({ eq: mockEqType });
    const mockSelectCount = vi.fn().mockReturnValue({ eq: mockEqRecipient });

    // 2. mock match recommendations select
    const recommendationsData = [
      {
        target_profile: {
          id: "target-123",
          full_name: "John Doe",
          username: "johndoe",
          avatar_url: "avatar.png",
          role: "Co-Founder",
        }
      }
    ];
    const mockLimit = vi.fn().mockResolvedValue({ data: recommendationsData, error: null });
    const mockOrder = vi.fn().mockReturnValue({ limit: mockLimit });
    const mockEqStatus = vi.fn().mockReturnValue({ order: mockOrder });
    const mockEqProfile = vi.fn().mockReturnValue({ eq: mockEqStatus });
    const mockSelectRecs = vi.fn().mockReturnValue({ eq: mockEqProfile });

    // 3. mock inserting notification
    const mockInsert = vi.fn().mockResolvedValue({ error: null });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "notifications") {
        return {
          select: mockSelectCount,
          insert: mockInsert,
        };
      }
      if (table === "match_recommendations") {
        return {
          select: mockSelectRecs,
        };
      }
      return {};
    });

    await generateMatchSuggestionNotification("user-123");

    expect(mockSelectCount).toHaveBeenCalled();
    expect(mockSelectRecs).toHaveBeenCalled();
    expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
      recipient_id: "user-123",
      type: "match_suggestion",
      payload: {
        actor_name: "John Doe",
        actor_username: "johndoe",
        actor_avatar: "avatar.png",
        role: "Co-Founder",
      }
    }));
  });
});
