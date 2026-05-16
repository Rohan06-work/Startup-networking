"use client";

import { useEffect } from "react";
import { useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUserStore } from "@/stores/useUserStore";
import type { Notification } from "@/types/app.types";

export function useRealtimeNotifications(userId: string | undefined) {
  const supabase = useMemo(() => createClient(), []);
  const { incrementNotifications } = useUserStore();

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
        (_payload: { new: Notification }) => {
          incrementNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, supabase, incrementNotifications]);
}
