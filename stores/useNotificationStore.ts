import { create } from "zustand";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { Notification } from "@/types/notification.types";
import { playNotificationSound } from "../lib/utils/sound";
import { useUserStore } from "@/stores/useUserStore";

const MAX_VISIBLE_TOASTS = 5;

type NotificationClient = SupabaseClient<Database>;
type NotificationToast = Notification & { toastId: string };

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  toasts: NotificationToast[];
  mutationError: string | null;
  setNotifications: (notifications: Notification[]) => void;
  hydrateNotifications: (notifications: Notification[]) => void;
  addNotification: (notification: Notification) => void;
  removeToast: (toastId: string) => void;
  clearMutationError: () => void;
  setUnreadCount: (count: number) => void;
  markRead: (id: string, supabase: NotificationClient) => Promise<boolean>;
  markAllRead: (supabase: NotificationClient) => Promise<boolean>;
}

function countUnread(notifications: Notification[]): number {
  return notifications.reduce(
    (count, notification) => count + (notification.read_at ? 0 : 1),
    0,
  );
}

function syncGlobalBadge(count: number): void {
  useUserStore.getState().setNotificationCount(Math.max(0, count));
}

function sortNewestFirst(
  left: Notification,
  right: Notification,
): number {
  return Date.parse(right.created_at) - Date.parse(left.created_at);
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  toasts: [],
  mutationError: null,

  setNotifications: (notifications) => {
    const unreadCount = countUnread(notifications);
    set({ notifications: [...notifications].sort(sortNewestFirst), unreadCount });
    syncGlobalBadge(unreadCount);
  },

  hydrateNotifications: (notifications) => {
    const notificationsById = new Map(
      get().notifications.map((notification) => [
        notification.id,
        notification,
      ]),
    );

    for (const notification of notifications) {
      notificationsById.set(notification.id, notification);
    }

    const mergedNotifications = [...notificationsById.values()].sort(
      sortNewestFirst,
    );
    const unreadCount = countUnread(mergedNotifications);
    set({ notifications: mergedNotifications, unreadCount });
    syncGlobalBadge(unreadCount);
  },

  addNotification: (notification) => {
    if (get().notifications.some(({ id }) => id === notification.id)) return;

    const nextNotifications = [notification, ...get().notifications];
    const nextToasts = [
      ...get().toasts,
      {
        ...notification,
        toastId: `${notification.id}-${crypto.randomUUID()}`,
      },
    ].slice(-MAX_VISIBLE_TOASTS);
    const unreadCount = countUnread(nextNotifications);

    set({
      notifications: nextNotifications,
      unreadCount,
      toasts: nextToasts,
    });
    syncGlobalBadge(unreadCount);
    playNotificationSound();
  },

  removeToast: (toastId) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.toastId !== toastId),
    }));
  },

  clearMutationError: () => set({ mutationError: null }),

  setUnreadCount: (count) => {
    const safeCount = Math.max(0, count);
    set({ unreadCount: safeCount });
    syncGlobalBadge(safeCount);
  },

  markRead: async (id, supabase) => {
    const previousNotification = get().notifications.find(
      (notification) => notification.id === id,
    );
    if (!previousNotification || previousNotification.read_at) return true;

    const readAt = new Date().toISOString();
    const optimisticNotifications = get().notifications.map((notification) =>
      notification.id === id ? { ...notification, read_at: readAt } : notification,
    );
    const optimisticUnreadCount = countUnread(optimisticNotifications);
    set({
      notifications: optimisticNotifications,
      unreadCount: optimisticUnreadCount,
      mutationError: null,
    });
    syncGlobalBadge(optimisticUnreadCount);

    try {
      const { error } = await supabase
        .from("notifications")
        .update({ read_at: readAt })
        .eq("id", id)
        .is("read_at", null);

      if (error) throw error;
      return true;
    } catch {
      const rolledBackNotifications = get().notifications.map((notification) =>
        notification.id === id ? previousNotification : notification,
      );
      const unreadCount = countUnread(rolledBackNotifications);
      set({
        notifications: rolledBackNotifications,
        unreadCount,
        mutationError:
          "We could not mark that notification as read. Please try again.",
      });
      syncGlobalBadge(unreadCount);
      return false;
    }
  },

  markAllRead: async (supabase) => {
    const previousUnreadNotifications = new Map(
      get()
        .notifications.filter((notification) => !notification.read_at)
        .map((notification) => [notification.id, notification]),
    );
    if (previousUnreadNotifications.size === 0) return true;

    const readAt = new Date().toISOString();
    const optimisticNotifications = get().notifications.map((notification) =>
      notification.read_at ? notification : { ...notification, read_at: readAt },
    );
    set({
      notifications: optimisticNotifications,
      unreadCount: 0,
      mutationError: null,
    });
    syncGlobalBadge(0);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (authError || !user) throw authError ?? new Error("Not authenticated");

      const { error } = await supabase
        .from("notifications")
        .update({ read_at: readAt })
        .eq("recipient_id", user.id)
        .is("read_at", null);

      if (error) throw error;
      return true;
    } catch {
      const rolledBackNotifications = get().notifications.map(
        (notification) =>
          previousUnreadNotifications.get(notification.id) ?? notification,
      );
      const unreadCount = countUnread(rolledBackNotifications);
      set({
        notifications: rolledBackNotifications,
        unreadCount,
        mutationError:
          "We could not mark all notifications as read. Please try again.",
      });
      syncGlobalBadge(unreadCount);
      return false;
    }
  },
}));
