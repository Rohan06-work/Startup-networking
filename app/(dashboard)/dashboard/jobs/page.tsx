import type { Metadata } from "next";
import { getJobs, getUserBookmarks } from "@/lib/queries/job.queries";
import { createClient } from "@/lib/supabase/server";
import {
  Activity,
  Bot,
  Briefcase,
  CheckCircle2,
  Compass,
  DatabaseZap,
  DollarSign,
  Laptop,
  MailCheck,
  Orbit,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UsersRound,
  Workflow,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { platformIntelligenceService, profileRepository } from "@/src/config/dependencies";
import { JobsDashboardClient } from "@/components/jobs/JobsDashboardClient";

export const metadata: Metadata = { title: "Explore Roles | StartupSync" };

interface Props {
  searchParams: Promise<{
    search?: string;
    is_remote?: string;
    type?: string;
    location?: string;
    salary_min?: string;
    equity_min?: string;
    stage?: string;
    skills?: string;
    sort_by?: string;
    page?: string;
  }>;
}

function formatCompactCurrency(value: number | null) {
  if (!value) return "Open";
  return new Intl.NumberFormat("en-US", {
    currency: "USD",
    maximumFractionDigits: 0,
    notation: "compact",
    style: "currency",
  }).format(value);
}

function median(values: number[]) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? Math.round((sorted[middle - 1] + sorted[middle]) / 2) : sorted[middle];
}

