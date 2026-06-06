"use client";

import { useActionState } from "react";
import { requestWarmIntroWithState } from "@/lib/actions/growth.actions";
import { initialGrowthFormState } from "@/lib/actions/growth.form-state";
import { SubmitButton } from "@/components/shared/SubmitButton";

interface FounderOption {
  id: string;
  username: string;
  full_name: string | null;
}

export function WarmIntroForm({ founders }: { founders: FounderOption[] }) {
  const [state, formAction] = useActionState(requestWarmIntroWithState, initialGrowthFormState);

  return (
    <form action={formAction} className="mt-6 grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-2">
      <select name="connector_id" className="rounded-lg border bg-background px-3 py-2" required>
        <option value="">Select connector</option>
        {founders.map((f) => (
          <option key={`c-${f.id}`} value={f.id}>{f.full_name || f.username}</option>
        ))}
      </select>
      <select name="target_profile_id" className="rounded-lg border bg-background px-3 py-2" required>
        <option value="">Select target founder</option>
        {founders.map((f) => (
          <option key={`t-${f.id}`} value={f.id}>{f.full_name || f.username}</option>
        ))}
      </select>
      <textarea name="message" className="md:col-span-2 min-h-24 rounded-lg border bg-background px-3 py-2" placeholder="Why this intro matters and what collaboration you want" required />
      <div className="md:col-span-2">
        <SubmitButton label="Request Intro" pendingLabel="Requesting..." className="w-fit rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white" />
      </div>
      {state.status !== "idle" && (
        <p className={`md:col-span-2 text-sm ${state.status === "error" ? "text-red-400" : "text-green-400"}`}>{state.message}</p>
      )}
    </form>
  );
}
