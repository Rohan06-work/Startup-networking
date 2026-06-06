import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import {
  generateWeeklyIntroSuggestions,
  updateWeeklyIntroSuggestionStatus,
} from "@/lib/actions/growth.actions";
import { getGrowthInsights } from "@/lib/queries/growth.queries";
import { SubmitButton } from "@/components/shared/SubmitButton";

function KpiCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default async function InsightsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const insights = await getGrowthInsights(user.id);
  const k = insights.kpis;

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-3xl font-bold">Growth Insights</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Track retention loops and execution signals across your founder operating system.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <form action={async () => {"use server"; await generateWeeklyIntroSuggestions(); }}>
          <SubmitButton label="Generate Weekly Intro Suggestions" pendingLabel="Generating..." className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white" />
        </form>
        <Link href="/dashboard/warm-intros" className="rounded-md border px-3 py-1.5 text-sm">
          Open Warm Intros
        </Link>
      </div>

      <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Founder Score" value={k.founder_score} hint={`Streak: ${k.build_streak_days} days`} />
        <KpiCard label="Build Logs (7d)" value={k.build_logs_7d} />
        <KpiCard label="Matches Accepted (7d)" value={k.matches_accepted_7d} />
        <KpiCard label="Intros Requested (7d)" value={k.intros_requested_7d} />
        <KpiCard label="Challenges Joined (30d)" value={k.challenges_joined_30d} />
        <KpiCard label="Campaigns Created (30d)" value={k.campaigns_created_30d} />
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-4">
          <h2 className="text-lg font-semibold">Weekly Intro Suggestions</h2>
          <p className="mt-1 text-xs text-muted-foreground">Week of {insights.week_start}</p>
          <div className="mt-3 space-y-2">
            {insights.weekly_suggestions.map((suggestion: any) => (
              <div key={suggestion.id} className="rounded-lg border bg-background/40 p-3">
                <p className="text-sm font-medium">{suggestion.target?.full_name || suggestion.target?.username || "Suggested founder"}</p>
                <p className="mt-1 text-xs text-muted-foreground">{suggestion.reason || "High fit for intro"}</p>
                <p className="mt-1 text-xs text-muted-foreground">Status: {suggestion.status}</p>
                {suggestion.status === "new" && (
                  <div className="mt-2 flex gap-2">
                    <form action={async () => {"use server"; await updateWeeklyIntroSuggestionStatus(suggestion.id, "contacted");}}>
                      <SubmitButton label="Mark Contacted" pendingLabel="..." className="rounded-md border px-2.5 py-1 text-xs" />
                    </form>
                    <form action={async () => {"use server"; await updateWeeklyIntroSuggestionStatus(suggestion.id, "dismissed");}}>
                      <SubmitButton label="Dismiss" pendingLabel="..." className="rounded-md border px-2.5 py-1 text-xs" />
                    </form>
                  </div>
                )}
              </div>
            ))}
            {insights.weekly_suggestions.length === 0 && (
              <p className="text-sm text-muted-foreground">No suggestions yet. Generate this week’s intro batch.</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <h2 className="text-lg font-semibold">Recent Activity Events</h2>
          <div className="mt-3 space-y-2">
            {insights.events.map((event: any) => (
              <div key={event.id} className="rounded-lg border bg-background/40 px-3 py-2">
                <p className="text-sm font-medium">{event.event_type.replaceAll("_", " ")}</p>
                <p className="text-xs text-muted-foreground">{new Date(event.created_at).toLocaleString()}</p>
              </div>
            ))}
            {insights.events.length === 0 && (
              <p className="text-sm text-muted-foreground">No events tracked yet.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
