export default function DashboardLoading() {
  return (
    <div
      className="relative mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 space-y-6"
      aria-busy="true"
      aria-label="Loading dashboard view"
    >
      {/* Top hairline progress bar */}
      <div className="fixed inset-x-0 top-0 z-40 h-[2px] overflow-hidden bg-transparent pointer-events-none">
        <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 animate-loading-bar" />
      </div>

      {/* Welcome Header Skeleton */}
      <div className="rounded-2xl border border-border/70 bg-card/80 p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-6 w-28 rounded-full bg-muted/70 shimmer" />
              <div className="h-6 w-20 rounded-full bg-muted/55 shimmer" />
            </div>
            <div className="h-9 w-64 rounded-xl bg-muted/80 shimmer" />
            <div className="h-4 w-full max-w-lg rounded-lg bg-muted/50 shimmer" />
          </div>
          <div className="flex gap-2.5">
            <div className="h-10 w-28 rounded-xl bg-muted/65 shimmer" />
            <div className="h-10 w-32 rounded-xl bg-muted/80 shimmer" />
          </div>
        </div>
      </div>

      {/* Consolidated Telemetry Bento Grid Skeleton */}
      <div className="rounded-2xl border border-border/70 bg-card/80 p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-border/50 pb-4">
          <div className="space-y-1.5">
            <div className="h-3 w-24 rounded bg-muted/60 shimmer" />
            <div className="h-6 w-52 rounded-lg bg-muted/80 shimmer" />
          </div>
          <div className="h-5 w-28 rounded-full bg-muted/55 shimmer" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-border/60 bg-background/50 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-24 rounded bg-muted/70 shimmer" />
                <div className="h-8 w-8 rounded-xl bg-muted/60 shimmer" />
              </div>
              <div className="h-8 w-20 rounded-lg bg-muted/80 shimmer" />
              <div className="h-3 w-28 rounded bg-muted/50 shimmer" />
            </div>
          ))}
        </div>
      </div>

      {/* Split Workspace Skeleton */}
      <div className="grid gap-6 lg:grid-cols-[1.45fr_0.55fr]">
        <div className="rounded-2xl border border-border/70 bg-card/80 p-6 space-y-4 min-h-[280px]">
          <div className="flex items-center justify-between">
            <div className="h-5 w-48 rounded-lg bg-muted/80 shimmer" />
            <div className="h-8 w-40 rounded-xl bg-muted/60 shimmer" />
          </div>
          <div className="grid gap-3 sm:grid-cols-3 pt-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-36 rounded-2xl bg-muted/55 shimmer" />
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card/80 p-6 space-y-3 min-h-[280px]">
          <div className="h-5 w-36 rounded-lg bg-muted/80 shimmer" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-muted/55 shimmer" />
          ))}
        </div>
      </div>
    </div>
  );
}
