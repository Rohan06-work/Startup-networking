"use client";

import { useState, useTransition } from "react";
import { rsvpEvent } from "@/lib/actions/event.actions";

export function EventActions({
  eventId,
  initialStatus,
}: {
  eventId: string;
  initialStatus?: string | null;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div>
      <button
        type="button"
        disabled={pending || status === "going" || status === "waitlist"}
        onClick={() =>
          startTransition(async () => {
            const result = await rsvpEvent(eventId);
            if (result.error) setMessage(result.error);
            else {
              setStatus(result.status);
              setMessage(result.status === "waitlist" ? "Added to waitlist" : "RSVP confirmed");
            }
          })
        }
        className="min-h-11 rounded-xl bg-blue-600 px-4 text-xs font-black text-white disabled:opacity-60"
      >
        {pending
          ? "Saving…"
          : status === "going"
            ? "Going"
            : status === "waitlist"
              ? "Waitlisted"
              : "RSVP"}
      </button>
      {message && <p role="status" className="mt-2 text-xs font-bold text-muted-foreground">{message}</p>}
    </div>
  );
}
