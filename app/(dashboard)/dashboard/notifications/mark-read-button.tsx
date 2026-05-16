"use client";

import { useTransition } from "react";
import { markNotificationsRead } from "@/lib/actions/message.actions";
import { useUserStore } from "@/stores/useUserStore";

export function MarkAllReadButton() {
  const [isPending, startTransition] = useTransition();
  const { setNotificationCount } = useUserStore();

  function handleMarkAllRead() {
    startTransition(async () => {
      await markNotificationsRead();
      setNotificationCount(0);
    });
  }

  return (
    <button
      onClick={handleMarkAllRead}
      disabled={isPending}
      className="text-sm text-brand-600 hover:text-brand-700 font-medium transition-colors disabled:opacity-60"
    >
      {isPending ? "Marking..." : "Mark all read"}
    </button>
  );
}
