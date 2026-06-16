"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Message } from "@/types/app.types";

export function useRealtimeMessages(
  threadId: string,
  onNewMessage: (message: Message) => void,
  onUpdateMessage: (message: Message) => void
) {
  const supabase = createClient();

  useEffect(() => {
    let active = true;
    let channel: any = null;

    const setup = async () => {
      // Synchronize client-side auth state
      await supabase.auth.getSession();

      if (!active) return;

      // Clean up any existing channel with the same name to prevent duplicate subscription error
      const existingChannels = supabase.getChannels();
      const duplicateChannel = existingChannels.find(c => c.topic === `thread_messages:${threadId}`);
      if (duplicateChannel) {
        await supabase.removeChannel(duplicateChannel);
      }

      if (!active) return;

      channel = supabase
        .channel(`thread_messages:${threadId}`)
        .on(
          "postgres_changes",
          {
            event: "*", // Listen to INSERT, UPDATE, etc.
            schema: "public",
            table: "messages",
            filter: `thread_id=eq.${threadId}`,
          },
          (payload) => {
            console.log("Realtime message event received:", payload.eventType, payload.new);
            if (payload.eventType === "INSERT" && active) {
              onNewMessage(payload.new as Message);
            } else if (payload.eventType === "UPDATE" && active) {
              onUpdateMessage(payload.new as Message);
            }
          }
        )
        .subscribe((status) => {
          console.log(`Realtime messages subscription status: ${status} for thread: ${threadId}`);
        });
    };

    setup();

    return () => {
      active = false;
      if (channel) {
        supabase.removeChannel(channel);
      } else {
        const existing = supabase.getChannels().find(c => c.topic === `thread_messages:${threadId}`);
        if (existing) {
          supabase.removeChannel(existing);
        }
      }
    };
  }, [threadId, supabase, onNewMessage, onUpdateMessage]);
}
