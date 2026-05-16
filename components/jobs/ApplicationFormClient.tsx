"use client";

import { useState } from "react";
import { applyToJob } from "@/lib/actions/job.actions";

interface ApplicationFormClientProps {
  jobId: string;
  title?: string;
}

export function ApplicationFormClient({ jobId, title = "Apply for this role" }: ApplicationFormClientProps) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const result = await applyToJob(jobId, fd);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSuccess(true);
  }

  if (success) {
    return (
      <div className="text-center py-4">
        <p className="text-sm font-medium text-green-700">Application submitted!</p>
        <p className="mt-1 text-xs text-muted-foreground">You&apos;ll be notified when the team responds.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-semibold">{title}</h3>
      {error && <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Cover letter</label>
        <textarea
          name="cover_letter"
          rows={5}
          placeholder="Why are you interested in this role?"
          className="w-full rounded-xl border bg-background px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Resume URL (optional)</label>
        <input
          name="resume_url"
          type="url"
          placeholder="https://drive.google.com/..."
          className="w-full rounded-xl border bg-background px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50 transition-colors"
      >
        {loading ? "Submitting..." : "Submit Application"}
      </button>
    </form>
  );
}
