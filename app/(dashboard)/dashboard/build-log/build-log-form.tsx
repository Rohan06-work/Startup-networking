"use client";

import { useActionState } from "react";
import { addBuildLogWithState } from "@/lib/actions/growth.actions";
import { initialGrowthFormState } from "@/lib/actions/growth.form-state";
import { SubmitButton } from "@/components/shared/SubmitButton";
import { PencilLine, Layers, BarChart3, Hash, CheckCircle2, AlertTriangle } from "lucide-react";

const STAGES = [
  { value: "idea", label: "\ud83d\udca1 Idea" },
  { value: "mvp", label: "\ud83d\udd28 MVP" },
  { value: "users", label: "\ud83d\udc65 Users" },
  { value: "revenue", label: "\ud83d\udcb0 Revenue" },
  { value: "scale", label: "\ud83d\ude80 Scale" },
  { value: "fundraising", label: "\ud83c\udfe6 Fundraising" },
  { value: "hiring", label: "\ud83e\udd1d Hiring" },
];

export function BuildLogForm() {
  const [state, formAction] = useActionState(addBuildLogWithState, initialGrowthFormState);

  const inputCls =
    "w-full rounded-xl border border-slate-200/80 bg-white/40 px-4 py-3 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-black/20 dark:text-zinc-150 dark:placeholder-zinc-550 dark:focus:border-blue-500/85 dark:focus:bg-black/40 transition-all";

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-[2rem] border border-white/20 dark:border-white/10 bg-white/40 dark:bg-zinc-900/40 p-6 backdrop-blur-xl shadow-xl text-left"
    >
      <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-2">
        <PencilLine className="h-4.5 w-4.5 text-blue-500" />
        <h3 className="text-sm font-black text-slate-800 dark:text-zinc-100 uppercase tracking-widest">
          Log Execution Update
        </h3>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
          <Hash className="h-3.5 w-3.5 text-blue-500" /> Milestone Title
        </label>
        <input
          name="title"
          placeholder="e.g. Shipped billing v2, Hit 1K DAU, Closed Series A term sheet"
          className={inputCls}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
          <PencilLine className="h-3.5 w-3.5 text-violet-500" /> What shipped? What changed? What is next?
        </label>
        <textarea
          name="body"
          rows={4}
          placeholder="Describe the milestone, learnings, and blockers. The community wants to see your real execution velocity."
          className={inputCls}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
            <Layers className="h-3.5 w-3.5 text-emerald-500" /> Stage
          </label>
          <select name="stage" className={inputCls} defaultValue="mvp">
            {STAGES.map((s) => (
              <option key={s.value} value={s.value} className="dark:bg-zinc-900">
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
            <BarChart3 className="h-3.5 w-3.5 text-amber-500" /> Metric Name
          </label>
          <input
            name="metric_name"
            placeholder="e.g. DAU, MRR, Waitlist"
            className={inputCls}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
            <BarChart3 className="h-3.5 w-3.5 text-amber-500" /> Metric Value
          </label>
          <input
            name="metric_value"
            placeholder="e.g. 1,420"
            className={inputCls}
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-white/10 pt-4 mt-2">
        {state.status !== "idle" && (
          <div
            className={`rounded-xl border px-3 py-2 flex items-center gap-2 text-xs font-semibold ${
              state.status === "error"
                ? "border-rose-200 bg-rose-50 dark:bg-rose-950/20 dark:border-rose-900/35 text-rose-800 dark:text-rose-400"
                : "border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-900/35 text-emerald-800 dark:text-emerald-400"
            }`}
          >
            {state.status === "error" ? (
              <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            )}
            <span>{state.message}</span>
          </div>
        )}
        <div className="ml-auto">
          <SubmitButton
            label="Publish Milestone"
            pendingLabel="Publishing..."
            className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-widest px-6 py-3 cursor-pointer shadow-lg hover:shadow-blue-500/20 transition-all active:scale-95"
          />
        </div>
      </div>
    </form>
  );
}
