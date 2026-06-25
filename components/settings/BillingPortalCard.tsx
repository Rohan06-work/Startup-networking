"use client";

import { useState, useTransition } from "react";
import { CreditCard } from "lucide-react";
import { createBillingPortalSession } from "@/lib/actions/payment.actions";

export function BillingPortalCard({
  tier,
  status,
  currentPeriodEnd,
}: {
  tier: string;
  status: string | null;
  currentPeriodEnd: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <section className="rounded-2xl border border-border/80 bg-card/80 p-6">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-blue-500/10 p-2 text-blue-600">
          <CreditCard className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-base font-black capitalize text-foreground">{tier} plan</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Status: {status || (tier === "builder" ? "free" : "pending")}
            {currentPeriodEnd ? ` · current period ends ${new Date(currentPeriodEnd).toLocaleDateString()}` : ""}
          </p>
        </div>
      </div>
      {tier === "builder" ? (
        <a href="/pricing" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 text-xs font-black text-white">
          Compare plans
        </a>
      ) : (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await createBillingPortalSession();
              if (result.url) window.location.href = result.url;
              else setError(result.error);
            })
          }
          className="mt-5 min-h-11 rounded-xl bg-blue-600 px-5 text-xs font-black text-white"
        >
          {pending ? "Opening…" : "Manage billing"}
        </button>
      )}
      {error && <p role="alert" className="mt-3 text-xs font-bold text-red-500">{error}</p>}
    </section>
  );
}
