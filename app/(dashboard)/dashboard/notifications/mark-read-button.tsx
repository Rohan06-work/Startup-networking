"use client";

import { markNotificationsRead } from "@/lib/actions/message.actions";

export function MarkAllReadButton() {
  return (
    <button onClick={() => markNotificationsRead()} className="text-sm text-brand-600 hover:text-brand-700 font-medium transition-colors">
      Mark all read
    </button>
  );
}
