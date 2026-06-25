import { beforeEach, describe, expect, it, vi } from "vitest";

const { playNotificationSound } = vi.hoisted(() => ({
  playNotificationSound: vi.fn(),
}));

vi.mock("@/lib/utils/sound", () => ({ playNotificationSound }));

import { useNotificationStore } from "@/stores/useNotificationStore";
import { useUserStore } from "@/stores/useUserStore";
import type { Notification } from "@/types/app.types";

const USER_ID = "9a6a36f2-4a9a-4d8e-a4da-39d32fd0aa31";

function makeNotification(
  id: string,
  readAt: string | null = null,
): Notification {
  return {
    id,
    recipient_id: USER_ID,
    type: "new_message",
    payload: { actor_name: "Ada" },
    read_at: readAt,
    created_at: "2026-06-18T08:00:00.000Z",
  };
}

describe("useNotificationStore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useNotificationStore.setState({
      notifications: [],
      unreadCount: 0,
      toasts: [],
      mutationError: null,
    });
    useUserStore.getState().setNotificationCount(0);
  });

  it("hydrates notifications without duplicates and keeps newest items first", () => {
    const older = makeNotification("older");
    const newer = {
      ...makeNotification("newer"),
      created_at: "2026-06-18T09:00:00.000Z",
    };

    useNotificationStore.getState().hydrateNotifications([older]);
    useNotificationStore.getState().hydrateNotifications([newer, older]);

    expect(
      useNotificationStore.getState().notifications.map(({ id }) => id),
    ).toEqual(["newer", "older"]);
    expect(useNotificationStore.getState().unreadCount).toBe(2);
    expect(useUserStore.getState().notificationCount).toBe(2);
  });

  it("ignores duplicate realtime events and caps visible toasts", () => {
    for (let index = 0; index < 7; index += 1) {
      useNotificationStore
        .getState()
        .addNotification(makeNotification(`notification-${index}`));
    }
    useNotificationStore
      .getState()
      .addNotification(makeNotification("notification-6"));

    expect(useNotificationStore.getState().notifications).toHaveLength(7);
    expect(useNotificationStore.getState().toasts).toHaveLength(5);
    expect(useNotificationStore.getState().unreadCount).toBe(7);
    expect(playNotificationSound).toHaveBeenCalledTimes(7);
  });

  it("does not write or decrement counts when an item is already read", async () => {
    const from = vi.fn();
    useNotificationStore
      .getState()
      .setNotifications([makeNotification("read", "2026-06-18T09:00:00.000Z")]);

    await expect(
      useNotificationStore.getState().markRead("read", { from } as never),
    ).resolves.toBe(true);
    expect(from).not.toHaveBeenCalled();
    expect(useNotificationStore.getState().unreadCount).toBe(0);
  });

  it("rolls back an optimistic single-item update when Supabase fails", async () => {
    const is = vi.fn().mockResolvedValue({
      error: { message: "database unavailable" },
    });
    const eq = vi.fn().mockReturnValue({ is });
    const update = vi.fn().mockReturnValue({ eq });
    const from = vi.fn().mockReturnValue({ update });
    useNotificationStore
      .getState()
      .setNotifications([makeNotification("unread")]);

    const result = await useNotificationStore
      .getState()
      .markRead("unread", { from } as never);

    expect(result).toBe(false);
    expect(useNotificationStore.getState().notifications[0].read_at).toBeNull();
    expect(useNotificationStore.getState().unreadCount).toBe(1);
    expect(useNotificationStore.getState().mutationError).toBe(
      "We could not mark that notification as read. Please try again.",
    );
  });

  it("marks all unread items and synchronizes the global badge", async () => {
    const is = vi.fn().mockResolvedValue({ error: null });
    const eq = vi.fn().mockReturnValue({ is });
    const update = vi.fn().mockReturnValue({ eq });
    const from = vi.fn().mockReturnValue({ update });
    const getUser = vi.fn().mockResolvedValue({
      data: { user: { id: USER_ID } },
      error: null,
    });
    useNotificationStore.getState().setNotifications([
      makeNotification("one"),
      makeNotification("two"),
    ]);

    const result = await useNotificationStore.getState().markAllRead({
      auth: { getUser },
      from,
    } as never);

    expect(result).toBe(true);
    expect(useNotificationStore.getState().unreadCount).toBe(0);
    expect(useUserStore.getState().notificationCount).toBe(0);
    expect(
      useNotificationStore
        .getState()
        .notifications.every((notification) => notification.read_at !== null),
    ).toBe(true);
  });
});
