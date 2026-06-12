import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

export interface PresenceUser {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
  online_at: string;
}

export interface TypingUser {
  userId: string;
  username: string;
  full_name: string;
}

export function useRealtimePresence(
  channelKey: string,
  user: { id: string; username: string; full_name?: string | null; avatar_url?: string | null } | null
) {
  const [onlineUsers, setOnlineUsers] = useState<Record<string, PresenceUser>>({});
  const [typingUsers, setTypingUsers] = useState<Record<string, TypingUser & { timestamp: number }>>({});
  const supabase = createClient();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const typingTimeoutRef = useRef<Record<string, NodeJS.Timeout>>({});

  useEffect(() => {
    if (!user || !channelKey) return;

    // Create a presence channel for the specific chat room or DM thread
    const channel = supabase.channel(`presence:${channelKey}`, {
      config: {
        presence: {
          key: user.id,
        },
      },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        const users: Record<string, PresenceUser> = {};
        Object.entries(state).forEach(([key, presenceItems]) => {
          if (presenceItems && presenceItems[0]) {
            users[key] = presenceItems[0] as unknown as PresenceUser;
          }
        });
        setOnlineUsers(users);
      })
      .on("broadcast", { event: "typing" }, ({ payload }) => {
        const { userId, username, full_name, isTyping } = payload;

        if (typingTimeoutRef.current[userId]) {
          clearTimeout(typingTimeoutRef.current[userId]);
        }

        if (isTyping) {
          setTypingUsers((prev) => ({
            ...prev,
            [userId]: { userId, username, full_name, timestamp: Date.now() },
          }));

          // Automatically clear typing indicators if user stops typing (silence timeout)
          typingTimeoutRef.current[userId] = setTimeout(() => {
            setTypingUsers((prev) => {
              const next = { ...prev };
              delete next[userId];
              return next;
            });
          }, 3000);
        } else {
          setTypingUsers((prev) => {
            const next = { ...prev };
            delete next[userId];
            return next;
          });
        }
      });

    channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await channel.track({
          id: user.id,
          username: user.username,
          full_name: user.full_name || user.username,
          avatar_url: user.avatar_url || null,
          online_at: new Date().toISOString(),
        });
      }
    });

    channelRef.current = channel;

    return () => {
      // Clear all active typing timeouts for this channel session
      Object.values(typingTimeoutRef.current).forEach(clearTimeout);
      supabase.removeChannel(channel);
    };
  }, [channelKey, user?.id, supabase]);

  const setTyping = (isTyping: boolean) => {
    if (!channelRef.current || !user) return;
    channelRef.current.send({
      type: "broadcast",
      event: "typing",
      payload: {
        userId: user.id,
        username: user.username,
        full_name: user.full_name || user.username,
        isTyping,
      },
    });
  };

  return {
    onlineUsers,
    typingUsers: Object.values(typingUsers),
    setTyping,
  };
}
