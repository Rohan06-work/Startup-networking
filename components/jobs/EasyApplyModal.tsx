"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import {
  X, Zap, ShieldCheck, Clock, Users,
  ArrowRight, CheckCircle2, Building2, Sparkles
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { ApplicationFormClient } from "@/components/jobs/ApplicationFormClient";
import { cn } from "@/lib/utils/helpers";

interface EasyApplyModalProps {
  jobId: string;
  isAuthenticated: boolean;
  existingApplicationStatus?: string | null;
  loginHref: string;
  triggerClassName?: string;
  jobTitle?: string;
  companyName?: string;
  applicationCount?: number;
  questionnaire?: any; // To pass into ApplicationFormClient
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:  { label: "Under Review",  color: "text-amber-600 dark:text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/20" },
  accepted: { label: "Approved",      color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
  rejected: { label: "Declined",      color: "text-rose-600 dark:text-rose-400",    bg: "bg-rose-500/10",    border: "border-rose-500/20" },
};

export function EasyApplyModal({
  jobId,
  isAuthenticated,
  existingApplicationStatus,
  loginHref,
  triggerClassName,
  jobTitle,
  companyName,
  applicationCount,
  questionnaire,
}: EasyApplyModalProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [open]);

  const statusConf = existingApplicationStatus
    ? STATUS_CONFIG[existingApplicationStatus] ?? STATUS_CONFIG.pending
    : null;

  /* ── Trigger button ──────────────────────────────────────────────── */
  const trigger = (
    <button
      onClick={() => setOpen(true)}
      className={
        triggerClassName ??
        "group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-8 py-4 text-base font-black text-white shadow-xl shadow-indigo-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-indigo-500/30 flex items-center justify-center gap-3"
      }
    >
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
      <Zap className="h-5 w-5 fill-white/30" />
      {existingApplicationStatus ? "View Application" : "Easy Apply"}
      {!existingApplicationStatus && (
        <ArrowRight className="h-4 w-4 opacity-70 group-hover:translate-x-1 transition-transform" />
      )}
    </button>
  );

  /* ── Modal ────────────────────────────────────────────────────────── */
  const modal = (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-card dark:bg-background/80 backdrop-blur-md" />

          <motion.div
            className="relative w-full sm:max-w-5xl max-h-[96vh] sm:max-h-[88vh] overflow-auto rounded-t-[2rem] sm:rounded-[2.5rem] border border-slate-200/60 dark:border-border/60 bg-white/95 dark:bg-background/80 shadow-2xl flex flex-col lg:flex-row backdrop-blur-2xl text-slate-900 dark:text-white"
            initial={{ opacity: 0, y: 60, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ── Left Panel: Role info ─────────────────────────────── */}
            <div className="relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-200/60 dark:border-border/60 p-7 lg:p-9 lg:w-[340px] shrink-0 bg-slate-50/50 dark:bg-card/20">
              {/* Ambient glows */}
              <div className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-indigo-500/10 blur-[80px]" />
              <div className="pointer-events-none absolute bottom-0 left-0 h-48 w-48 rounded-full bg-violet-600/10 blur-[60px]" />
              <div className="pointer-events-none absolute inset-0 opacity-[0.05] dark:opacity-[0.07] [background:radial-gradient(circle_at_1px_1px,currentColor_1px,transparent_0)] [background-size:20px_20px]" />

              <div className="relative z-10">
                {/* Badge */}
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  <Zap className="h-3.5 w-3.5 fill-indigo-500/20" />
                  Easy Apply
                </div>

                {/* Job info */}
                <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-tight mb-1">
                  {jobTitle || "Open Position"}
                </h2>
                <p className="text-base font-semibold text-indigo-600 dark:text-indigo-400 mb-6">
                  {companyName || "StartupSync"}
                </p>

                {/* Trust signals */}
                <div className="space-y-3">
                  {[
                    { icon: ShieldCheck, text: "Direct Founder Review", color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25" },
                    { icon: Clock, text: "48h Response Time", color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/25" },
                    { icon: Users, text: applicationCount !== undefined ? `${applicationCount} applicants` : "First applicant cue", color: "text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/25" },
                  ].map(({ icon: Icon, text, color }) => (
                    <div key={text} className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="text-sm text-slate-600 dark:text-zinc-400 font-semibold">{text}</span>
                    </div>
                  ))}
                </div>

                {/* Tips */}
                <div className="mt-8 rounded-2xl border border-slate-200/60 dark:border-border/60 bg-slate-500/[0.02] p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-zinc-500 mb-3">Application Tips</p>
                  <div className="space-y-2.5">
                    {[
                      "Highlight key achievements",
                      "Align with startup mission",
                      "Keep it concise",
                    ].map((tip) => (
                      <p key={tip} className="flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-400 font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                        {tip}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Right Panel: Form ─────────────────────────────────── */}
            <div className="relative flex-1 p-7 lg:p-9 overflow-y-auto">
              {/* Close button */}
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="absolute right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/60 dark:border-border/60 bg-white/30 dark:bg-card/30 text-muted-foreground hover:text-slate-900 dark:hover:text-foreground transition-all"
              >
                <X className="h-4 w-4" />
              </button>

              {/* ── Already applied ─────────────────────────────────── */}
              {statusConf && existingApplicationStatus ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center gap-5">
                  <div className={`rounded-full border ${statusConf.border} ${statusConf.bg} px-5 py-2 text-xs font-black tracking-wider uppercase ${statusConf.color}`}>
                    {statusConf.label}
                  </div>
                  <div className="space-y-2">
                    <p className="text-lg font-black text-slate-900 dark:text-white">Already Applied</p>
                    <p className="text-sm font-semibold text-slate-500 dark:text-zinc-400 max-w-sm mx-auto">
                      Your application has been received. We will notify you of any status updates.
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/recruiting`}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200/60 dark:border-border/60 bg-white/40 dark:bg-card/40 hover:bg-slate-100 dark:hover:bg-zinc-800 px-5 py-2.5 text-xs font-bold text-slate-700 dark:text-zinc-300 transition-all"
                  >
                    <Building2 className="h-4 w-4 text-indigo-500" />
                    View Status
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

              /* ── Not authenticated ─────────────────────────────────── */
              ) : !isAuthenticated ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center gap-6">
                  <div className="h-16 w-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                    <Zap className="h-8 w-8 text-indigo-500" />
                  </div>
                  <div>
                    <p className="text-xl font-black text-slate-900 dark:text-white mb-2">Sign In to Apply</p>
                    <p className="text-sm font-semibold text-slate-500 dark:text-zinc-400 max-w-xs mx-auto">
                      Create your profile and apply to this role instantly.
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 w-full max-w-xs">
                    <Link href={loginHref} className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-indigo-500/20 transition-all">
                      <Zap className="h-4 w-4" />
                      Sign In & Apply
                    </Link>
                    <Link href="/signup" className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200/60 dark:border-border/60 bg-white/40 dark:bg-card/40 hover:bg-slate-100 dark:hover:bg-zinc-800 px-6 py-3.5 text-sm font-bold text-slate-700 dark:text-zinc-300 transition-all">
                      Create Account
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

              /* ── Application form ─────────────────────────────────── */
              ) : (
                <div className="pt-2">
                  <ApplicationFormClient jobId={jobId} questionnaire={questionnaire} />
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      {trigger}
      {mounted && createPortal(modal, document.body)}
    </>
  );
}
