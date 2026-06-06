import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getDistributionCampaigns, getOwnedStartups } from "@/lib/queries/growth.queries";
import { DistributionForm } from "./distribution-form";

export default async function DistributionPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  const page = Math.max(1, Number(params?.page || "1") || 1);

  const user = await getCurrentUser();
  if (!user) return null;

  const [campaigns, startups] = await Promise.all([
    getDistributionCampaigns(user.id, page, 20),
    getOwnedStartups(user.id),
  ]);

  const hasNextPage = campaigns.length === 20;
  const prevPage = page > 1 ? page - 1 : null;
  const nextPage = hasNextPage ? page + 1 : null;

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="text-3xl font-bold">Distribution Campaigns</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Plan launch distribution across channels so your build logs and launches reach the right audience.
      </p>

      <DistributionForm startups={startups as any[]} />

      <div className="mt-6 space-y-3">
        {campaigns.map((campaign: any) => (
          <article key={campaign.id} className="rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">{campaign.status} • {new Date(campaign.created_at).toLocaleDateString()}</p>
            <h2 className="mt-1 text-lg font-semibold">{campaign.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{campaign.content_angle}</p>
            <p className="mt-2 text-xs text-muted-foreground">Channels: {(campaign.channels || []).join(", ") || "-"}</p>
            {campaign.startup?.name && <p className="mt-1 text-xs text-muted-foreground">Startup: {campaign.startup.name}</p>}
          </article>
        ))}
        {campaigns.length === 0 && (
          <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            No campaigns yet. Create one and connect it to your next build-log or launch post.
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between">
        {prevPage ? (
          <Link href={`/dashboard/distribution?page=${prevPage}`} className="rounded-md border px-3 py-1.5 text-sm">
            Previous
          </Link>
        ) : (
          <span />
        )}
        <span className="text-xs text-muted-foreground">Page {page}</span>
        {nextPage ? (
          <Link href={`/dashboard/distribution?page=${nextPage}`} className="rounded-md border px-3 py-1.5 text-sm">
            Next
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
