import Link from "next/link";
import { joinChallenge } from "@/lib/actions/growth.actions";
import { getChallenges } from "@/lib/queries/growth.queries";
import { SubmitButton } from "@/components/shared/SubmitButton";

export default async function ChallengesPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  const page = Math.max(1, Number(params?.page || "1") || 1);
  const challenges = await getChallenges(page, 20);
  const hasNextPage = challenges.length === 20;
  const prevPage = page > 1 ? page - 1 : null;
  const nextPage = hasNextPage ? page + 1 : null;

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="text-3xl font-bold">Weekly Challenges</h1>
      <p className="mt-2 text-sm text-muted-foreground">Recurring build sprints and launch competitions to drive community retention.</p>

      <div className="mt-6 space-y-3">
        {challenges.map((challenge: any) => (
          <article key={challenge.id} className="rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">{challenge.category || "Open"} • ends {new Date(challenge.ends_at).toLocaleDateString()}</p>
            <h2 className="text-lg font-semibold mt-1">{challenge.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{challenge.description || "No description yet."}</p>
            <p className="mt-2 text-xs text-muted-foreground">Reward: {challenge.reward || "Visibility"}</p>
            <form action={async () => {"use server"; await joinChallenge(challenge.id);}} className="mt-3">
              <SubmitButton label="Join Challenge" pendingLabel="Joining..." className="rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white" />
            </form>
          </article>
        ))}
        {challenges.length === 0 && <p className="text-sm text-muted-foreground">No active challenges yet.</p>}
      </div>

      <div className="mt-6 flex items-center justify-between">
        {prevPage ? (
          <Link href={`/dashboard/challenges?page=${prevPage}`} className="rounded-md border px-3 py-1.5 text-sm">
            Previous
          </Link>
        ) : (
          <span />
        )}
        <span className="text-xs text-muted-foreground">Page {page}</span>
        {nextPage ? (
          <Link href={`/dashboard/challenges?page=${nextPage}`} className="rounded-md border px-3 py-1.5 text-sm">
            Next
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
