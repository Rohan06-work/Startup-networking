"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import {
  X, Zap, ShieldCheck, Clock, Users,
  ArrowRight, CheckCircle2, Building2
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { ApplicationFormClient } from "@/components/jobs/ApplicationFormClient";

interface EasyApplyModalProps {
  jobId: string;
  isAuthenticated: boolean;
  existingApplicationStatus?: string | null;
  loginHref: string;
  triggerClassName?: string;
  jobTitle?: string;
  companyName?: string;
  applicationCount?: number;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:  { label: "Under Review",  color: "text-amber-300",  bg: "bg-amber-400/10",  border: "border-amber-400/25" },
  accepted: { label: "Accepted! 🎉",  color: "text-emerald-300", bg: "bg-emerald-400/10", border: "border-emerald-400/25" },
  rejected: { label: "Not Selected",  color: "text-red-300",    bg: "bg-red-400/10",    border: "border-red-400/25" },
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
        "group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-8 py-4 text-base font-black text-[#ffffff] shadow-xl shadow-blue-600/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-blue-500/35 flex items-center justify-center gap-3"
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
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" />

          <motion.div
            className="relative w-full sm:max-w-5xl max-h-[96vh] sm:max-h-[88vh] overflow-auto rounded-t-[2rem] sm:rounded-[2.5rem] border border-white/10 bg-[#080f1e] shadow-[0_48px_140px_rgba(0,0,0,0.75)] flex flex-col lg:flex-row dark"
            initial={{ opacity: 0, y: 60, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ── Left Panel: Role info ─────────────────────────────── */}
            <div className="relative overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10 p-7 lg:p-9 lg:w-[360px] shrink-0">
              {/* Ambient glows */}
              <div className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-cyan-500/15 blur-[80px]" />
              <div className="pointer-events-none absolute bottom-0 left-0 h-48 w-48 rounded-full bg-blue-600/10 blur-[60px]" />
              <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:20px_20px]" />

              <div className="relative z-10">
                {/* Badge */}
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-1.5 text-xs font-black uppercase tracking-widest text-cyan-300">
                  <Zap className="h-3.5 w-3.5 fill-cyan-400/40" />
                  Easy Apply · Fast Lane
                </div>

                {/* Job info */}
                <h2 className="text-2xl font-black text-[#ffffff] leading-tight mb-1">
                  {jobTitle || "Open Position"}
                </h2>
                <p className="text-base font-semibold text-cyan-400 mb-6">
                  {companyName || "StartupSync"}
                </p>

                {/* Trust signals */}
                <div className="space-y-3">
                  {[
                    { icon: ShieldCheck, text: "Reviewed directly by the founder", color: "text-emerald-400" },
                    { icon: Clock, text: "Average response in 48 hours", color: "text-blue-400" },
                    { icon: Users, text: applicationCount !== undefined ? `${applicationCount} applicants so far` : "Be an early applicant", color: "text-violet-400" },
                  ].map(({ icon: Icon, text, color }) => (
                    <div key={text} className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/5 border border-white/8 ${color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="text-sm text-slate-400">{text}</span>
                    </div>
                  ))}
                </div>

                {/* Tips */}
                <div className="mt-8 rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                  <p className="text-[11px] font-black uppercase tracking-widest text-slate-500 mb-3">Quick tips</p>
                  <div className="space-y-2">
                    {[
                      "Be specific about your wins",
                      "Mention the startup's mission",
                      "Keep it under 300 words",
                    ].map((tip) => (
                      <p key={tip} className="flex items-center gap-2 text-xs text-slate-400">
                        <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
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
                className="absolute right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-[#ffffff] transition-all"
              >
                <X className="h-4 w-4" />
              </button>

              {/* ── Already applied ─────────────────────────────────── */}
              {statusConf && existingApplicationStatus ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center gap-5">
                  <div className={`rounded-full border ${statusConf.border} ${statusConf.bg} px-5 py-2 text-sm font-black ${statusConf.color}`}>
                    Status: {statusConf.label}
                  </div>
                  <div className="space-y-2">
                    <p className="text-lg font-black text-[#ffffff]">You've already applied!</p>
                    <p className="text-sm text-slate-400 max-w-sm mx-auto">
                      Your application is in. We'll notify you when the team responds.
                    </p>
                  </div>
                  <Link
                    href={`/startups/${jobId}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/8 px-5 py-2.5 text-sm font-bold text-[#ffffff] transition-all"
                  >
                    <Building2 className="h-4 w-4" />
                    View Startup Profile
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

              /* ── Not authenticated ─────────────────────────────────── */
              ) : !isAuthenticated ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center gap-6">
                  <div className="h-16 w-16 rounded-2xl bg-blue-600/15 border border-blue-500/20 flex items-center justify-center">
                    <Zap className="h-8 w-8 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xl font-black text-[#ffffff] mb-2">Sign in to apply</p>
                    <p className="text-sm text-slate-400 max-w-xs mx-auto">
                      Create your free profile and apply to this role with one click.
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 w-full max-w-xs">
                    <Link href={loginHref} className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-6 py-3.5 text-sm font-black text-[#ffffff] shadow-lg transition-all">
                      <Zap className="h-4 w-4" />
                      Sign in & Apply
                    </Link>
                    <Link href="/signup" className="flex items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/5 hover:bg-white/8 px-6 py-3.5 text-sm font-bold text-[#ffffff] transition-all">
                      Create free account
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

              /* ── Application form ─────────────────────────────────── */
              ) : (
                <div className="pt-2">
                  <ApplicationFormClient jobId={jobId} />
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
