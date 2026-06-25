import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockCreateAdminClient,
  mockCreateClient,
} = vi.hoisted(() => ({
  mockCreateAdminClient: vi.fn(),
  mockCreateClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: mockCreateAdminClient,
  createClient: mockCreateClient,
}));

import {
  createNotification,
  createNotifications,
  generateMatchSuggestionNotification,
  notificationCategoryForType,
} from "@/lib/actions/notification.actions";

const USER_ID = "9a6a36f2-4a9a-4d8e-a4da-39d32fd0aa31";
const RECIPIENT_ID = "9b87dc33-a1ea-4b0f-a9c7-bbb2a1f472f4";
const TARGET_ID = "7284fb24-7a1a-458e-ad1f-419a7808cc11";

function createRecentNotificationQuery(
  result: { count: number | null; error: { message: string } | null },
) {
  const gte = vi.fn().mockResolvedValue(result);
  const eqType = vi.fn().mockReturnValue({ gte });
  const eqRecipient = vi.fn().mockReturnValue({ eq: eqType });
  const select = vi.fn().mockReturnValue({ eq: eqRecipient });

  return { select, gte };
}

function createRecommendationQuery(
  result: {
    data: unknown;
    error: { message: string } | null;
  },
) {
  const maybeSingle = vi.fn().mockResolvedValue(result);
  const limit = vi.fn().mockReturnValue({ maybeSingle });
  const order = vi.fn().mockReturnValue({ limit });
  const not = vi.fn().mockReturnValue({ order });
  const gte = vi.fn().mockReturnValue({ not });
  const eqStatus = vi.fn().mockReturnValue({ gte });
  const eqProfile = vi.fn().mockReturnValue({ eq: eqStatus });
  const select = vi.fn().mockReturnValue({ eq: eqProfile });

  return { select, gte, order, limit };
}

describe("notification service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps notification types to preference categories", () => {
    expect(notificationCategoryForType("new_message")).toBe("messages");
    expect(notificationCategoryForType("match_suggestion")).toBe("matches");
    expect(notificationCategoryForType("billing_notice")).toBe("billing");
  });

  it("inserts a valid notification with the service-role client", async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    mockCreateAdminClient.mockResolvedValue({
      from: vi.fn().mockReturnValue({ insert }),
    });

    const notification = {
      recipient_id: RECIPIENT_ID,
      type: "new_post" as const,
      payload: { excerpt: "A useful product update" },
    };

    await expect(createNotification(notification)).resolves.toBeNull();
    expect(insert).toHaveBeenCalledWith(notification);
  });

  it("rejects invalid notification input before creating an admin client", async () => {
    const error = await createNotification({
      recipient_id: "not-a-uuid",
      type: "new_post",
      payload: { excerpt: "Hello" },
    });

    expect(error).toBe("Invalid notification data");
    expect(mockCreateAdminClient).not.toHaveBeenCalled();
  });

  it("uses one bulk insert and accepts an empty batch as a no-op", async () => {
    await expect(createNotifications([])).resolves.toBeNull();
    expect(mockCreateAdminClient).not.toHaveBeenCalled();

    const insert = vi.fn().mockResolvedValue({ error: null });
    mockCreateAdminClient.mockResolvedValue({
      from: vi.fn().mockReturnValue({ insert }),
    });
    const notifications = [
      {
        recipient_id: USER_ID,
        type: "new_post" as const,
        payload: { excerpt: "Hello" },
      },
      {
        recipient_id: RECIPIENT_ID,
        type: "build_log_update" as const,
        payload: { title: "Shipped onboarding" },
      },
    ];

    await expect(createNotifications(notifications)).resolves.toBeNull();
    expect(insert).toHaveBeenCalledOnce();
    expect(insert).toHaveBeenCalledWith(notifications);
  });

  it("rejects oversized batches before touching the database", async () => {
    const notifications = Array.from({ length: 101 }, () => ({
      recipient_id: USER_ID,
      type: "new_post" as const,
      payload: { excerpt: "Hello" },
    }));

    await expect(createNotifications(notifications)).resolves.toBe(
      "A notification batch cannot exceed 100 items",
    );
    expect(mockCreateAdminClient).not.toHaveBeenCalled();
  });

  it("creates a suggestion for the highest-scoring eligible match", async () => {
    const recentQuery = createRecentNotificationQuery({ count: 0, error: null });
    const recommendationQuery = createRecommendationQuery({
      data: {
        target_profile_id: TARGET_ID,
        target_profile: {
          id: TARGET_ID,
          full_name: "John Doe",
          username: "johndoe",
          avatar_url: "avatar.png",
          role: "Co-Founder",
        },
      },
      error: null,
    });
    const userClient = {
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: USER_ID } },
          error: null,
        }),
      },
      from: vi.fn((table: string) => {
        if (table === "notifications") return { select: recentQuery.select };
        if (table === "match_recommendations") {
          return { select: recommendationQuery.select };
        }
        throw new Error(`Unexpected table: ${table}`);
      }),
    };
    const insert = vi.fn().mockResolvedValue({ error: null });

    mockCreateClient.mockResolvedValue(userClient);
    mockCreateAdminClient.mockResolvedValue({
      from: vi.fn().mockReturnValue({ insert }),
    });

    await expect(generateMatchSuggestionNotification()).resolves.toBe("created");
    expect(recommendationQuery.gte).toHaveBeenCalledWith("score", 75);
    expect(recommendationQuery.order).toHaveBeenCalledWith("score", {
      ascending: false,
    });
    expect(recommendationQuery.limit).toHaveBeenCalledWith(1);
    expect(insert).toHaveBeenCalledWith({
      recipient_id: USER_ID,
      type: "match_suggestion",
      payload: {
        actor_id: TARGET_ID,
        actor_name: "John Doe",
        actor_username: "johndoe",
        actor_avatar: "avatar.png",
        role: "Co-Founder",
      },
    });
  });

  it("does not query recommendations when a recent suggestion exists", async () => {
    const recentQuery = createRecentNotificationQuery({ count: 1, error: null });
    const from = vi.fn().mockReturnValue({ select: recentQuery.select });
    mockCreateClient.mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: USER_ID } },
          error: null,
        }),
      },
      from,
    });

    await expect(generateMatchSuggestionNotification()).resolves.toBe(
      "skipped_recent",
    );
    expect(from).toHaveBeenCalledTimes(1);
    expect(mockCreateAdminClient).not.toHaveBeenCalled();
  });

  it("does nothing when there is no authenticated user", async () => {
    mockCreateClient.mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: null },
          error: null,
        }),
      },
      from: vi.fn(),
    });

    await expect(generateMatchSuggestionNotification()).resolves.toBe(
      "skipped_unauthenticated",
    );
    expect(mockCreateAdminClient).not.toHaveBeenCalled();
  });
});
