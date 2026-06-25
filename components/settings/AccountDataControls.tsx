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
    <section className="rounded-2xl border border-border/80 bg-card/80 p-6">
      <h2 className="font-display text-base font-black text-foreground">Your data & account</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Download a portable JSON copy or permanently delete the account and its owned data.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a
          href="/api/account/export"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 text-xs font-black text-foreground"
        >
          <Download className="h-4 w-4" /> Export my data
        </a>
      </div>
      <form action={action} className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/[0.04] p-4">
        <label className="text-xs font-black uppercase tracking-wider text-red-600">
          Type DELETE to permanently remove your account
          <input
            name="confirmation"
            autoComplete="off"
            className="mt-2 min-h-11 w-full rounded-xl border border-red-500/20 bg-background px-3 text-sm normal-case text-foreground"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-red-600 px-4 text-xs font-black text-white disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
          {pending ? "Deleting…" : "Delete account"}
        </button>
        {state?.error && <p role="alert" className="mt-2 text-xs font-bold text-red-600">{state.error}</p>}
      </form>
    </section>
  );
}
