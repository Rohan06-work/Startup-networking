import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getBuildLogs } from "@/lib/queries/growth.queries";
import { BuildLogForm } from "./build-log-form";

export default async function BuildLogPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  const page = Math.max(1, Number(params?.page || "1") || 1);
  const user = await getCurrentUser();
  if (!user) return null;

  const logs = await getBuildLogs(user.id, page, 20);
  const hasNextPage = logs.length === 20;
  const prevPage = page > 1 ? page - 1 : null;
  const nextPage = hasNextPage ? page + 1 : null;

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="text-3xl font-bold">Build in Public Timeline</h1>
      <p className="mt-2 text-sm text-muted-foreground">Log milestones, traction, and momentum updates that power your credibility graph.</p>

      <BuildLogForm />

      <div className="mt-6 space-y-3">
        {logs.map((log: any) => (
          <article key={log.id} className="rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">{new Date(log.created_at).toLocaleString()} • {log.stage}</p>
            <h2 className="text-lg font-semibold mt-1">{log.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{log.body}</p>
            {log.metric_name && <p className="mt-2 text-sm"><strong>{log.metric_name}:</strong> {log.metric_value ?? "-"}</p>}
          </article>
        ))}
        {logs.length === 0 && (
          <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            No updates yet. Publish your first build milestone to start your public execution history.
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between">
        {prevPage ? (
          <Link href={`/dashboard/build-log?page=${prevPage}`} className="rounded-md border px-3 py-1.5 text-sm">
            Previous
          </Link>
        ) : (
          <span />
        )}
        <span className="text-xs text-muted-foreground">Page {page}</span>
        {nextPage ? (
          <Link href={`/dashboard/build-log?page=${nextPage}`} className="rounded-md border px-3 py-1.5 text-sm">
            Next
          </Link>
        ) : (
          <span />
        )}
      </div>

      <div className="mt-6 rounded-xl border bg-card p-4">
        <p className="text-sm font-semibold">Next: turn updates into growth</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/dashboard/distribution" className="rounded-md border px-3 py-1.5 text-xs">Create distribution campaign</Link>
          <Link href="/dashboard/leaderboards" className="rounded-md border px-3 py-1.5 text-xs">Track leaderboard movement</Link>
        </div>
      </div>
    </div>
  );
}
