"use client";

import { useState, useTransition } from "react";
import { createWarmIntroBounty } from "@/lib/actions/warm-intros.actions";
import { Button } from "@/components/ui/button";
import { Target, Gift, Building2, Briefcase, FileText, CheckCircle2, AlertTriangle } from "lucide-react";

interface JobOption {
  id: string;
  title: string;
}

interface StartupOption {
  id: string;
  name: string;
  stage?: string | null;
  jobs?: JobOption[];
}

export function PostBountyForm({ startups }: { startups: StartupOption[] }) {
  const [selectedStartupId, setSelectedStartupId] = useState("");
  const [selectedJobId, setSelectedJobId] = useState("");
  const [description, setDescription] = useState("");
  const [rewardAmount, setRewardAmount] = useState(50);

  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const selectedStartup = startups.find((s) => s.id === selectedStartupId);
  const jobsList = selectedStartup?.jobs || [];

  const handleStartupChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedStartupId(e.target.value);
    setSelectedJobId(""); // Reset job selection
  };

  const handlePostBounty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStartupId || !description) {
      setError("Please choose a startup and enter a description.");
      return;
    }

    setError(null);
    setSuccess(false);

    const formData = new FormData();
    formData.append("startup_id", selectedStartupId);
    formData.append("job_id", selectedJobId);
    formData.append("description", description);
    formData.append("reward_amount", rewardAmount.toString());

    startTransition(async () => {
      try {
        const res = await createWarmIntroBounty(formData);
        if (res.error) {
          setError(res.error);
        } else {
          setSuccess(true);
          setSelectedStartupId("");
          setSelectedJobId("");
          setDescription("");
          setRewardAmount(50);
          setTimeout(() => {
            setSuccess(false);
            window.location.reload();
          }, 2000);
        }
      } catch (err: any) {
        setError(err.message || "Failed to create bounty");
      }
    });
  };

  const inputCls =
    "w-full rounded-xl border border-slate-200/80 bg-white/40 px-4 py-3 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-black/20 dark:text-zinc-150 dark:placeholder-zinc-550 dark:focus:border-blue-500/85 dark:focus:bg-black/40 transition-all";

  if (startups.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-border bg-card/10 p-8 text-center flex flex-col items-center justify-center space-y-3">
        <Building2 className="h-10 w-10 text-muted-foreground/50" />
        <h3 className="text-sm font-black text-slate-850 dark:text-zinc-200">No Startups Registered</h3>
        <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
          You must register a startup profile on StartupSync to post warm intro referral bounties.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handlePostBounty} className="space-y-5 text-left">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
            <Building2 className="h-3.5 w-3.5 text-indigo-500" /> Startup Venture
          </label>
          <select name="startup_id" value={selectedStartupId} onChange={handleStartupChange} className={inputCls} required>
            <option value="" className="dark:bg-zinc-950">Select startup...</option>
            {startups.map((s) => (
              <option key={s.id} value={s.id} className="dark:bg-zinc-950">
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
            <Briefcase className="h-3.5 w-3.5 text-blue-500" /> Target Job Role (Optional)
          </label>
          <select
            name="job_id"
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className={inputCls}
            disabled={!selectedStartupId}
          >
            <option value="" className="dark:bg-zinc-950">General connection (No specific job)</option>
            {jobsList.map((j) => (
              <option key={j.id} value={j.id} className="dark:bg-zinc-950">
                {j.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
          <FileText className="h-3.5 w-3.5 text-violet-500" /> Bounty Description & Persona Focus
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="Describe the exact persona you need an intro to (e.g. 'We need introductions to senior React Native engineers who previously worked at Stripe or Airbnb in SF. Please mention your connection path.')"
          className={inputCls}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
          <Gift className="h-3.5 w-3.5 text-yellow-500" /> Reward Amount (Reputation Points)
        </label>
        <input
          type="number"
          value={rewardAmount}
          onChange={(e) => setRewardAmount(Math.max(1, Number(e.target.value)))}
          className={inputCls}
          min={1}
          required
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-250 bg-rose-50 dark:bg-rose-950/20 dark:border-rose-900/35 p-3.5 flex items-start gap-2">
          <AlertTriangle className="h-4.5 w-4.5 text-rose-500 shrink-0 mt-0.5" />
          <p className="text-xs text-rose-800 dark:text-rose-300 font-semibold">{error}</p>
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-250 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-900/35 p-3.5 flex items-start gap-2">
          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
          <p className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">Intro Bounty posted successfully!</p>
        </div>
      )}

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-widest px-6 py-3 cursor-pointer shadow-lg hover:shadow-indigo-500/20 transition-all active:scale-95"
          disabled={isPending}
        >
          {isPending ? "Posting..." : "Post Bounty"}
        </Button>
      </div>
    </form>
  );
}
