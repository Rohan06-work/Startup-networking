"use client";

import { useActionState } from "react";
import { createRoadmapItemWithState } from "@/lib/actions/growth.actions";
import { initialGrowthFormState } from "@/lib/actions/growth.form-state";
import { SubmitButton } from "@/components/shared/SubmitButton";

interface StartupOption {
  id: string;
  name: string;
  stage?: string | null;
}

export function RoadmapForm({ startups }: { startups: StartupOption[] }) {
  const [state, formAction] = useActionState(
    createRoadmapItemWithState,
    initialGrowthFormState
  );

  return (
    <form action={formAction} className="mt-6 space-y-3 rounded-2xl border bg-card p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <select name="startup_id" className="rounded-lg border bg-background px-3 py-2" required defaultValue="">
          <option value="" disabled>Select startup</option>
          {startups.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}{s.stage ? ` (${s.stage})` : ""}
            </option>
          ))}
        </select>
        <input name="target_date" type="date" className="rounded-lg border bg-background px-3 py-2" />
      </div>
      <input name="title" placeholder="Roadmap item title" className="w-full rounded-lg border bg-background px-3 py-2" required />
      <textarea name="description" placeholder="Execution context and success criteria" className="min-h-24 w-full rounded-lg border bg-background px-3 py-2" />
      <select name="status" className="rounded-lg border bg-background px-3 py-2" defaultValue="planned">
        <option value="planned">planned</option>
        <option value="in_progress">in progress</option>
        <option value="done">done</option>
        <option value="blocked">blocked</option>
      </select>
      <SubmitButton label="Add Item" pendingLabel="Adding..." className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white" />
      {state.status !== "idle" && (
        <p className={`text-sm ${state.status === "error" ? "text-red-400" : "text-green-400"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
