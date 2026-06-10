"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { markNotificationsRead } from "@/lib/actions/message.actions";
import { useUserStore } from "@/stores/useUserStore";

export function MarkAllReadButton() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { setNotificationCount } = useUserStore();

  function handleMarkAllRead() {
    startTransition(async () => {
      await markNotificationsRead();
      setNotificationCount(0);
      router.refresh();
    });
  }

  return (
    <button
      onClick={handleMarkAllRead}
      disabled={isPending}
      className="inline-flex items-center justify-center rounded-xl border border-blue-500/20 bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-[0_10px_20px_-14px_rgba(37,99,235,0.95)] transition-colors hover:bg-blue-700 disabled:opacity-60"
    >
      {isPending ? "Marking..." : "Mark all read"}
    </button>
  );
}
