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

    let active = true;
    let channel: any = null;

    const setup = async () => {
      // Synchronize client-side auth state from cookies
      await supabase.auth.getSession();

      if (!active) return;

      // Clean up any existing channel with the same name to prevent duplicate subscription error
      const existingChannels = supabase.getChannels();
      const duplicateChannel = existingChannels.find(
        (c) => c.topic === `notifications:${userId}` || c.topic.includes(`notifications:${userId}`)
      );
      if (duplicateChannel) {
        await supabase.removeChannel(duplicateChannel);
      }

      if (!active) return;

      channel = supabase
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
            console.log("Realtime notification event received:", payload.new);
            incrementNotifications();
            addNotification(payload.new);
          }
        )
        .subscribe((status) => {
          console.log(`Realtime notifications subscription status: ${status} for user: ${userId}`);
        });
    };

    setup();

    return () => {
      active = false;
      if (channel) {
        supabase.removeChannel(channel);
      } else {
        const existing = supabase.getChannels().find(
          (c) => c.topic === `notifications:${userId}` || c.topic.includes(`notifications:${userId}`)
        );
        if (existing) {
          supabase.removeChannel(existing);
        }
      }
    };
  }, [userId, supabase, incrementNotifications, addNotification]);
}
