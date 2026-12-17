import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  const supabase = useMemo(() => createClient(), []);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const typingTimeoutRef = useRef<Record<string, NodeJS.Timeout>>({});
  const userRef = useRef(user);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    if (!user || !channelKey) return;

    let active = true;
    let channel: any = null;

    const setup = async () => {
      // Synchronize client-side auth state
      await supabase.auth.getSession();

      if (!active) return;

      // Clean up any existing channel with the same name to prevent "callbacks after subscribe" error
      const existingChannels = supabase.getChannels();
      const duplicateChannel = existingChannels.find(c => c.topic === `presence:${channelKey}`);
      if (duplicateChannel) {
        await supabase.removeChannel(duplicateChannel);
      }

      if (!active) return;

      channel = supabase.channel(`presence:${channelKey}`, {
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
          Object.entries(state).forEach(([key, presenceItems]: [string, any]) => {
            if (presenceItems && presenceItems[0]) {
              users[key] = presenceItems[0] as unknown as PresenceUser;
            }
          });
          setOnlineUsers(users);
        })
        .on("broadcast", { event: "typing" }, ({ payload }: { payload: any }) => {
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

      channel.subscribe(async (status: string) => {
        if (status === "SUBSCRIBED" && active) {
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
    };

    setup();

    return () => {
      active = false;
      // Clear all active typing timeouts for this channel session
      Object.values(typingTimeoutRef.current).forEach(clearTimeout);
      if (channel) {
        supabase.removeChannel(channel);
      } else {
        const existing = supabase.getChannels().find(c => c.topic === `presence:${channelKey}`);
        if (existing) {
          supabase.removeChannel(existing);
        }
      }
    };
  }, [channelKey, user?.id, supabase]);

  const setTyping = useCallback((isTyping: boolean) => {
    const currentUser = userRef.current;
    if (!channelRef.current || !currentUser) return;
    channelRef.current.send({
      type: "broadcast",
      event: "typing",
      payload: {
        userId: currentUser.id,
        username: currentUser.username,
        full_name: currentUser.full_name || currentUser.username,
        isTyping,
      },
    });
  }, []);

  return {
    onlineUsers,
    typingUsers: Object.values(typingUsers).filter((tu) => tu.userId !== user?.id),
    setTyping,
  };
}
