"use client";

import { useActionState, useEffect } from "react";
import { requestWarmIntroWithState } from "@/lib/actions/growth.actions";
import { initialGrowthFormState } from "@/lib/actions/growth.form-state";
import { SubmitButton } from "@/components/shared/SubmitButton";
import { Handshake, Target, MessageSquare } from "lucide-react";

interface FounderOption {
  id: string;
  username: string;
  full_name: string | null;
}

export function WarmIntroForm({ founders }: { founders: FounderOption[] }) {
  const [state, formAction] = useActionState(requestWarmIntroWithState, initialGrowthFormState);

  return (
    <form action={formAction} className="mt-4 space-y-4 text-left">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-500 flex items-center gap-1">
            <Handshake className="h-3 w-3 text-indigo-500" /> Choose Broker / Connector
          </label>
          <select 
            name="connector_id" 
            className="flex h-11 w-full rounded-xl border border-border bg-white/50 dark:bg-zinc-900/50 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-200 outline-none focus:border-indigo-500/50" 
            required
          >
            <option value="" className="dark:bg-zinc-950">Select connector...</option>
            {founders.map((f) => (
              <option key={`c-${f.id}`} value={f.id} className="dark:bg-zinc-950">{f.full_name || `@${f.username}`}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-500 flex items-center gap-1">
            <Target className="h-3 w-3 text-blue-500" /> Choose Target Founder
          </label>
          <select 
            name="target_profile_id" 
            className="flex h-11 w-full rounded-xl border border-border bg-white/50 dark:bg-zinc-900/50 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-200 outline-none focus:border-blue-500/50" 
            required
          >
            <option value="" className="dark:bg-zinc-950">Select target founder...</option>
            {founders.map((f) => (
              <option key={`t-${f.id}`} value={f.id} className="dark:bg-zinc-950">{f.full_name || `@${f.username}`}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-500 flex items-center gap-1">
          <MessageSquare className="h-3 w-3 text-violet-500" /> Collaboration Message
        </label>
        <textarea 
          name="message" 
          rows={4}
          className="w-full rounded-xl border border-border bg-white/50 dark:bg-zinc-900/50 px-3 py-2.5 text-xs font-semibold text-slate-800 dark:text-zinc-200 outline-none focus:border-violet-500/50 resize-none leading-relaxed" 
          placeholder="Describe why this introduction matters, who you are, and what key areas of collaboration you'd like to share..." 
          required 
        />
      </div>

      <SubmitButton 
        label="Send Warm Request" 
        pendingLabel="Submitting request..." 
        className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs h-11 shadow-md transition-all active:scale-[0.98]" 
      />

      {state.status !== "idle" && (
        <div className={`rounded-xl border p-3 flex items-start gap-2 ${state.status === "error" ? "border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900/30 text-red-700 dark:text-red-400" : "border-emerald-250 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400"}`}>
          <p className="text-xs font-bold leading-normal">{state.message}</p>
        </div>
      )}
    </form>
  );
}
