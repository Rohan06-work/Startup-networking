import Link from "next/link";
import { Building2, Briefcase, ArrowRight } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils/helpers";

interface DashboardRecentActivityProps {
  recentStartups: any[];
  recentJobs: any[];
}

export function DashboardRecentActivity({
  recentStartups,
  recentJobs,
}: DashboardRecentActivityProps) {
  return (
    <section className="grid gap-8 lg:grid-cols-2">
      {/* Recent Startups */}
      <div className="synapse-glass rounded-synapse p-8 text-left border border-border/80 shadow-2xl relative overflow-hidden transition-all duration-300">
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none" />

        <div className="mb-6 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 shadow-md">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-foreground tracking-tight font-display">
                Recent Startups
              </h2>
              <p className="text-xs text-muted-foreground font-medium">Verified ecosystem ventures</p>
            </div>
          </div>
          <Link href="/dashboard/startups" className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 hover:text-blue-500 transition-colors flex items-center gap-1">
            View all &rarr;
          </Link>
        </div>

        <div className="space-y-3.5 relative z-10">
          {recentStartups.map((startup: any) => (
            <Link
              key={startup.id}
              href={`/dashboard/startups/${startup.id}`}
              className="group block rounded-2xl border border-border/80 bg-card/80 dark:bg-card/80 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:bg-muted/50 dark:hover:bg-slate-800/80 hover:shadow-xl hover:shadow-blue-500/10 text-left backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-base font-bold text-foreground group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors truncate">{startup.name}</p>
                  <div className="text-[11px] text-muted-foreground mt-2 font-medium flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-md bg-blue-500/10 border border-blue-500/30 px-2.5 py-0.5 font-extrabold text-blue-600 dark:text-blue-400 uppercase tracking-wider text-[10px]">
                      {startup.stage || "Pre-Seed"}
                    </span>
                    <span className="text-muted-foreground/40">•</span>
                    <span>{startup.member_count} members</span>
                    <span className="text-muted-foreground/40">•</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">{startup.open_jobs_count} open jobs</span>
                  </div>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-muted/60 text-muted-foreground group-hover:border-blue-500/40 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 group-hover:scale-110 shrink-0 shadow-lg">
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Jobs */}
      <div className="synapse-glass rounded-synapse p-8 text-left border border-border/80 shadow-2xl relative overflow-hidden transition-all duration-300">
        <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none" />

        <div className="mb-6 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20 shadow-md">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-foreground tracking-tight font-display">
                Recent Jobs
              </h2>
              <p className="text-xs text-muted-foreground font-medium">Transparent equity & hiring roles</p>
            </div>
          </div>
          <Link href="/dashboard/jobs" className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 transition-colors flex items-center gap-1">
            View all &rarr;
          </Link>
        </div>

        <div className="space-y-3.5 relative z-10">
          {(recentJobs || []).length > 0 ? (recentJobs || []).map((job: any) => (
            <Link
              key={job.id}
              href={`/dashboard/jobs/${job.id}`}
              className="group block rounded-2xl border border-border/80 bg-card/80 dark:bg-card/80 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:bg-muted/50 dark:hover:bg-slate-800/80 hover:shadow-xl hover:shadow-emerald-500/10 text-left backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-base font-bold text-foreground group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors truncate">{job.title}</p>
                  <div className="text-[11px] text-muted-foreground mt-2 font-medium flex items-center gap-2">
                    <span className="font-semibold text-foreground">{job.startup?.name || "Unknown Startup"}</span>
                    <span className="text-muted-foreground/40">•</span>
                    <span className="text-muted-foreground">{formatRelativeTime(job.created_at || "")}</span>
                  </div>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-muted/60 text-muted-foreground group-hover:border-emerald-500/40 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300 group-hover:scale-110 shrink-0 shadow-lg">
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          )) : (
            <div className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-xs font-medium text-muted-foreground text-center backdrop-blur-md">
              No open roles yet. Posting a focused role here will also lift your feed visibility.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
