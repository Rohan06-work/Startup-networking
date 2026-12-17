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
    <section className="rounded-2xl border border-border/70 bg-card p-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
            <CreditCard className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold capitalize text-foreground">{tier} plan</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Status: <span className="font-medium text-foreground capitalize">{status || (tier === "builder" ? "free" : "pending")}</span>
              {currentPeriodEnd ? ` · renews ${new Date(currentPeriodEnd).toLocaleDateString()}` : ""}
            </p>
          </div>
        </div>

        {tier === "builder" ? (
          <a
            href="/pricing"
            className="inline-flex h-9 items-center rounded-xl bg-foreground text-background dark:bg-white dark:text-black px-4 text-xs font-semibold hover:opacity-90 transition-opacity shrink-0"
          >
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
            className="h-9 rounded-xl border border-border bg-background px-4 text-xs font-semibold text-foreground hover:bg-muted transition-colors shrink-0 disabled:opacity-50"
          >
            {pending ? "Opening…" : "Manage billing"}
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-3 text-xs font-medium text-red-500">{error}</p>}
    </section>
  );
}
