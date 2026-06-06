export default function AIShipyardLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 animate-pulse">
      <div className="rounded-3xl border border-border/70 bg-card/70 p-6">
        <div className="h-5 w-28 rounded bg-muted/40" />
        <div className="mt-3 h-8 w-2/3 rounded bg-muted/40" />
        <div className="mt-3 h-4 w-5/6 rounded bg-muted/30" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="h-20 rounded-2xl border border-border/70 bg-card/70" />
          <div className="h-20 rounded-2xl border border-border/70 bg-card/70" />
          <div className="h-56 rounded-2xl border border-border/70 bg-card/70" />
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-52 rounded-2xl border border-border/70 bg-card/70" />
          ))}
        </div>
        <aside className="space-y-4 lg:col-span-4">
          <div className="h-48 rounded-2xl border border-border/70 bg-card/70" />
          <div className="h-48 rounded-2xl border border-border/70 bg-card/70" />
          <div className="h-40 rounded-2xl border border-border/70 bg-card/70" />
        </aside>
      </div>
    </div>
  );
}
