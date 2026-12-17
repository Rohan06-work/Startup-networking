"use client";

import { Logo } from "@/components/shared/Logo";

export default function GlobalLoading() {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-background/95 backdrop-blur-sm"
      role="status"
      aria-live="polite"
      aria-label="Loading StartupSync"
    >
      {/* Sleek top indeterminate progress rail */}
      <div className="h-[2.5px] w-full overflow-hidden bg-muted/60">
        <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 animate-loading-bar" />
      </div>

      {/* Minimal ambient page skeleton preview */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
        {/* Top bar skeleton */}
        <div className="flex items-center justify-between gap-4">
          <Logo size="sm" animate={true} />
          <div className="hidden sm:flex items-center gap-2.5">
            <div className="h-8 w-20 rounded-xl bg-muted/60 shimmer" />
            <div className="h-8 w-24 rounded-xl bg-muted/70 shimmer" />
          </div>
        </div>

        {/* Center hero + cards shimmer preview */}
        <div className="my-auto space-y-8 py-12">
          <div className="mx-auto max-w-2xl space-y-4 text-center">
            <div className="mx-auto h-6 w-44 rounded-full bg-muted/70 shimmer" />
            <div className="mx-auto h-10 w-full max-w-lg rounded-2xl bg-muted/80 shimmer" />
            <div className="mx-auto h-4 w-3/4 rounded-lg bg-muted/55 shimmer" />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border/60 bg-card/70 p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="h-8 w-8 rounded-xl bg-muted/70 shimmer" />
                  <div className="h-4 w-16 rounded-full bg-muted/50 shimmer" />
                </div>
                <div className="h-5 w-2/3 rounded-lg bg-muted/75 shimmer" />
                <div className="h-3.5 w-full rounded bg-muted/45 shimmer" />
              </div>
            ))}
          </div>
        </div>

        <div className="text-center text-[11px] font-medium text-muted-foreground">
          Syncing workspace telemetry…
        </div>
      </div>
    </div>
  );
}
