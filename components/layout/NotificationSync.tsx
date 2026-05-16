"use client";

import { useEffect } from "react";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { useUserStore } from "@/stores/useUserStore";

interface NotificationSyncProps {
  userId?: string;
  initialUnreadCount: number;
}

export function NotificationSync({ userId, initialUnreadCount }: NotificationSyncProps) {
  const { setNotificationCount } = useUserStore();
  useRealtimeNotifications(userId);

  useEffect(() => {
    if (!userId) return;
    setNotificationCount(initialUnreadCount);
  }, [userId, initialUnreadCount, setNotificationCount]);

  return null;
}
