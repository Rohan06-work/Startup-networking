"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export function BackgroundEffects() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const y3 = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const y4 = useTransform(scrollYProgress, [0, 1], [0, -120]);

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* ── Deep rich base wash ── */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-50 via-blue-50/40 to-violet-50/30 dark:from-zinc-950 dark:via-blue-950/20 dark:to-violet-950/10" />

      {/* ── Aurora mesh gradient layer — intensified ── */}
      <div className="bg-fx-aurora absolute inset-0" />

      {/* ── Noise overlay for texture ── */}
      <div className="noise-overlay absolute inset-0" />

      {/* ── Fine dot-grid pattern ── */}
      <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(99,102,241,0.07)_1px,transparent_1px)] bg-[size:32px_32px] dark:bg-[radial-gradient(circle,rgba(99,102,241,0.12)_1px,transparent_1px)]" />

      {/* ── Top hero gradient wash — stronger presence ── */}
      <div className="absolute inset-x-0 top-0 h-[700px] bg-gradient-to-b from-blue-500/[0.06] via-indigo-500/[0.04] to-transparent dark:from-blue-500/[0.12] dark:via-indigo-500/[0.06]" />

      {/* ── Bottom page gradient fade ── */}
      <div className="absolute inset-x-0 bottom-0 h-[400px] bg-gradient-to-t from-violet-500/[0.03] to-transparent dark:from-violet-500/[0.06]" />

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* Animated mesh gradient orbs — vivid, slow-drifting         */}
      {/* ═══════════════════════════════════════════════════════════ */}

      {/* Orb 1 — Blue/Indigo, top-left, 20s drift */}
      <motion.div
        style={{ y: y1 }}
        animate={{
          x: [0, 80, 0, -80, 0],
          y: [0, -50, 0, 50, 0],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[5%] left-[5%] h-[600px] w-[600px] rounded-full blur-[140px] bg-fx-orb-blue"
      />

      {/* Orb 2 — Violet/Fuchsia, right side, 25s drift */}
      <motion.div
        style={{ y: y2 }}
        animate={{
          x: [0, -60, 0, 60, 0],
          y: [0, 60, 0, -60, 0],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[30%] right-[0%] h-[550px] w-[550px] rounded-full blur-[150px] bg-fx-orb-violet"
      />

      {/* Orb 3 — Emerald/Teal, bottom-left, 30s drift */}
      <motion.div
        style={{ y: y3 }}
        animate={{
          x: [0, 50, 0, -50, 0],
          y: [0, -70, 0, 70, 0],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[65%] left-[10%] h-[500px] w-[500px] rounded-full blur-[130px] bg-fx-orb-emerald"
      />

      {/* Orb 4 — Amber/Rose, center-right, 22s drift */}
      <motion.div
        style={{ y: y4 }}
        animate={{
          x: [0, -90, 0, 90, 0],
          y: [0, 40, 0, -40, 0],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[50%] left-[50%] h-[480px] w-[480px] rounded-full blur-[120px] bg-fx-orb-amber"
      />

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* Sonar pulse rings — expanding from center                  */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="bg-fx-ring h-[120px] w-[120px] rounded-full border-2 border-indigo-400/15 dark:border-indigo-400/20" style={{ animationDelay: '0s' }} />
        <div className="bg-fx-ring absolute inset-0 h-[120px] w-[120px] rounded-full border-2 border-blue-400/10 dark:border-blue-400/15" style={{ animationDelay: '2.7s' }} />
        <div className="bg-fx-ring absolute inset-0 h-[120px] w-[120px] rounded-full border border-violet-400/8 dark:border-violet-400/10" style={{ animationDelay: '5.4s' }} />
      </div>

      {/* ── Horizontal accent line separators with glow ── */}
      <div className="absolute top-[33%] inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/10 to-transparent dark:via-blue-500/15" />
      <div className="absolute top-[66%] inset-x-0 h-px bg-gradient-to-r from-transparent via-violet-500/8 to-transparent dark:via-violet-500/12" />

      {/* ── Inline CSS for background-specific animations ── */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            /* ── Intensified aurora mesh ── */
            .bg-fx-aurora {
              background: linear-gradient(
                -45deg,
                rgba(59, 130, 246, 0.08),
                rgba(99, 102, 241, 0.06),
                rgba(139, 92, 246, 0.06),
                rgba(16, 185, 129, 0.04),
                rgba(59, 130, 246, 0.08)
              );
              background-size: 400% 400%;
              animation: bg-fx-aurora-shift 18s ease infinite;
            }

            .dark .bg-fx-aurora {
              background: linear-gradient(
                -45deg,
                rgba(59, 130, 246, 0.14),
                rgba(99, 102, 241, 0.10),
                rgba(139, 92, 246, 0.10),
                rgba(16, 185, 129, 0.06),
                rgba(59, 130, 246, 0.14)
              );
              background-size: 400% 400%;
              animation: bg-fx-aurora-shift 18s ease infinite;
            }

            @keyframes bg-fx-aurora-shift {
              0%   { background-position: 0% 50%; }
              25%  { background-position: 50% 100%; }
              50%  { background-position: 100% 50%; }
              75%  { background-position: 50% 0%; }
              100% { background-position: 0% 50%; }
            }

            /* ── Orb color cycling ── */
            .bg-fx-orb-blue {
              background-color: rgba(59, 130, 246, 0.12);
              animation: bg-fx-orb-blue-cycle 10s ease-in-out infinite;
            }
            .dark .bg-fx-orb-blue {
              background-color: rgba(59, 130, 246, 0.18);
              animation: bg-fx-orb-blue-cycle-dark 10s ease-in-out infinite;
            }

            .bg-fx-orb-violet {
              background-color: rgba(139, 92, 246, 0.10);
              animation: bg-fx-orb-violet-cycle 12s ease-in-out infinite;
            }
            .dark .bg-fx-orb-violet {
              background-color: rgba(139, 92, 246, 0.16);
              animation: bg-fx-orb-violet-cycle-dark 12s ease-in-out infinite;
            }

            .bg-fx-orb-emerald {
              background-color: rgba(16, 185, 129, 0.07);
              animation: bg-fx-orb-emerald-cycle 14s ease-in-out infinite;
            }
            .dark .bg-fx-orb-emerald {
              background-color: rgba(16, 185, 129, 0.10);
              animation: bg-fx-orb-emerald-cycle-dark 14s ease-in-out infinite;
            }

            .bg-fx-orb-amber {
              background-color: rgba(245, 158, 11, 0.06);
              animation: bg-fx-orb-amber-cycle 11s ease-in-out infinite;
            }
            .dark .bg-fx-orb-amber {
              background-color: rgba(245, 158, 11, 0.10);
              animation: bg-fx-orb-amber-cycle-dark 11s ease-in-out infinite;
            }

            @keyframes bg-fx-orb-blue-cycle {
              0%, 100% { background-color: rgba(59, 130, 246, 0.12); }
              50%      { background-color: rgba(99, 102, 241, 0.15); }
            }
            @keyframes bg-fx-orb-blue-cycle-dark {
              0%, 100% { background-color: rgba(59, 130, 246, 0.18); }
              50%      { background-color: rgba(99, 102, 241, 0.22); }
            }

            @keyframes bg-fx-orb-violet-cycle {
              0%, 100% { background-color: rgba(139, 92, 246, 0.10); }
              50%      { background-color: rgba(217, 70, 239, 0.12); }
            }
            @keyframes bg-fx-orb-violet-cycle-dark {
              0%, 100% { background-color: rgba(139, 92, 246, 0.16); }
              50%      { background-color: rgba(217, 70, 239, 0.20); }
            }

            @keyframes bg-fx-orb-emerald-cycle {
              0%, 100% { background-color: rgba(16, 185, 129, 0.07); }
              50%      { background-color: rgba(20, 184, 166, 0.10); }
            }
            @keyframes bg-fx-orb-emerald-cycle-dark {
              0%, 100% { background-color: rgba(16, 185, 129, 0.10); }
              50%      { background-color: rgba(20, 184, 166, 0.14); }
            }

            @keyframes bg-fx-orb-amber-cycle {
              0%, 100% { background-color: rgba(245, 158, 11, 0.06); }
              50%      { background-color: rgba(244, 63, 94, 0.08); }
            }
            @keyframes bg-fx-orb-amber-cycle-dark {
              0%, 100% { background-color: rgba(245, 158, 11, 0.10); }
              50%      { background-color: rgba(244, 63, 94, 0.14); }
            }

            /* ── Sonar ring pulse ── */
            .bg-fx-ring {
              animation: bg-fx-sonar 8s ease-out infinite;
            }

            @keyframes bg-fx-sonar {
              0% {
                transform: scale(1);
                opacity: 0.7;
              }
              70% {
                opacity: 0.1;
              }
              100% {
                transform: scale(14);
                opacity: 0;
              }
            }

            /* ── Reduce motion ── */
            @media (prefers-reduced-motion: reduce) {
              .bg-fx-aurora,
              .bg-fx-orb-blue,
              .bg-fx-orb-violet,
              .bg-fx-orb-emerald,
              .bg-fx-orb-amber,
              .bg-fx-ring {
                animation: none !important;
              }
            }
          `,
        }}
      />
    </div>
  );
}
