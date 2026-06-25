"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Message } from "@/types/app.types";

export function useRealtimeMessages(
  threadId: string,
  currentUserId: string,
  onNewMessage: (message: Message) => void,
  onUpdateMessage: (message: Message) => void,
  onReadReceipt: (readerId: string) => void
) {
  const supabase = createClient();
  const channelRef = useRef<any>(null);

  useEffect(() => {
    let active = true;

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

      const channel = supabase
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
        .on(
          "broadcast",
          { event: "read_receipt" },
          ({ payload }) => {
            console.log("Realtime read receipt broadcast received from:", payload.readerId);
            if (active) {
              onReadReceipt(payload.readerId);
            }
          }
        );

      channel.subscribe((status) => {
        console.log(`Realtime messages subscription status: ${status} for thread: ${threadId}`);
      });

      channelRef.current = channel;
    };

    setup();

    return () => {
      active = false;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      } else {
        const existing = supabase.getChannels().find(c => c.topic === `thread_messages:${threadId}`);
        if (existing) {
          supabase.removeChannel(existing);
        }
      }
    };
  }, [threadId, supabase, onNewMessage, onUpdateMessage, onReadReceipt]);

  const sendReadReceipt = () => {
    if (channelRef.current) {
      channelRef.current.send({
        type: "broadcast",
        event: "read_receipt",
        payload: { readerId: currentUserId }
      });
    }
  };

  return { sendReadReceipt };
}
