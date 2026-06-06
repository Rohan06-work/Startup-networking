import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getOwnedStartups, getRoadmapItems } from "@/lib/queries/growth.queries";
import { RoadmapForm } from "./roadmap-form";

function statusClass(status: string) {
  if (status === "done") return "text-green-400 bg-green-500/10 border-green-500/20";
  if (status === "in_progress") return "text-blue-300 bg-blue-500/10 border-blue-500/20";
  if (status === "blocked") return "text-red-400 bg-red-500/10 border-red-500/20";
  return "text-muted-foreground bg-muted/30 border-border";
}

export default async function RoadmapPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [items, startups] = await Promise.all([
    getRoadmapItems(user.id, 1, 50),
    getOwnedStartups(user.id),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="text-3xl font-bold">Startup Roadmap</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Turn strategy into execution with visible roadmap items tied to your startups.
      </p>

      <RoadmapForm startups={startups as any[]} />

      <div className="mt-6 space-y-3">
        {items.map((item: any) => (
          <article key={item.id} className="rounded-xl border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{item.title}</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.startup?.name || "Unknown startup"}
                  {item.target_date ? ` • Target ${new Date(item.target_date).toLocaleDateString()}` : ""}
                </p>
              </div>
              <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${statusClass(item.status)}`}>
                {item.status}
              </span>
            </div>
            {item.description && (
              <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
            )}
          </article>
        ))}
        {items.length === 0 && (
          <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            No roadmap items yet. Add your first execution milestone now.
          </div>
        )}
      </div>
    </div>
  );
}
