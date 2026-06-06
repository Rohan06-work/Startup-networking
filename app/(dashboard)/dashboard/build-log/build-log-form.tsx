"use client";

import { useActionState } from "react";
import { addBuildLogWithState } from "@/lib/actions/growth.actions";
import { initialGrowthFormState } from "@/lib/actions/growth.form-state";
import { SubmitButton } from "@/components/shared/SubmitButton";

export function BuildLogForm() {
  const [state, formAction] = useActionState(addBuildLogWithState, initialGrowthFormState);

  return (
    <form action={formAction} className="mt-6 space-y-3 rounded-2xl border bg-card p-5">
      <input name="title" placeholder="Update title" className="w-full rounded-lg border bg-background px-3 py-2" required />
      <textarea name="body" placeholder="What shipped? what changed? what's next?" className="min-h-28 w-full rounded-lg border bg-background px-3 py-2" required />
      <div className="grid gap-3 sm:grid-cols-3">
        <select name="stage" className="rounded-lg border bg-background px-3 py-2" defaultValue="mvp">
          <option value="idea">idea</option>
          <option value="mvp">mvp</option>
          <option value="users">users</option>
          <option value="revenue">revenue</option>
          <option value="scale">scale</option>
          <option value="fundraising">fundraising</option>
          <option value="hiring">hiring</option>
        </select>
        <input name="metric_name" placeholder="metric (e.g. users)" className="rounded-lg border bg-background px-3 py-2" />
        <input name="metric_value" placeholder="metric value" className="rounded-lg border bg-background px-3 py-2" />
      </div>
      <SubmitButton label="Publish Update" pendingLabel="Publishing..." className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white" />
      {state.status !== "idle" && (
        <p className={`text-sm ${state.status === "error" ? "text-red-400" : "text-green-400"}`}>{state.message}</p>
      )}
    </form>
  );
}
