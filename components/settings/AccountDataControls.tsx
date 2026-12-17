"use client";

import { useActionState } from "react";
import { Download, Trash2 } from "lucide-react";
import { deleteMyAccount } from "@/lib/actions/account.actions";

export function AccountDataControls() {
  const [state, action, pending] = useActionState<
    { error: string | undefined },
    FormData
  >(
    async (_state, formData) => deleteMyAccount(formData),
    { error: undefined },
  );

  return (
    <div className="space-y-6 text-left">
      <section className="rounded-2xl border border-border/70 bg-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Export account data</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Download a portable JSON archive of your profile, startups, and activity.
            </p>
          </div>
          <a
            href="/api/account/export"
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-background px-4 text-xs font-semibold text-foreground hover:bg-muted transition-colors shrink-0 self-start sm:self-auto"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </a>
        </div>
      </section>

      <section className="rounded-2xl border border-red-500/25 bg-card p-6">
        <h2 className="text-sm font-semibold text-red-600 dark:text-red-400">Delete account</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Permanently remove your profile, startups, and owned workspace records. This cannot be undone.
        </p>
        <form action={action} className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <input
            name="confirmation"
            autoComplete="off"
            placeholder="Type DELETE to confirm"
            aria-label="Type DELETE to permanently remove your account"
            className="h-10 flex-1 rounded-xl border border-red-500/25 bg-background px-3.5 text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-red-500/25"
          />
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-700 transition-colors disabled:opacity-50 shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {pending ? "Deleting…" : "Delete account"}
          </button>
        </form>
        {state?.error && <p role="alert" className="mt-2.5 text-xs font-medium text-red-600">{state.error}</p>}
      </section>
    </div>
  );
}
