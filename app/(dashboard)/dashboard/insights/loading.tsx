export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="h-8 w-64 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-4 w-96 animate-pulse rounded bg-muted" />
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-24 animate-pulse rounded-xl border bg-card" />
        <div className="h-24 animate-pulse rounded-xl border bg-card" />
        <div className="h-24 animate-pulse rounded-xl border bg-card" />
        <div className="h-24 animate-pulse rounded-xl border bg-card" />
      </div>
    </div>
  );
}
