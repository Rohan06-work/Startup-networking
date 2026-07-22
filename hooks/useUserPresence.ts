"use client";

import { useEffect, useState } from "react";
import { updateLastSeenAction } from "@/lib/actions/presence.actions";
import { formatDistanceToNow } from "date-fns";

export function useUserPresence(targetUserId?: string, targetLastSeenAt?: string | null) {
  const [isOnline, setIsOnline] = useState(false);
  const [lastSeenText, setLastSeenText] = useState<string | null>(null);

  // Periodic heartbeat for logged-in user
  useEffect(() => {
    // Initial call
    updateLastSeenAction().catch(() => {});

    // Heartbeat every 60 seconds
    const interval = setInterval(() => {
      updateLastSeenAction().catch(() => {});
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Compute status for target user
  useEffect(() => {
    if (!targetLastSeenAt) {
      setIsOnline(false);
      setLastSeenText("Offline");
      return;
    }

    const date = new Date(targetLastSeenAt);
    const diffMinutes = (Date.now() - date.getTime()) / (1000 * 60);

    if (diffMinutes < 3) {
      setIsOnline(true);
      setLastSeenText("Online");
    } else {
      setIsOnline(false);
      setLastSeenText(`Last seen ${formatDistanceToNow(date)} ago`);
    }
  }, [targetLastSeenAt]);

  return { isOnline, lastSeenText };
}
