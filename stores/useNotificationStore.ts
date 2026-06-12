import { create } from "zustand";
import type { Notification } from "@/types/app.types";
import { playNotificationSound } from "@/lib/utils/sound";

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  toasts: Array<Notification & { toastId: string }>;
  setNotifications: (notifications: Notification[]) => void;
  addNotification: (notification: Notification) => void;
  removeToast: (toastId: string) => void;
  setUnreadCount: (count: number) => void;
  markRead: (id: string, supabase: any) => Promise<void>;
  markAllRead: (supabase: any) => Promise<void>;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  toasts: [],
  setNotifications: (notifications) => {
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.read_at).length,
    });
  },
  addNotification: (notification) => {
    set((state) => {
      // Avoid duplicate notifications in the list
      if (state.notifications.some((n) => n.id === notification.id)) {
        return state;
      }
      
      const newNotifications = [notification, ...state.notifications];
      const newToasts = [...state.toasts, { ...notification, toastId: `${notification.id}-${Date.now()}` }];
      
      // Play chime when new toast is pushed
      playNotificationSound();

      return {
        notifications: newNotifications,
        unreadCount: state.unreadCount + 1,
        toasts: newToasts,
      };
    });
  },
  removeToast: (toastId) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.toastId !== toastId),
    }));
  },
  setUnreadCount: (count) => set({ unreadCount: count }),
  markRead: async (id, supabase) => {
    set((state) => {
      const nextList = state.notifications.map((n) =>
        n.id === id ? { ...n, read_at: new Date().toISOString() } : n
      );
      return {
        notifications: nextList,
        unreadCount: Math.max(0, state.unreadCount - 1),
      };
    });
    
    // Sync state to db
    await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
  },
  markAllRead: async (supabase) => {
    set((state) => {
      const nextList = state.notifications.map((n) => ({
        ...n,
        read_at: new Date().toISOString(),
      }));
      return {
        notifications: nextList,
        unreadCount: 0,
      };
    });

    // Sync state to db
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from("notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("recipient_id", user.id)
        .is("read_at", null);
    }
  },
}));
