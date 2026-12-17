"use client";

import { useActionState } from "react";
import { generateAiFounderAssetWithState } from "@/lib/actions/growth.actions";
import { initialGrowthFormState } from "@/lib/actions/growth.form-state";
import { SubmitButton } from "@/components/shared/SubmitButton";

const tools = [
  "startup page generator",
  "pitch deck outline",
  "job description",
  "cofounder matching brief",
  "idea validation checklist",
  "roadmap planner",
  "GTM strategy",
  "landing page audit",
];

export function AIToolsForm() {
  const [state, formAction] = useActionState(generateAiFounderAssetWithState, initialGrowthFormState);

  return (
    <>
      <form action={formAction} className="mt-6 space-y-3 rounded-xl border bg-card p-4">
        <select name="tool" required className="w-full rounded-lg border bg-background px-3 py-2">
          <option value="">Select tool</option>
          {tools.map((tool) => (
            <option key={tool} value={tool}>{tool}</option>
          ))}
        </select>
        <textarea
          name="context"
          required
          className="min-h-36 w-full rounded-lg border bg-background px-3 py-2"
          placeholder="Describe your startup, stage, target users, constraints, and desired output"
        />
        <SubmitButton label="Generate" pendingLabel="Generating..." className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors" />
      </form>

      {state.status !== "idle" && (
        <div className="mt-4 rounded-xl border bg-card p-4">
          <p className={`text-sm ${state.status === "error" ? "text-red-400" : "text-green-400"}`}>{state.message}</p>
          {state.output && (
            <pre className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{state.output}</pre>
          )}
        </div>
      )}
    </>
  );
}
