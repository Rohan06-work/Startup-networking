"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Message } from "@/types/app.types";

export function useRealtimeMessages(
  threadId: string,
  currentUserId: string,
  onNewMessage: (message: Message) => void,
  onUpdateMessage: (message: Message) => void,
  onReadReceipt: (readerId: string) => void
) {
  const supabase = useMemo(() => createClient(), []);
  const channelRef = useRef<any>(null);
  const callbacksRef = useRef({ onNewMessage, onUpdateMessage, onReadReceipt });

  useEffect(() => {
    callbacksRef.current = { onNewMessage, onUpdateMessage, onReadReceipt };
  }, [onNewMessage, onUpdateMessage, onReadReceipt]);

  useEffect(() => {
    let active = true;

    const setup = async () => {
      await supabase.auth.getSession();

      if (!active) return;

      const existingChannels = supabase.getChannels();
      const duplicateChannel = existingChannels.find(
        (c) => c.topic === `realtime:thread_messages:${threadId}` || c.topic === `thread_messages:${threadId}`
      );
      if (duplicateChannel) {
        await supabase.removeChannel(duplicateChannel);
      }

      if (!active) return;

      const channel = supabase
        .channel(`thread_messages:${threadId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "messages",
            filter: `thread_id=eq.${threadId}`,
          },
          (payload) => {
            if (!active) return;
            if (payload.eventType === "INSERT") {
              callbacksRef.current.onNewMessage(payload.new as Message);
            } else if (payload.eventType === "UPDATE") {
              callbacksRef.current.onUpdateMessage(payload.new as Message);
            }
          }
        )
        .on(
          "broadcast",
          { event: "read_receipt" },
          ({ payload }) => {
            if (active && payload?.readerId) {
              callbacksRef.current.onReadReceipt(payload.readerId);
            }
          }
        );

      channel.subscribe();
      channelRef.current = channel;
    };

    setup();

    return () => {
      active = false;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      } else {
        const existing = supabase
          .getChannels()
          .find((c) => c.topic === `realtime:thread_messages:${threadId}` || c.topic === `thread_messages:${threadId}`);
        if (existing) {
          supabase.removeChannel(existing);
        }
      }
    };
  }, [threadId, supabase]);

  const sendReadReceipt = useCallback(() => {
    if (channelRef.current) {
      channelRef.current.send({
        type: "broadcast",
        event: "read_receipt",
        payload: { readerId: currentUserId },
      });
    }
  }, [currentUserId]);

  return { sendReadReceipt };
}
