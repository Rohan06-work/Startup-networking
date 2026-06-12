"use client";

import { useActionState } from "react";
import { CalendarDays, Flag, Sparkles } from "lucide-react";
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
    <form action={formAction} className="premium-glass-card mt-6 rounded-[2rem] p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">
            <Sparkles className="h-3.5 w-3.5" />
            AI-ready brief
          </span>
          <h2 className="mt-3 font-display text-xl font-black tracking-tight text-slate-900 dark:text-white">
            Add a priority milestone
          </h2>
          <p className="mt-1 max-w-2xl text-sm font-medium leading-relaxed text-muted-foreground">
            Capture the outcome, constraints, and decision signal so the roadmap can rank what deserves attention first.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            <Flag className="h-3.5 w-3.5" />
            Startup
          </span>
          <select name="startup_id" className="field-surface w-full text-sm" required defaultValue="">
            <option value="" disabled>Select startup</option>
            {startups.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}{s.stage ? ` (${s.stage})` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            Target date
          </span>
          <input name="target_date" type="date" className="field-surface w-full text-sm" />
        </label>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-[1.4fr_0.6fr]">
        <input
          name="title"
          placeholder="Example: Ship founder matching v2 with verified warm intros"
          className="field-surface w-full text-sm"
          required
        />
        <select name="status" className="field-surface w-full text-sm" defaultValue="planned">
          <option value="planned">Planned</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>
      <textarea
        name="description"
        placeholder="Add success criteria, owner context, launch channel, user segment, or blocking risks..."
        className="field-surface mt-3 min-h-28 w-full text-sm"
      />
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {["shortlist", "launch", "revenue", "hiring", "customer"].map((signal) => (
            <span key={signal} className="rounded-full border border-border/70 bg-card/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {signal}
            </span>
          ))}
        </div>
        <SubmitButton label="Add milestone" pendingLabel="Ranking..." className="h-11 rounded-xl px-5 text-sm font-black" />
      </div>
      {state.status !== "idle" && (
        <p className={`mt-3 text-sm font-semibold ${state.status === "error" ? "text-red-500" : "text-emerald-500"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
