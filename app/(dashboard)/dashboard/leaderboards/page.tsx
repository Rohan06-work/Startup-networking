import { getLeaderboards } from "@/lib/queries/growth.queries";

export default async function LeaderboardsPage() {
  const boards = await getLeaderboards();

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-3xl font-bold">Leaderboards</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Opt-in, rolling 30-day recognition for constructive execution. Paid spend and raw posting volume never affect rank.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl border bg-card p-4">
          <h2 className="font-semibold">Top Founders</h2>
          <div className="mt-3 space-y-2">
            {boards.founders.map((item: any, idx: number) => (
              <p key={idx} className="text-sm">#{idx + 1} {(item.profile?.full_name || item.profile?.username || "Unknown")} <strong className="float-right">{item.score}</strong></p>
            ))}
          </div>
        </section>

        <section className="rounded-xl border bg-card p-4">
          <h2 className="font-semibold">Top Launches</h2>
          <div className="mt-3 space-y-2">
            {boards.launches.map((item: any, idx: number) => (
              <p key={idx} className="text-sm">#{idx + 1} {item.title} <strong className="float-right">{item.votes_count} votes</strong></p>
            ))}
          </div>
        </section>

        <section className="rounded-xl border bg-card p-4">
          <h2 className="font-semibold">Build Streaks</h2>
          <div className="mt-3 space-y-2">
            {boards.streaks.map((item: any, idx: number) => (
              <p key={idx} className="text-sm">#{idx + 1} {(item.profile?.full_name || item.profile?.username || "Unknown")} <strong className="float-right">{item.build_streak_days}d</strong></p>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
