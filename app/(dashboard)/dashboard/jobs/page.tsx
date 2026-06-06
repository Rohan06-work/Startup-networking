import type { Metadata } from "next";
import { getJobs } from "@/lib/queries/job.queries";
import { JobCard } from "@/components/jobs/JobCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Briefcase, Search, Filter, Plus, Sparkles, Orbit, Compass, Laptop, DollarSign, Activity } from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { platformIntelligenceService, profileRepository } from "@/src/config/dependencies";

export const metadata: Metadata = { title: "Explore Roles | StartupSync" };

interface Props { searchParams: Promise<{ search?: string; is_remote?: string; page?: string }> }

export default async function JobsPage({ searchParams }: Props) {
  const params = await searchParams;
  const { data: jobs, count, hasMore } = await getJobs({
    search: params.search,
    is_remote: params.is_remote === "true" ? true : undefined,
    page: Number(params.page) || 1,
  });

  const currentUser = await getCurrentUser();
  const currentUserProfile = currentUser ? await profileRepository.getFounderDetails(currentUser.id) : null;

  let rankedJobs = jobs.map((job) => {
    if (currentUserProfile) {
      const userSignal = {
        id: currentUserProfile.id,
        role: currentUserProfile.role as any,
        bio: currentUserProfile.bio,
        location: currentUserProfile.location,
        open_to_connect: currentUserProfile.open_to_connect,
        tags: currentUserProfile.tags?.map((t: any) => t.name) || [],
        preferredSalaryMin: (currentUserProfile as any).preferred_salary_min || null,
        remotePreference: (currentUserProfile as any).remote_preference || 'any',
      };
      
      const jobSignal = {
        id: job.id,
        title: job.title,
        description: job.description || "",
        type: job.type as any,
        location: job.location,
        is_remote: job.is_remote ?? false,
        salary_min: job.salary_min,
        salary_max: job.salary_max,
        tags: job.tags?.map((t: any) => t.name) || [],
      };

      const matchResult = platformIntelligenceService.scoreJobMatch(userSignal, jobSignal);
      return {
        ...job,
        matchScore: matchResult.score,
        matchReasons: matchResult.reasons,
      };
    }
    return {
      ...job,
      matchScore: 0.5,
      matchReasons: ["Baseline job matching active"],
    };
  });

  // Sort by match score if user is logged in
  if (currentUserProfile) {
    rankedJobs = rankedJobs.sort((a, b) => b.matchScore - a.matchScore);
  }

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      {/* Premium Command Center Header */}
      <div className="mb-8 rounded-2xl border border-indigo-500/10 bg-gradient-to-br from-indigo-500/[0.03] via-transparent to-purple-500/[0.03] p-6 backdrop-blur-xl sm:p-8 relative overflow-hidden shadow-lg dark:border-zinc-800/80 dark:from-indigo-950/[0.05] dark:to-purple-950/[0.05]">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 blur-[90px] rounded-full pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-60 h-60 bg-purple-500/5 blur-[70px] rounded-full pointer-events-none" />
        
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 dark:border-indigo-900/30 dark:bg-indigo-950/40 px-3 py-1 text-[10px] uppercase tracking-widest font-black text-indigo-650 dark:text-indigo-400">
              <Orbit className="h-3.5 w-3.5 signal-pulse text-indigo-500" />
              Synergy Engine Online
            </span>
            <h1 className="font-display font-black text-slate-800 dark:text-zinc-50 text-3xl tracking-tight sm:text-4xl">
              Career Synergy Deck
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-semibold max-w-xl leading-relaxed">
              Explore high-conviction job openings, founding technical partner positions, and core staff opportunities. Synergy scores are computed dynamically based on skill profiles and career aspirations.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link 
              href="/dashboard/jobs/new" 
              className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-6 py-3.5 text-xs font-black uppercase tracking-wider text-white transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20"
            >
              <Plus className="h-4 w-4" /> Post New Open Role
            </Link>
          </div>
        </div>
      </div>

      {/* Premium Ecosystem Career Telemetry Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Stat 1: Remote Dominance Index */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/50 bg-white/40 p-5 backdrop-blur-xl transition-all duration-300 hover:border-indigo-500/30 hover:shadow-lg dark:border-zinc-800/80 dark:bg-zinc-900/40 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-2xl rounded-full pointer-events-none transition-all duration-500 group-hover:scale-125" />
          <div className="flex items-center gap-3.5 mb-3">
            <div className="rounded-xl bg-indigo-500/10 p-2.5 text-indigo-600 dark:text-indigo-400">
              <Laptop className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/60 font-display">Remote Dominance</p>
              <h4 className="font-display font-black text-slate-800 dark:text-zinc-100 text-lg leading-tight mt-0.5">82% Distributed</h4>
            </div>
          </div>
          <div className="w-full bg-slate-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden mb-2">
            <div className="bg-indigo-600 h-full rounded-full w-[82%] animate-pulse" />
          </div>
          <p className="text-xs text-muted-foreground font-semibold">Percentage of open roles with flexible/fully remote options</p>
        </div>

        {/* Stat 2: Active Budget Synergy */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/50 bg-white/40 p-5 backdrop-blur-xl transition-all duration-300 hover:border-emerald-500/30 hover:shadow-lg dark:border-zinc-800/80 dark:bg-zinc-900/40 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-2xl rounded-full pointer-events-none transition-all duration-500 group-hover:scale-125" />
          <div className="flex items-center gap-3.5 mb-3">
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-600 dark:text-emerald-400">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/60 font-display">Active Budget Synergy</p>
              <h4 className="font-display font-black text-slate-800 dark:text-zinc-100 text-lg leading-tight mt-0.5">$180k Med. Salary</h4>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-1.5">
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400">Top 10% Tier</span>
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-indigo-600 dark:text-indigo-400">High Equity</span>
          </div>
          <p className="text-xs text-muted-foreground font-semibold">Median compensation package across high-conviction roles</p>
        </div>

        {/* Stat 3: Live Matching Pulse */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/50 bg-white/40 p-5 backdrop-blur-xl transition-all duration-300 hover:border-pink-500/30 hover:shadow-lg dark:border-zinc-800/80 dark:bg-zinc-900/40 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/5 blur-2xl rounded-full pointer-events-none transition-all duration-500 group-hover:scale-125" />
          <div className="flex items-center gap-3.5 mb-3">
            <div className="rounded-xl bg-pink-500/10 p-2.5 text-pink-600 dark:text-pink-400 relative">
              <Activity className="h-5 w-5" />
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-pink-500"></span>
              </span>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/60 font-display">Ecosystem Talent Flow</p>
              <h4 className="font-display font-black text-slate-800 dark:text-zinc-100 text-lg leading-tight mt-0.5">14 Openings Today</h4>
            </div>
          </div>
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex -space-x-1.5">
              <span className="h-5 w-5 rounded-full bg-indigo-500 border border-white dark:border-zinc-900 flex items-center justify-center text-[8px] text-white font-black">JS</span>
              <span className="h-5 w-5 rounded-full bg-emerald-500 border border-white dark:border-zinc-900 flex items-center justify-center text-[8px] text-white font-black">TS</span>
              <span className="h-5 w-5 rounded-full bg-purple-500 border border-white dark:border-zinc-900 flex items-center justify-center text-[8px] text-white font-black">PY</span>
            </div>
            <span className="text-[10px] font-bold text-slate-500 dark:text-zinc-400">High matching rate for your stack</span>
          </div>
          <p className="text-xs text-muted-foreground font-semibold">New synergy matches mapped to current builder capabilities</p>
        </div>
      </div>

      {/* Modern Search & Filter Deck */}
      <div className="p-4 rounded-2xl bg-white/40 dark:bg-zinc-900/40 border border-slate-200/50 dark:border-zinc-800/50 backdrop-blur-xl shadow-md mb-8 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <form className="relative w-full max-w-md group">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground group-focus-within:text-indigo-500 transition-colors duration-200" />
          <input 
            name="search" 
            defaultValue={params.search} 
            placeholder="Search roles by title, skill tag, or keyword..." 
            className="w-full rounded-xl border border-slate-200/80 bg-white/50 pl-11 pr-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/40 transition-all font-semibold dark:border-zinc-800/80 dark:bg-zinc-950/50" 
          />
        </form>
        
        <div className="flex gap-3 w-full sm:w-auto">
          <Link 
            href={`/dashboard/jobs?is_remote=${params.is_remote === "true" ? "" : "true"}${params.search ? `&search=${params.search}` : ""}`} 
            className={`flex items-center justify-center gap-2 rounded-xl border px-6 py-3 text-xs font-black uppercase tracking-wider transition-all w-full sm:w-auto ${
              params.is_remote === "true" 
                ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.1)]" 
                : "border-slate-200/80 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900 bg-white/40 dark:bg-zinc-900/40"
            }`}
          >
            <Filter className="h-4 w-4" /> Remote Only
          </Link>
        </div>
      </div>

      {/* Jobs list view */}
      <div className="space-y-4 max-w-4xl">
        {rankedJobs.length > 0 ? (
          rankedJobs.map((job) => (
            <JobCard 
              key={job.id} 
              job={job} 
              matchScore={job.matchScore} 
              matchReasons={job.matchReasons} 
            />
          ))
        ) : (
          <div className="col-span-full">
            <EmptyState icon={<Briefcase className="h-6 w-6" />} title="No open roles found" description="Try a different search term or check back later." />
          </div>
        )}
      </div>

      {/* Pagination control */}
      {hasMore && (
        <div className="mt-12 flex justify-center">
          <Link 
            href={`/dashboard/jobs?page=${(Number(params.page) || 1) + 1}${params.search ? `&search=${params.search}` : ""}${params.is_remote ? `&is_remote=${params.is_remote}` : ""}`} 
            className="rounded-xl border border-indigo-500/10 px-8 py-3.5 text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/5 hover:border-indigo-500/30 transition-all shadow-md bg-white/40 dark:bg-zinc-900/40"
          >
            Load more open roles
          </Link>
        </div>
      )}
    </div>
  );
}
