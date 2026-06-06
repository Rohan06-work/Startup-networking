"use client";

import { useActionState } from "react";
import { createDistributionCampaignWithState } from "@/lib/actions/growth.actions";
import { initialGrowthFormState } from "@/lib/actions/growth.form-state";
import { SubmitButton } from "@/components/shared/SubmitButton";

interface StartupOption {
  id: string;
  name: string;
  stage?: string | null;
}

export function DistributionForm({ startups }: { startups: StartupOption[] }) {
  const [state, formAction] = useActionState(
    createDistributionCampaignWithState,
    initialGrowthFormState
  );

  return (
    <form action={formAction} className="mt-6 space-y-3 rounded-2xl border bg-card p-5">
      <input
        name="title"
        placeholder="Campaign title (e.g. AI launch week)"
        className="w-full rounded-lg border bg-background px-3 py-2"
        required
      />
      <textarea
        name="content_angle"
        placeholder="What story are you pushing? who is it for? what outcome do you want?"
        className="min-h-24 w-full rounded-lg border bg-background px-3 py-2"
        required
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="channels"
          placeholder="Channels (comma-separated): X, LinkedIn, Newsletter"
          className="rounded-lg border bg-background px-3 py-2"
          required
        />
        <select name="startup_id" className="rounded-lg border bg-background px-3 py-2" defaultValue="">
          <option value="">No startup selected</option>
          {startups.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}{s.stage ? ` (${s.stage})` : ""}
            </option>
          ))}
        </select>
      </div>
      <SubmitButton
        label="Create Campaign"
        pendingLabel="Creating..."
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
      />
      {state.status !== "idle" && (
        <p className={`text-sm ${state.status === "error" ? "text-red-400" : "text-green-400"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
