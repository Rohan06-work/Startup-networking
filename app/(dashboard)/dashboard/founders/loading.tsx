export default function FoundersLoading() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-8 animate-pulse">
      <div className="h-8 w-40 rounded-lg bg-muted/40" />
      <div className="mt-2 h-4 w-64 rounded bg-muted/30" />
      <div className="mt-6 h-12 w-full max-w-md rounded-xl bg-muted/30" />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="rounded-2xl border border-border/60 bg-card/70 p-5">
            <div className="mx-auto h-14 w-14 rounded-full bg-muted/40" />
            <div className="mt-4 h-4 w-2/3 rounded bg-muted/40 mx-auto" />
            <div className="mt-2 h-3 w-1/2 rounded bg-muted/30 mx-auto" />
            <div className="mt-5 h-3 w-full rounded bg-muted/30" />
            <div className="mt-2 h-3 w-4/5 rounded bg-muted/30" />
          </div>
        ))}
      </div>
    </div>
  );
}
