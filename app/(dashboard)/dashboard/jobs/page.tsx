import type { Metadata } from "next";
import { getJobs } from "@/lib/queries/job.queries";
import { JobCard } from "@/components/jobs/JobCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Briefcase, Search, Filter, Plus, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Manage Jobs" };

interface Props { searchParams: Promise<{ search?: string; is_remote?: string; page?: string }> }

export default async function JobsPage({ searchParams }: Props) {
  const params = await searchParams;
  const { data: jobs, count, hasMore } = await getJobs({
    search: params.search,
    is_remote: params.is_remote === "true" ? true : undefined,
    page: Number(params.page) || 1,
  });

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            Manage Jobs
            <span className="bg-brand-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">{count} Active</span>
          </h1>
          <p className="text-muted-foreground mt-1">Track and manage your startup's open roles.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/jobs/new" className="flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-500 transition-colors shadow-lg shadow-brand-500/20">
            <Plus className="h-4 w-4" /> Post New Job
          </Link>
        </div>
      </div>

      {/* Filters & Actions */}
      <div className="p-6 rounded-[2rem] glass-panel border border-white/5 mb-8">
        <form className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
            <Input 
              name="search" 
              defaultValue={params.search} 
              placeholder="Search by job title, department, or keyword..." 
              className="w-full rounded-xl glass-panel border-white/10 pl-14 pr-4 h-12 text-white placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-brand-500/50 transition-all" 
            />
          </div>
          <div className="flex gap-3">
            <Link 
              href={`/dashboard/jobs?is_remote=${params.is_remote === "true" ? "" : "true"}`} 
              className={`flex items-center gap-2 rounded-xl border px-6 h-12 text-sm font-medium transition-all ${
                params.is_remote === "true" 
                  ? "border-brand-500/50 bg-brand-500/10 text-brand-400 shadow-[0_0_15px_rgba(99,102,241,0.15)]" 
                  : "border-white/10 text-white hover:bg-white/5"
              }`}
            >
              <Filter className="h-4 w-4" /> Remote Only
            </Link>
          </div>
        </form>
      </div>

      {/* Table/List View */}
      <div className="space-y-4">
        {jobs.length > 0 ? (
          jobs.map((job) => (
            <div key={job.id} className="p-6 rounded-2xl glass-card border border-white/5 hover:border-brand-500/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 group">
              <div className="flex items-start gap-5">
                <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-brand-500/10 group-hover:border-brand-500/30 transition-all">
                  <Briefcase className="h-6 w-6 text-muted-foreground group-hover:text-brand-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-brand-300 transition-colors mb-1">
                    {job.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <span className="text-white font-medium">{job.startup?.name}</span>
                    <span>•</span>
                    <span>{job.location || 'Remote'}</span>
                    <span>•</span>
                    <span className="text-green-400 font-medium">
                      ${job.salary_min ? (job.salary_min / 1000) + 'k' : ''} {job.salary_max ? '- $' + (job.salary_max / 1000) + 'k' : ''}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block mr-4">
                  <p className="text-2xl font-bold text-white">42</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest">Applicants</p>
                </div>
                <Button variant="outline" className="rounded-xl border-white/10 hover:bg-white/5 text-white">
                  Edit Role
                </Button>
                <Link href={`/dashboard/jobs/${job.id}`}>
                  <Button className="rounded-xl bg-brand-600 hover:bg-brand-500 text-white">
                    View <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center glass-panel rounded-[2rem] border border-white/5">
            <div className="h-16 w-16 bg-brand-500/10 border border-brand-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Briefcase className="h-8 w-8 text-brand-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No active jobs</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-6">
              You haven't posted any open roles yet. Create your first job listing to start building your team.
            </p>
            <Link href="/dashboard/jobs/new">
              <button className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-semibold transition-colors shadow-lg shadow-brand-500/20">
                Post your first job
              </button>
            </Link>
          </div>
        )}
      </div>

      {hasMore && (
        <div className="mt-10 flex justify-center">
          <Link 
            href={`/dashboard/jobs?page=${(Number(params.page) || 1) + 1}${params.search ? `&search=${params.search}` : ""}`} 
            className="rounded-xl border border-white/10 px-8 py-3 text-sm font-semibold text-white hover:bg-white/5 transition-colors"
          >
            Load more jobs
          </Link>
        </div>
      )}
    </div>
  );
}
