"use client";

import { useState, useTransition } from "react";
import { BadgeCheck, ShieldQuestion } from "lucide-react";
import { requestVerification } from "@/lib/actions/trust.actions";
import { cn } from "@/lib/utils/helpers";

export function VerificationCard({
  status,
  score,
}: {
  status: "unverified" | "pending" | "trusted" | "rejected";
  score: number;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const trusted = status === "trusted";

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
              trusted ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-muted text-foreground",
            )}
          >
            {trusted ? <BadgeCheck className="h-4 w-4" /> : <ShieldQuestion className="h-4 w-4" />}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">Account verification</h2>
              <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium capitalize text-muted-foreground">
                {status} · {score}/100
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground max-w-xl">
              Email, GitHub, website, and startup signals support trusted review. Identity documents are never collected.
            </p>
          </div>
        </div>

        {!trusted && status !== "pending" && (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await requestVerification();
                setMessage(result.error || "Verification review requested");
              })
            }
            className="h-9 rounded-xl border border-border bg-background px-4 text-xs font-semibold text-foreground hover:bg-muted transition-colors shrink-0 disabled:opacity-50"
          >
            {pending ? "Checking…" : "Request review"}
          </button>
        )}
      </div>
      {message && <p role="status" className="mt-3 text-xs font-medium text-muted-foreground">{message}</p>}
    </section>
  );
}
