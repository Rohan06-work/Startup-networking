"use client";

import { useEffect } from "react";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { useUserStore } from "@/stores/useUserStore";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { createClient } from "@/lib/supabase/client";

interface NotificationSyncProps {
  userId?: string;
  initialUnreadCount: number;
}

export function NotificationSync({ userId, initialUnreadCount }: NotificationSyncProps) {
  const { setNotificationCount } = useUserStore();
  const { setNotifications } = useNotificationStore();
  
  useRealtimeNotifications(userId);

  useEffect(() => {
    if (!userId) return;
    setNotificationCount(initialUnreadCount);
  }, [userId, initialUnreadCount, setNotificationCount]);

  useEffect(() => {
    if (!userId) return;

    const supabase = createClient();

    async function loadInitialNotifications() {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("recipient_id", userId as string)
        .order("created_at", { ascending: false })
        .limit(20);

      if (!error && data) {
        setNotifications(data as any[]);
      }
    }

    loadInitialNotifications();
  }, [userId, setNotifications]);

  return null;
}

