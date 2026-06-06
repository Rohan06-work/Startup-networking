export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-8 animate-pulse">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <div className="h-6 w-48 rounded-full bg-muted" />
          <div className="h-8 w-72 rounded-xl bg-muted" />
          <div className="h-4 w-96 rounded bg-muted" />
        </div>
        <div className="h-10 w-36 rounded-2xl bg-muted" />
      </div>

      {/* Hero Score Card */}
      <div className="rounded-[2rem] border border-border bg-card p-8">
        <div className="flex flex-col lg:flex-row items-center gap-10">
          <div className="h-[200px] w-[200px] rounded-full border-4 border-border bg-muted shrink-0" />
          <div className="flex-1 w-full space-y-4">
            <div className="h-7 w-52 rounded-xl bg-muted" />
            <div className="h-4 w-80 rounded bg-muted" />
            <div className="h-3 w-full rounded-full bg-muted" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-20 rounded-xl bg-muted" />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="space-y-3">
        <div className="h-5 w-40 rounded bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-36 rounded-2xl bg-card border border-border" />
          ))}
        </div>
      </div>

      {/* Tier Ladder */}
      <div className="space-y-3">
        <div className="h-5 w-32 rounded bg-muted" />
        <div className="rounded-2xl border border-border bg-card overflow-hidden divide-y divide-border">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-12 bg-card" />
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <div className="h-5 w-36 rounded bg-muted" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 rounded-2xl bg-card border border-border" />
        ))}
      </div>
    </div>
  );
}
