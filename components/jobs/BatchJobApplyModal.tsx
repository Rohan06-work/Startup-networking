"use client";

import { useState, useEffect } from "react";
import { Zap, Check, Building, Sparkles, Send, Loader2, X, CheckSquare, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSuggestedJobsAction, batchApplyJobsAction, type MatchedJobSuggestion } from "@/lib/actions/batch-apply.actions";

interface BatchJobApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BatchJobApplyModal({ isOpen, onClose }: BatchJobApplyModalProps) {
  const [jobs, setJobs] = useState<MatchedJobSuggestion[]>([]);
  const [selectedJobIds, setSelectedJobIds] = useState<string[]>([]);
  const [pitch, setPitch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      getSuggestedJobsAction().then((res) => {
        if (res.success && res.jobs) {
          setJobs(res.jobs);
          // Select top 3 by default
          setSelectedJobIds(res.jobs.slice(0, 4).map((j) => j.id));
        }
        setLoading(false);
      });
    }
  }, [isOpen]);

  const toggleSelectJob = (id: string) => {
    setSelectedJobIds((prev) =>
      prev.includes(id) ? prev.filter((j) => j !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedJobIds.length === jobs.length) {
      setSelectedJobIds([]);
    } else {
      setSelectedJobIds(jobs.map((j) => j.id));
    }
  };

  const handleBatchSubmit = async () => {
    if (selectedJobIds.length === 0) return;
    setSubmitting(true);
    setResultMessage(null);

    const res = await batchApplyJobsAction(selectedJobIds, pitch);
    setSubmitting(false);

    if (res.success) {
      setResultMessage(res.message || `Batch applied to ${selectedJobIds.length} roles!`);
      setTimeout(() => {
        onClose();
        setResultMessage(null);
      }, 2500);
    } else {
      setResultMessage(res.error || "Batch application failed.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-3xl border border-white/10 bg-card dark:bg-zinc-950 p-6 text-left shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
              <Zap className="h-5 w-5 fill-current" />
            </div>
            <div>
              <h2 className="font-display text-lg font-black text-foreground tracking-tight">
                AI Multi-Job Batch Apply
              </h2>
              <p className="text-xs text-zinc-400 font-semibold">
                Apply to top matched positions tailored to your skill synergy in 1 click
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-zinc-400 hover:text-foreground hover:bg-white/10 transition-colors"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Content */}
        <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="py-12 text-center text-xs text-zinc-400 flex items-center justify-center gap-2 font-bold">
              <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
              <span>Analyzing skill matrix and matching open roles...</span>
            </div>
          ) : resultMessage ? (
            <div className="py-12 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                <Check className="h-6 w-6" />
              </div>
              <p className="text-sm font-black text-foreground">{resultMessage}</p>
            </div>
          ) : (
            <>
              {/* Select All Bar */}
              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
                >
                  {selectedJobIds.length === jobs.length ? (
                    <CheckSquare className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <Square className="h-4 w-4 text-zinc-500" />
                  )}
                  <span>
                    Select All ({selectedJobIds.length}/{jobs.length} Selected)
                  </span>
                </button>
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Match Score
                </span>
              </div>

              {/* Jobs List */}
              <div className="space-y-2.5">
                {jobs.map((job) => {
                  const isSelected = selectedJobIds.includes(job.id);
                  return (
                    <div
                      key={job.id}
                      onClick={() => toggleSelectJob(job.id)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? "border-amber-500/40 bg-amber-500/5 text-foreground"
                          : "border-white/5 bg-card/80 dark:bg-card/40 text-zinc-400 hover:bg-card/80 dark:bg-zinc-900"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-5 w-5 items-center justify-center rounded-md border border-white/20">
                          {isSelected && <Check className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />}
                        </div>
                        <div>
                          <p className="text-xs font-black text-foreground">{job.title}</p>
                          <p className="text-[10px] font-bold text-zinc-400 flex items-center gap-1.5 mt-0.5">
                            <Building className="h-3 w-3 text-amber-500" /> {job.startup.name} • {job.location}
                          </p>
                        </div>
                      </div>

                      <span className="rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 text-[10px] font-black text-amber-600 dark:text-amber-400">
                        {Math.round(job.matchScore * 100)}% Match
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Pitch Note Input */}
              <div className="pt-2">
                <label className="block text-[11px] font-bold text-zinc-300 mb-1.5">
                  AI Pitch Note (Optional tailoring)
                </label>
                <textarea
                  rows={2}
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  placeholder="Express why you are excited to ship with these startups..."
                  className="w-full rounded-xl border border-white/10 bg-card/80 dark:bg-card/80 p-3 text-xs text-foreground placeholder:text-zinc-500 focus:border-amber-500/50 focus:outline-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        {!resultMessage && (
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <span className="text-xs text-zinc-400 font-semibold">
              Ready to submit {selectedJobIds.length} applications
            </span>
            <Button
              disabled={submitting || selectedJobIds.length === 0 || loading}
              onClick={handleBatchSubmit}
              className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xs font-black text-white hover:from-amber-400 hover:to-orange-400 transition-all shadow-lg active:scale-95 flex items-center gap-2"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>Apply to {selectedJobIds.length} Roles Now</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
