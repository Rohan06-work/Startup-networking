"use client";

import { useActionState } from "react";
import { createDistributionCampaignWithState } from "@/lib/actions/growth.actions";
import { initialGrowthFormState } from "@/lib/actions/growth.form-state";
import { SubmitButton } from "@/components/shared/SubmitButton";
import { Send, FileText, Globe, Building2, CheckCircle2, AlertTriangle } from "lucide-react";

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

  const inputCls =
    "w-full rounded-xl border border-slate-200/80 bg-white/40 px-4 py-3 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-black/20 dark:text-zinc-150 dark:placeholder-zinc-550 dark:focus:border-blue-500/85 dark:focus:bg-black/40 transition-all";

  return (
    <form
      action={formAction}
      className="mt-6 space-y-5 rounded-[2rem] border border-white/20 dark:border-white/10 bg-white/40 dark:bg-zinc-900/40 p-6 backdrop-blur-xl shadow-xl text-left"
    >
      <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-4">
        <Send className="h-4.5 w-4.5 text-blue-500" />
        <h3 className="text-sm font-black text-slate-800 dark:text-zinc-100 uppercase tracking-widest font-display">
          New GTM Campaign
        </h3>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
          <FileText className="h-3.5 w-3.5 text-blue-550" /> Campaign Title
        </label>
        <input
          name="title"
          placeholder="e.g. Q3 Launch Week, Launching on HackerNews"
          className={inputCls}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
          <Globe className="h-3.5 w-3.5 text-violet-550" /> Content Angle & Narrative
        </label>
        <textarea
          name="content_angle"
          rows={3}
          placeholder="What is the story? Who is the target audience? What action do you want them to take?"
          className={inputCls}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
            <Send className="h-3.5 w-3.5 text-emerald-550" /> Target Channels (Comma-separated)
          </label>
          <input
            name="channels"
            placeholder="e.g. X, LinkedIn, Reddit, Newsletter"
            className={inputCls}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
            <Building2 className="h-3.5 w-3.5 text-amber-555" /> Target Startup
          </label>
          <select name="startup_id" className={inputCls} defaultValue="">
            <option value="" className="dark:bg-zinc-900">No startup selected</option>
            {startups.map((s) => (
              <option key={s.id} value={s.id} className="dark:bg-zinc-900">
                {s.name} {s.stage ? `(${s.stage})` : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-white/10 pt-4 mt-4">
        {state.status !== "idle" && (
          <div
            className={`rounded-xl border px-3 py-2 flex items-center gap-2 text-xs font-semibold ${
              state.status === "error"
                ? "border-rose-250 bg-rose-50 dark:bg-rose-950/20 dark:border-rose-900/35 text-rose-800 dark:text-rose-450"
                : "border-emerald-250 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-900/35 text-emerald-800 dark:text-emerald-450"
            }`}
          >
            {state.status === "error" ? (
              <AlertTriangle className="h-4 w-4 text-rose-550 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-550 shrink-0" />
            )}
            <span>{state.message}</span>
          </div>
        )}
        <div className="ml-auto">
          <SubmitButton
            label="Launch Campaign"
            pendingLabel="Launching..."
            className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-widest px-6 py-3 cursor-pointer shadow-lg hover:shadow-blue-500/20 transition-all active:scale-95"
          />
        </div>
      </div>
    </form>
  );
}
