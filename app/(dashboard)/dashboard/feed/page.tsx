import type { Metadata } from "next";
import { Suspense } from "react";
import { getStartups } from "@/lib/queries/startup.queries";
import { StartupCard } from "@/components/startups/StartupCard";
import { StartupCardSkeleton } from "@/components/shared/Skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { Rocket, Search } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = { title: "Feed" };

interface Props {
  searchParams: Promise<{ search?: string; stage?: string; industry?: string; page?: string }>;
}

export default async function FeedPage({ searchParams }: Props) {
  const params = await searchParams;
  const { data: startups, count, hasMore } = await getStartups({
    search: params.search,
    stage: params.stage,
    industry: params.industry,
    page: Number(params.page) || 1,
  });

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Discovery Feed</h1>
          <p className="mt-1 text-sm text-muted-foreground">{count} startups in the ecosystem</p>
        </div>
        <Link href="/dashboard/startups/new" className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors">
          + Add Startup
        </Link>
      </div>

      {/* Search */}
      <form className="mt-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            name="search"
            defaultValue={params.search}
            placeholder="Search startups…"
            className="w-full rounded-xl border bg-card pl-11 pr-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </form>

      {/* Filter chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        {["idea", "pre-seed", "seed", "series-a", "growth"].map((stage) => (
          <Link
            key={stage}
            href={`/dashboard/feed?stage=${params.stage === stage ? "" : stage}${params.search ? `&search=${params.search}` : ""}`}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              params.stage === stage ? "border-brand-600 bg-brand-50 text-brand-700" : "hover:bg-muted"
            }`}
          >
            {stage.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
          </Link>
        ))}
      </div>

      {/* Grid */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {startups.length > 0 ? (
          startups.map((s) => <StartupCard key={s.id} startup={s} />)
        ) : (
          <div className="col-span-full">
            <EmptyState icon={<Rocket className="h-6 w-6" />} title="No startups found" description="Try adjusting your filters or add the first one!" action={<Link href="/dashboard/startups/new" className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700">Add Startup</Link>} />
          </div>
        )}
      </div>

      {/* Pagination */}
      {hasMore && (
        <div className="mt-8 flex justify-center">
          <Link href={`/dashboard/feed?page=${(Number(params.page) || 1) + 1}${params.search ? `&search=${params.search}` : ""}${params.stage ? `&stage=${params.stage}` : ""}`} className="rounded-xl border px-6 py-2.5 text-sm font-medium hover:bg-muted transition-colors">
            Load more
          </Link>
        </div>
      )}
    </div>
  );
}
