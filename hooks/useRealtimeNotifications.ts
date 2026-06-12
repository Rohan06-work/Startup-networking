"use client";

import { useEffect } from "react";
import { useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUserStore } from "@/stores/useUserStore";
import { useNotificationStore } from "@/stores/useNotificationStore";
import type { Notification } from "@/types/app.types";

export function useRealtimeNotifications(userId: string | undefined) {
  const supabase = useMemo(() => createClient(), []);
  const { incrementNotifications } = useUserStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `recipient_id=eq.${userId}`,
        },
        (payload: { new: Notification }) => {
          // Sync with legacy user store count
          incrementNotifications();
          // Add to new state-managed notifications list (which handles toast queueing)
          addNotification(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, supabase, incrementNotifications, addNotification]);
}

