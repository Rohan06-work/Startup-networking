"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, X } from "lucide-react";

export function CheckoutSuccessHandler() {
  const searchParams = useSearchParams();
  const checkoutSuccess =
    searchParams.get("checkout_success") === "true" ||
    searchParams.get("checkout") === "success";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!checkoutSuccess) return;
    setOpen(true);
    const newUrl = window.location.pathname;
    window.history.replaceState(
      { ...window.history.state, as: newUrl, url: newUrl },
      "",
      newUrl,
    );
  }, [checkoutSuccess]);

  if (!open) return null;

  return (
    <div
      role="status"
      className="fixed bottom-24 right-4 z-50 max-w-sm rounded-2xl border border-emerald-500/20 bg-card p-5 shadow-2xl lg:bottom-4"
    >
      <button
        type="button"
        aria-label="Dismiss billing confirmation"
        onClick={() => setOpen(false)}
        className="absolute right-3 top-3 rounded-lg p-2 text-muted-foreground hover:bg-muted"
      >
        <X className="h-4 w-4" />
      </button>
      <Check className="h-6 w-6 text-emerald-600" />
      <p className="mt-3 font-black text-foreground">Payment received</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Stripe is securely confirming your subscription. Your plan updates after
        the signed webhook is processed.
      </p>
    </div>
  );
}