export default async function JobsPage({ searchParams }: Props) {
  const params = await searchParams;
  const filters = {
    search: params.search || undefined,
    is_remote: params.is_remote === "true" ? true : params.is_remote === "false" ? false : undefined,
    type: params.type || undefined,
    location: params.location || undefined,
    salary_min: params.salary_min ? Number(params.salary_min) : undefined,
    equity_min: params.equity_min ? Number(params.equity_min) : undefined,
    stage: params.stage || undefined,
    skills: params.skills ? params.skills.split(",").filter(Boolean) : undefined,
    sort_by: (params.sort_by as any) || undefined,
    limit: 100,
  };

  const currentUser = await getCurrentUser();
  const currentUserProfile = currentUser ? await profileRepository.getFounderDetails(currentUser.id) : null;
  const bookmarks = currentUser ? await getUserBookmarks(currentUser.id) : [];

  const supabase = await createClient();
  const { data: tagsData } = await supabase.from("tags").select("id, name, slug").order("name");
  const allTags = tagsData || [];

  const { data: jobs } = await getJobs(filters);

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

  const roleCount = rankedJobs.length;
  const remoteShare = rankedJobs.length
    ? Math.round((rankedJobs.filter((job) => job.is_remote).length / rankedJobs.length) * 100)
    : 0;
  const medianSalary = median(
    rankedJobs
      .map((job) => job.salary_max || job.salary_min)
      .filter((value): value is number => typeof value === "number" && value > 0)
  );
  const applicationVolume = rankedJobs.reduce((sum, job) => sum + ((job as any).application_count || 0), 0);
  const priorityShortlist = rankedJobs.filter((job) => job.matchScore >= 0.72).length;
  const highSignalReplies = Math.max(1, Math.round(priorityShortlist * 0.7));
  const estimatedReviewMinutesSaved = applicationVolume > 0 ? Math.round(applicationVolume * 4.5) : Math.max(20, rankedJobs.length * 8);
  const topTags = Object.entries(
    rankedJobs.reduce<Record<string, number>>((acc, job) => {
      (job.tags || []).forEach((tag: any) => {
        if (tag?.name) acc[tag.name] = (acc[tag.name] || 0) + 1;
      });
      return acc;
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      {/* Premium Command Center Header */}
      <div className="mb-10 rounded-3xl border border-white/50 bg-white/40 p-6 sm:p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-zinc-800/50 dark:bg-zinc-900/40 relative overflow-hidden group">
        {/* Inner Glow */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-indigo-500/5 to-transparent dark:from-indigo-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
        
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 dark:bg-indigo-500/20 px-3 py-1 text-[10px] uppercase tracking-widest font-black text-indigo-700 dark:text-indigo-400">
              <Orbit className="h-3.5 w-3.5 signal-pulse text-indigo-500" />
              Synergy Engine Online
            </span>
            <h1 className="font-display font-black text-slate-900 dark:text-white text-3xl tracking-tight sm:text-4xl">
              Career Synergy Deck
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-semibold max-w-xl leading-relaxed">
              Explore high-conviction job openings, founding technical partner positions, and core staff opportunities. Synergy scores are computed dynamically based on skill profiles and career aspirations.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link 
              href="/dashboard/jobs/new" 
              className="flex h-12 items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-6 font-black text-white transition-all shadow-lg shadow-indigo-500/20 hover:-translate-y-1 hover:shadow-indigo-500/30"
            >
              <Plus className="h-4 w-4" /> Post New Role
            </Link>
          </div>
        </div>
      </div>

      {/* Premium Ecosystem Career Telemetry Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {/* Stat 1: Remote Dominance Index */}
        <div className="relative overflow-hidden rounded-3xl border border-white/40 bg-white/30 p-6 backdrop-blur-2xl transition-all duration-500 hover:-translate-y-1 hover:bg-white/40 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-zinc-800/50 dark:bg-zinc-900/30 dark:hover:bg-zinc-900/50 group">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 blur-[40px] rounded-full pointer-events-none transition-all duration-700 group-hover:bg-indigo-500/20 group-hover:scale-125" />
          <div className="relative z-10 flex items-center gap-4 mb-4">
            <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <Laptop className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-zinc-400">Remote Dominance</p>
              <h4 className="font-display font-black text-slate-900 dark:text-white text-xl leading-tight mt-0.5">{remoteShare}% Distributed</h4>
            </div>
          </div>
          <div className="relative z-10 w-full bg-slate-200/50 dark:bg-zinc-800/50 h-2 rounded-full overflow-hidden mb-3 backdrop-blur-sm">
            <div className="bg-indigo-500 h-full rounded-full transition-all duration-1000" style={{ width: `${remoteShare}%` }} />
          </div>
          <p className="relative z-10 text-xs font-semibold text-slate-500 dark:text-zinc-400">Percentage of open roles with flexible/fully remote options</p>
        </div>

        {/* Stat 2: Active Budget Synergy */}
        <div className="relative overflow-hidden rounded-3xl border border-white/40 bg-white/30 p-6 backdrop-blur-2xl transition-all duration-500 hover:-translate-y-1 hover:bg-white/40 hover:shadow-xl hover:shadow-emerald-500/10 dark:border-zinc-800/50 dark:bg-zinc-900/30 dark:hover:bg-zinc-900/50 group">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/10 blur-[40px] rounded-full pointer-events-none transition-all duration-700 group-hover:bg-emerald-500/20 group-hover:scale-125" />
          <div className="relative z-10 flex items-center gap-4 mb-4">
            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-zinc-400">Active Budget</p>
              <h4 className="font-display font-black text-slate-900 dark:text-white text-xl leading-tight mt-0.5">{formatCompactCurrency(medianSalary)} Med.</h4>
            </div>
          </div>
          <div className="relative z-10 flex flex-wrap gap-2 mb-2">
            <span className="text-[10px] font-black px-2.5 py-1 rounded-lg border border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Top Tier</span>
            <span className="text-[10px] font-black px-2.5 py-1 rounded-lg border border-indigo-500/20 bg-indigo-500/5 text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">High Equity</span>
          </div>
          <p className="relative z-10 mt-1 text-xs font-semibold text-slate-500 dark:text-zinc-400">Median compensation across ecosystem roles</p>
        </div>

        {/* Stat 3: Live Matching Pulse */}
        <div className="relative overflow-hidden rounded-3xl border border-white/40 bg-white/30 p-6 backdrop-blur-2xl transition-all duration-500 hover:-translate-y-1 hover:bg-white/40 hover:shadow-xl hover:shadow-pink-500/10 dark:border-zinc-800/50 dark:bg-zinc-900/30 dark:hover:bg-zinc-900/50 group">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-pink-500/10 blur-[40px] rounded-full pointer-events-none transition-all duration-700 group-hover:bg-pink-500/20 group-hover:scale-125" />
          <div className="relative z-10 flex items-center gap-4 mb-4">
            <div className="rounded-xl bg-pink-500/10 p-3 text-pink-600 dark:text-pink-400 border border-pink-500/20 relative">
              <Activity className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500"></span>
              </span>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-zinc-400">Talent Flow</p>
              <h4 className="font-display font-black text-slate-900 dark:text-white text-xl leading-tight mt-0.5">{roleCount} Openings</h4>
            </div>
          </div>
          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="flex -space-x-2">
              {topTags.slice(0, 3).map(([tag], i) => (
                <span key={tag} className="h-6 w-6 rounded-full bg-indigo-500 border-2 border-white dark:border-zinc-900 flex items-center justify-center text-[8px] text-white font-black" style={{ zIndex: 10 - i }}>
                  {tag.substring(0, 2).toUpperCase()}
                </span>
              ))}
            </div>
            <span className="text-[10px] font-bold text-slate-500 dark:text-zinc-400">High matching rate for stack</span>
          </div>
          <p className="relative z-10 mt-1 text-xs font-semibold text-slate-500 dark:text-zinc-400">New synergy matches mapped to current builder capabilities</p>
        </div>
      </div>

      {/* Cutshort++ Hiring Intelligence Cockpit */}
      <section className="mb-10 grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
        <div className="relative overflow-hidden rounded-3xl border border-white/40 bg-white/30 p-6 sm:p-8 backdrop-blur-2xl shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900/30 transition-all hover:bg-white/40 dark:hover:bg-zinc-900/50">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-gradient-to-bl from-blue-500/10 to-indigo-500/10 blur-[80px] pointer-events-none" />
          <div className="relative z-10 flex flex-col gap-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">
                  <Bot className="h-3.5 w-3.5" />
                  AI hiring cockpit
                </span>
                <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                  Priority talent pipeline
                </h2>
                <p className="mt-2 max-w-2xl text-sm font-semibold leading-relaxed text-slate-500 dark:text-zinc-400">
                  The best of Cutshort, tuned for StartupSync: shortlist first, explain every fit, protect candidate attention, and keep founders out of manual screening loops.
                </p>
              </div>
              <Link
                href="/dashboard/jobs/new"
                className="inline-flex w-fit items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-3 text-[11px] font-black uppercase tracking-wider text-emerald-600 transition-all hover:bg-emerald-500/20 dark:text-emerald-400 shrink-0"
              >
                <Zap className="h-4 w-4" />
                Create shortlist brief
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mt-2">
              {[
                { label: "Priority shortlist", value: priorityShortlist, detail: `${highSignalReplies} likely interview-ready`, icon: UsersRound, tone: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500/10" },
                { label: "Review saved", value: `${estimatedReviewMinutesSaved}m`, detail: "AI reviewer simulation", icon: SlidersHorizontal, tone: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500/10" },
                { label: "Remote fit", value: `${remoteShare}%`, detail: `${roleCount} active roles indexed`, icon: Laptop, tone: "text-violet-600 dark:text-violet-400", bg: "bg-violet-500/10" },
                { label: "Median comp", value: formatCompactCurrency(medianSalary), detail: "Transparent role quality", icon: DollarSign, tone: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10" },
              ].map((metric) => (
                <div key={metric.label} className="rounded-2xl border border-slate-200/50 bg-white/50 p-5 dark:border-zinc-800/50 dark:bg-zinc-900/50 backdrop-blur-md transition-transform hover:scale-105">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-zinc-400">{metric.label}</p>
                    <div className={`p-1.5 rounded-lg ${metric.bg}`}>
                      <metric.icon className={`h-3.5 w-3.5 ${metric.tone}`} />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{metric.value}</p>
                  <p className="mt-1 text-[10px] font-bold text-slate-500 dark:text-zinc-500">{metric.detail}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-3 mt-2">
              {[
                {
                  title: "Explainable AI search",
                  description: "Ranks roles by skills, trajectory, location, salary intent, and startup context instead of keyword overlap.",
                  icon: Sparkles,
                },
                {
                  title: "Trust-aware outreach",
                  description: "Prioritizes complete roles, clear compensation, real company context, and high-fit users before nudges.",
                  icon: ShieldCheck,
                },
                {
                  title: "Pipeline automation",
                  description: "Prepared for ATS-style handoff: shortlist, review, contact, interview, and close without duplicate work.",
                  icon: Workflow,
                },
              ].map((feature) => (
                <div key={feature.title} className="rounded-2xl border border-slate-200/50 bg-white/50 p-5 dark:border-zinc-800/50 dark:bg-zinc-900/50 backdrop-blur-md">
                  <div className="rounded-xl bg-blue-500/10 p-2.5 w-fit mb-3">
                    <feature.icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="font-display text-sm font-black text-slate-900 dark:text-white">{feature.title}</h3>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-slate-500 dark:text-zinc-400">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-white/40 bg-white/30 p-6 sm:p-8 backdrop-blur-2xl shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900/30">
            <div className="flex items-center gap-3">
              <div className="h-6 w-1 rounded-full bg-indigo-500" />
              <h2 className="font-display text-lg font-black text-slate-900 dark:text-white">Talent Signals</h2>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {topTags.length > 0 ? (
                topTags.map(([tag, total]) => (
                  <Link
                    key={tag}
                    href={`/dashboard/jobs?search=${encodeURIComponent(tag)}`}
                    className="rounded-lg border border-indigo-500/20 bg-indigo-500/5 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-indigo-600 transition-all hover:bg-indigo-500/10 dark:text-indigo-400"
                  >
                    {tag} · {total}
                  </Link>
                ))
              ) : (
                <p className="text-xs font-semibold text-slate-500">Tag density appears here once roles include skills.</p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-white/40 bg-white/30 p-6 sm:p-8 backdrop-blur-2xl shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900/30">
            <div className="flex items-center gap-3">
              <div className="h-6 w-1 rounded-full bg-emerald-500" />
              <h2 className="font-display text-lg font-black text-slate-900 dark:text-white">Recruiter Workflow</h2>
            </div>
            <div className="mt-5 space-y-4">
              {[
                "Post role with founder-grade context",
                "AI ranks fit and explains tradeoffs",
                "Trust score protects candidate attention",
                "Only high-signal profiles move to outreach",
              ].map((step) => (
                <div key={step} className="flex items-start gap-3 text-xs font-bold leading-relaxed text-slate-500 dark:text-zinc-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>

      <div className="mt-8 pt-6 border-t border-slate-200/50 dark:border-zinc-800/60">
        <JobsDashboardClient
          initialJobs={rankedJobs}
          allTags={allTags}
          isAuthenticated={true}
          currentUserProfile={currentUserProfile}
          initialBookmarkedIds={bookmarks}
        />
      </div>
    </div>
  );
}
