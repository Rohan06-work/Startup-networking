"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createJob } from "@/lib/actions/job.actions";
import { cn } from "@/lib/utils/helpers";

const JOB_TYPES = [
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
];

interface Props {
  startups: { id: string; name: string; slug: string }[];
}

export function JobFormClient({ startups }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedStartup, setSelectedStartup] = useState(startups[0]?.id ?? "");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedStartup) return;
    setError(null);
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const result = await createJob(selectedStartup, fd);
    setLoading(false);
    if (result.error) { setError(result.error); return; }
    router.push(`/jobs/${result.data?.id}`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="space-y-1.5">
        <label className="text-sm font-medium">Startup</label>
        <select value={selectedStartup} onChange={(e) => setSelectedStartup(e.target.value)} className={inputCls}>
          {startups.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">Job title *</label>
        <input name="title" required placeholder="e.g. Senior Frontend Engineer" className={inputCls} />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">Description *</label>
        <textarea name="description" rows={6} required minLength={20} placeholder="Describe the role, responsibilities, and what you're looking for…" className={inputCls} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Type</label>
          <select name="type" defaultValue="full-time" className={inputCls}>
            {JOB_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Location</label>
          <input name="location" placeholder="e.g. San Francisco" className={inputCls} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input type="checkbox" name="is_remote" value="true" id="is_remote" className="h-4 w-4 rounded border-border text-brand-600" />
        <label htmlFor="is_remote" className="text-sm">Remote position</label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Min salary ($)</label>
          <input name="salary_min" type="number" min={0} placeholder="e.g. 80000" className={inputCls} />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Max salary ($)</label>
          <input name="salary_max" type="number" min={0} placeholder="e.g. 120000" className={inputCls} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Min equity (%)</label>
          <input name="equity_min" type="number" min={0} max={100} step={0.1} placeholder="e.g. 0.5" className={inputCls} />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Max equity (%)</label>
          <input name="equity_max" type="number" min={0} max={100} step={0.1} placeholder="e.g. 2.0" className={inputCls} />
        </div>
      </div>

      <input type="hidden" name="status" value="open" />

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={() => router.back()} className="flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
        <button type="submit" disabled={loading} className="flex-1 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50 transition-colors">
          {loading ? "Posting…" : "Post Job"}
        </button>
      </div>
    </form>
  );
}

const inputCls = "w-full rounded-xl border bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow";
