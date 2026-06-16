"use client";

import React, { useState, useEffect, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Loader2, Briefcase, CheckCircle2 } from "lucide-react";
import { shortlistCandidateAction } from "@/lib/actions/recruiting.actions";

interface Job {
  id: string;
  title: string;
  status: string;
}

interface Startup {
  id: string;
  name: string;
  jobs: Job[];
}

interface RecruitModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidateId: string;
  candidateName: string;
  startups: Startup[];
}

export function RecruitModal({ isOpen, onClose, candidateId, candidateName, startups }: RecruitModalProps) {
  const [selectedStartupId, setSelectedStartupId] = useState("");
  const [selectedJobId, setSelectedJobId] = useState("");
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-select first startup and its first job on open
  useEffect(() => {
    if (startups.length > 0) {
      const firstStartup = startups[0];
      setSelectedStartupId(firstStartup.id);
      const openJobs = (firstStartup.jobs || []).filter(j => j.status === "open");
      if (openJobs.length > 0) {
        setSelectedJobId(openJobs[0].id);
      } else {
        setSelectedJobId("");
      }
    }
  }, [startups, isOpen]);

  // Update jobs when startup selection changes
  const activeStartup = startups.find(s => s.id === selectedStartupId);
  const openJobs = activeStartup ? (activeStartup.jobs || []).filter(j => j.status === "open") : [];

  const handleStartupChange = (startupId: string) => {
    setSelectedStartupId(startupId);
    const nextStartup = startups.find(s => s.id === startupId);
    const nextOpenJobs = nextStartup ? (nextStartup.jobs || []).filter(j => j.status === "open") : [];
    if (nextOpenJobs.length > 0) {
      setSelectedJobId(nextOpenJobs[0].id);
    } else {
      setSelectedJobId("");
    }
  };

  const handleShortlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStartupId) return;

    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const res = await shortlistCandidateAction(selectedStartupId, selectedJobId || null, candidateId);
      if (res.error) {
        setError(res.error);
      } else {
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          onClose();
        }, 1500);
      }
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs p-4 text-left">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-2xl z-10"
          >
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-3.5 w-3.5" /> Recruiting Pipeline
            </span>

            <h3 className="font-display text-xl font-black text-slate-900 dark:text-white mt-4">
              Recruit Candidate
            </h3>
            <p className="text-xs text-muted-foreground font-semibold mt-1">
              Shortlist <strong className="text-foreground">{candidateName}</strong> to your venture's applicant tracking system.
            </p>

            {success ? (
              <div className="mt-8 py-8 flex flex-col items-center justify-center text-center space-y-3">
                <div className="h-12 w-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Added to Pipeline!</h4>
                <p className="text-xs text-muted-foreground">Candidate has been shortlisted successfully.</p>
              </div>
            ) : (
              <form onSubmit={handleShortlist} className="mt-6 space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Venture</span>
                  <select
                    value={selectedStartupId}
                    onChange={(e) => handleStartupChange(e.target.value)}
                    className="field-surface w-full text-sm"
                    required
                  >
                    {startups.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                    <Briefcase className="h-3.5 w-3.5" /> Open Opportunity
                  </span>
                  {openJobs.length > 0 ? (
                    <select
                      value={selectedJobId}
                      onChange={(e) => setSelectedJobId(e.target.value)}
                      className="field-surface w-full text-sm"
                    >
                      <option value="">General Shortlist (No Job Spec)</option>
                      {openJobs.map((j) => (
                        <option key={j.id} value={j.id}>
                          {j.title}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-xs font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5">
                      No active open jobs listed. You can shortlist them to the general startup pipeline.
                    </div>
                  )}
                </label>

                {error && (
                  <p className="text-xs font-bold text-red-500 mt-2">{error}</p>
                )}

                <div className="mt-6 flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border px-5 py-3 text-xs font-bold text-muted-foreground hover:bg-muted transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 text-xs font-bold shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isPending ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Shortlisting...</>
                    ) : (
                      "Shortlist Candidate"
                    )}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
