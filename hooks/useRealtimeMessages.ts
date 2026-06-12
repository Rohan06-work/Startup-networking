"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { Message } from "@/types/app.types";

export function useRealtimeMessages(threadId: string) {
  const supabase = createClient();
  const queryClient = useQueryClient();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    const channel = supabase
      .channel(`thread:${threadId}`)
      .on(
        "postgres_changes",
        {
          event: "*", // Listen to INSERT, UPDATE, etc.
          schema: "public",
          table: "messages",
          filter: `thread_id=eq.${threadId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newMessage = payload.new as Message;
            queryClient.setQueryData(
              ["messages", threadId],
              (old: Message[] | undefined) => {
                // Prevent duplicate inserts
                if (old?.some((m) => m.id === newMessage.id)) return old;
                return [...(old ?? []), newMessage];
              }
            );
          } else if (payload.eventType === "UPDATE") {
            const updatedMessage = payload.new as Message;
            queryClient.setQueryData(
              ["messages", threadId],
              (old: Message[] | undefined) =>
                old?.map((m) => (m.id === updatedMessage.id ? updatedMessage : m)) ?? []
            );
          }
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [threadId, queryClient, supabase]);
}

