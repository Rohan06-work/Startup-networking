"use client";

import { useState, useTransition } from "react";
import { Ban, Flag } from "lucide-react";
import { reportContent, toggleBlockProfile } from "@/lib/actions/trust.actions";

export function TrustActions({ founderId }: { founderId: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await reportContent({
              targetType: "profile",
              targetId: founderId,
              reason: "other",
              details: "Submitted from the profile trust controls.",
            });
            setMessage(result.error || "Report submitted for review");
          })
        }
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 text-xs font-bold text-muted-foreground"
      >
        <Flag className="h-4 w-4" /> Report
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await toggleBlockProfile(founderId);
            setMessage(result.error || (result.blocked ? "Profile blocked" : "Profile unblocked"));
          })
        }
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-red-500/20 px-4 text-xs font-bold text-red-600"
      >
        <Ban className="h-4 w-4" /> Block
      </button>
      {message && <p role="status" className="w-full text-xs font-bold text-muted-foreground">{message}</p>}
    </div>
  );
}
