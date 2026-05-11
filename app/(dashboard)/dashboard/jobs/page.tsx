import type { Metadata } from "next";
import { getJobs } from "@/lib/queries/job.queries";
import { JobCard } from "@/components/jobs/JobCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Briefcase, Search } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = { title: "Jobs" };

interface Props { searchParams: Promise<{ search?: string; is_remote?: string; page?: string }> }

export default async function JobsPage({ searchParams }: Props) {
  const params = await searchParams;
  const { data: jobs, count, hasMore } = await getJobs({
    search: params.search,
    is_remote: params.is_remote === "true" ? true : undefined,
    page: Number(params.page) || 1,
  });

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Jobs</h1>
          <p className="mt-1 text-sm text-muted-foreground">{count} open positions</p>
        </div>
        <Link href="/jobs/new" className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors">Post a Job</Link>
      </div>

      <form className="mt-6 flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input name="search" defaultValue={params.search} placeholder="Search jobs…" className="w-full rounded-xl border bg-card pl-11 pr-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <Link href={`/jobs?is_remote=${params.is_remote === "true" ? "" : "true"}`} className={`flex items-center rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${params.is_remote === "true" ? "border-brand-600 bg-brand-50 text-brand-700" : "hover:bg-muted"}`}>
          Remote only
        </Link>
      </form>

      <div className="mt-8 space-y-3">
        {jobs.length > 0 ? (
          jobs.map((job) => <JobCard key={job.id} job={job} />)
        ) : (
          <EmptyState icon={<Briefcase className="h-6 w-6" />} title="No jobs found" description="Try different search terms or post the first one." />
        )}
      </div>

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <Link href={`/jobs?page=${(Number(params.page) || 1) + 1}${params.search ? `&search=${params.search}` : ""}`} className="rounded-xl border px-6 py-2.5 text-sm font-medium hover:bg-muted transition-colors">Load more</Link>
        </div>
      )}
    </div>
  );
}
