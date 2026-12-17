"use client";

/**
 * Lightweight, GPU-friendly ambient background layers.
 * Uses radial gradients instead of multi-hundred-pixel CSS blur filters
 * to keep scrolling locked at 60/120fps across desktop and mobile.
 */
export function BackgroundEffects() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Base gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-50 via-blue-50/30 to-background dark:from-zinc-950 dark:via-blue-950/15 dark:to-background" />

      {/* Radial ambient glow pools (no heavy blur filter) */}
      <div
        className="absolute inset-0 opacity-85 dark:opacity-100"
        style={{
          backgroundImage: [
            "radial-gradient(620px 520px at 14% 12%, rgba(59, 130, 246, 0.11), transparent 70%)",
            "radial-gradient(560px 500px at 90% 34%, rgba(99, 102, 241, 0.10), transparent 70%)",
            "radial-gradient(500px 440px at 16% 68%, rgba(16, 185, 129, 0.08), transparent 70%)",
            "radial-gradient(480px 420px at 60% 50%, rgba(14, 165, 233, 0.06), transparent 70%)",
          ].join(", "),
        }}
      />

      {/* Top hero soft gradient wash */}
      <div className="absolute inset-x-0 top-0 h-[650px] bg-gradient-to-b from-blue-500/[0.05] via-indigo-500/[0.03] to-transparent dark:from-blue-500/[0.08] dark:via-indigo-500/[0.04]" />

      {/* Bottom page gradient fade */}
      <div className="absolute inset-x-0 bottom-0 h-[350px] bg-gradient-to-t from-violet-500/[0.02] to-transparent dark:from-violet-500/[0.04]" />

      {/* Soft glowing horizon line separators */}
      <div className="absolute top-[35%] inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/10 to-transparent dark:via-blue-500/15" />
      <div className="absolute top-[68%] inset-x-0 h-px bg-gradient-to-r from-transparent via-violet-500/8 to-transparent dark:via-violet-500/12" />
    </div>
  );
}
