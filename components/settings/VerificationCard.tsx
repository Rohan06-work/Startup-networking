"use client";

import { useState, useTransition } from "react";
import { BadgeCheck, ShieldQuestion } from "lucide-react";
import { requestVerification } from "@/lib/actions/trust.actions";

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
    <section className="rounded-2xl border border-border/80 bg-card/80 p-6">
      <div className="flex items-start gap-3">
        <span className={`rounded-xl p-2 ${trusted ? "bg-emerald-500/10 text-emerald-600" : "bg-blue-500/10 text-blue-600"}`}>
          {trusted ? <BadgeCheck className="h-5 w-5" /> : <ShieldQuestion className="h-5 w-5" />}
        </span>
        <div className="flex-1">
          <h2 className="font-display text-base font-black text-foreground">Layered verification</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Email, GitHub, website, startup, and profile-completion signals support manual review. Identity documents are never collected.
          </p>
          <p className="mt-3 text-sm font-bold text-foreground">
            Status: <span className="capitalize text-blue-600">{status}</span> · Signal score {score}/100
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
          className="mt-5 min-h-11 rounded-xl border border-blue-500/30 bg-blue-500/10 px-5 text-xs font-black text-blue-700 dark:text-blue-300"
        >
          {pending ? "Checking signals…" : "Request trusted review"}
        </button>
      )}
      {message && <p role="status" className="mt-3 text-xs font-bold text-muted-foreground">{message}</p>}
    </section>
  );
}
