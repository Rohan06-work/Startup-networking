import type { Metadata } from "next";
import { getFounders } from "@/lib/queries/founder.queries";
import { FounderCard } from "@/components/founders/FounderCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Users, Search, Sparkles, Orbit, Flame, Activity, TrendingUp, MapPin, Trophy, Award, ArrowRight } from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { platformIntelligenceService, profileRepository } from "@/src/config/dependencies";

export const metadata: Metadata = { title: "Ecosystem Builders | StartupSync" };

interface Props {
  searchParams: Promise<{
    search?: string;
    location?: string;
    open?: string;
    startup?: string;
    tag?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function FoundersPage({ searchParams }: Props) {
  const params = await searchParams;
  const searchVal = params.search || "";
  const locationVal = params.location || "";
  const openVal = params.open === "true" || params.open === "1";
  const startupVal = params.startup === "true" || params.startup === "1";
  const tagVal = params.tag || "";
  const sortVal = params.sort || "relevant";
  const pageVal = Number(params.page) || 1;

  const { data: foundersData, count, hasMore } = await getFounders({
    search: searchVal || undefined,
    location: locationVal || undefined,
    open: openVal ? true : undefined,
    startup: startupVal ? true : undefined,
    tag: tagVal || undefined,
    sort: sortVal || undefined,
    page: pageVal,
    limit: 24,
  });

  const currentUser = await getCurrentUser();
  const currentUserProfile = currentUser ? await profileRepository.getFounderDetails(currentUser.id) : null;

  let rankedFounders = foundersData.map((founder: any) => {
    if (currentUserProfile && founder.id !== currentUserProfile.id) {
      const userSignal = {
        id: currentUserProfile.id,
        role: currentUserProfile.role as any,
        bio: currentUserProfile.bio,
        location: currentUserProfile.location,
        open_to_connect: currentUserProfile.open_to_connect,
        tags: currentUserProfile.tags?.map((t: any) => t.name) || [],
      };
      const founderSignal = {
        id: founder.id,
        role: founder.role as any,
        bio: founder.bio,
        location: founder.location,
        open_to_connect: founder.open_to_connect,
        tags: founder.tags?.map((t: any) => t.name) || [],
      };
      const matchResult = platformIntelligenceService.scoreFounderMatch(userSignal, founderSignal);
      return {
        ...founder,
        matchScore: matchResult.score,
        matchReasons: matchResult.reasons,
      };
    }
    return {
      ...founder,
      matchScore: 0.5,
      matchReasons: ["Baseline networking overlap"],
    };
  });

  // Sort by match score if user is logged in
  if (currentUserProfile) {
    rankedFounders = rankedFounders.sort((a: any, b: any) => (b.matchScore || 0) - (a.matchScore || 0));
  }

  const scoredFounders = rankedFounders.filter(
    (founder: any) => founder.id !== currentUserProfile?.id,
  );
  const averageRelevance = scoredFounders.length
    ? Math.round(
        (scoredFounders.reduce(
          (sum: number, founder: any) => sum + (founder.matchScore ?? 0),
          0,
        ) /
          scoredFounders.length) *
          100,
      )
    : 0;
  const openToConnectCount = foundersData.filter(
    (founder: any) => founder.open_to_connect,
  ).length;
  const tagCounts = new Map<string, number>();
  for (const founder of foundersData) {
    for (const tag of founder.tags ?? []) {
      const name = typeof tag === "string" ? tag : tag.name;
      if (name) {
        tagCounts.set(name, (tagCounts.get(name) ?? 0) + 1);
      }
    }
  }
  const topTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      {/* Premium Command Center Header */}
      <div className="mb-8 rounded-2xl border border-indigo-500/10 bg-gradient-to-br from-indigo-500/[0.03] via-transparent to-purple-500/[0.03] p-6 backdrop-blur-xl sm:p-8 relative overflow-hidden shadow-lg dark:border-border/80 dark:from-indigo-950/[0.05] dark:to-purple-950/[0.05]">
        {/* Decorative background glows */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 blur-[90px] rounded-full pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-60 h-60 bg-purple-500/5 blur-[70px] rounded-full pointer-events-none" />
        
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 dark:border-indigo-900/30 dark:bg-indigo-950/40 px-3 py-1 text-[10px] uppercase tracking-widest font-black text-indigo-650 dark:text-indigo-400">
              <Orbit className="h-3.5 w-3.5 signal-pulse text-indigo-500" />
              Synergy Engine Online
            </span>
            <h1 className="font-display font-black text-slate-800 dark:text-zinc-50 text-3xl tracking-tight sm:text-4xl">
              Ecosystem Builders
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-semibold max-w-xl leading-relaxed">
              Connect with high-conviction founders, engineers, and investors. Synergy rankings are dynamically calculated based on skill sets, locations, and collaborative goals.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/dashboard/leaderboards">
              <button type="button" className="h-11 px-4 rounded-xl border border-amber-500/20 bg-amber-50/50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 text-xs font-bold flex items-center gap-1.5 hover:border-amber-400 transition-all">
                <Trophy className="h-4 w-4 text-amber-500" />
                <span>Leaderboard</span>
              </button>
            </Link>
            <Link href="/dashboard/founder-score">
              <button type="button" className="h-11 px-4 rounded-xl border border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 text-xs font-bold flex items-center gap-1.5 hover:border-blue-400 transition-all">
                <Award className="h-4 w-4 text-blue-500" />
                <span>Founder Score</span>
              </button>
            </Link>
            <div className="rounded-xl border border-indigo-500/10 dark:border-indigo-500/20 bg-indigo-500/[0.02] dark:bg-background/80 p-4 text-center min-w-[130px] shadow-sm">
              <p className="text-[9px] font-black uppercase tracking-widest text-indigo-600/70 dark:text-indigo-450 mb-1 font-display">Active Directory</p>
              <p className="text-2xl font-black text-slate-800 dark:text-zinc-100">{count} Builders</p>
            </div>
          </div>
        </div>
      </div>

      {/* Premium Ecosystem Synergy Stats Center */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Stat 1: Match Velocity */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/50 bg-white/40 p-5 backdrop-blur-xl transition-all duration-300 hover:border-indigo-500/30 hover:shadow-lg dark:border-border/80 dark:bg-card/40 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-2xl rounded-full pointer-events-none transition-all duration-500 group-hover:scale-125" />
          <div className="flex items-center gap-3.5 mb-3">
            <div className="rounded-xl bg-indigo-500/10 p-2.5 text-indigo-600 dark:text-indigo-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/60 font-display">Match relevance</p>
              <h4 className="font-display font-black text-slate-800 dark:text-zinc-100 text-lg leading-tight mt-0.5">
                {currentUserProfile ? `${averageRelevance}% average` : "Add your profile"}
              </h4>
            </div>
          </div>
          <div className="w-full bg-slate-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden mb-2">
            <div
              className="h-full rounded-full bg-indigo-600 transition-[width]"
              style={{ width: `${averageRelevance}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground font-semibold">
            Directional relevance from profile, skills, location, activity, and network context—not a claim of accuracy.
          </p>
        </div>

        {/* Stat 2: Active Competencies */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/50 bg-white/40 p-5 backdrop-blur-xl transition-all duration-300 hover:border-emerald-500/30 hover:shadow-lg dark:border-border/80 dark:bg-card/40 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-2xl rounded-full pointer-events-none transition-all duration-500 group-hover:scale-125" />
          <div className="flex items-center gap-3.5 mb-3">
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-600 dark:text-emerald-400">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/60 font-display">Trending Competencies</p>
              <h4 className="font-display font-black text-slate-800 dark:text-zinc-100 text-lg leading-tight mt-0.5">
                {topTags[0]?.[0] ?? "Profile skills"}
              </h4>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-1.5">
            {topTags.length > 0 ? topTags.map(([name, tagCount]) => (
              <span key={name} className="text-[9px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400">
                {name} · {tagCount}
              </span>
            )) : (
              <span className="text-[9px] font-bold text-muted-foreground">No skill tags in this result set yet</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground font-semibold">Most common skills in the current filtered directory.</p>
        </div>

        {/* Stat 3: Live Pulse */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/50 bg-white/40 p-5 backdrop-blur-xl transition-all duration-300 hover:border-pink-500/30 hover:shadow-lg dark:border-border/80 dark:bg-card/40 group">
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
              <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/60 font-display">Available builders</p>
              <h4 className="font-display font-black text-slate-800 dark:text-zinc-100 text-lg leading-tight mt-0.5">{openToConnectCount} open to connect</h4>
            </div>
          </div>
          <p className="text-xs text-muted-foreground font-semibold">
            Based on explicit member availability in the {foundersData.length} profiles loaded on this page.
          </p>
        </div>
      </div>

      {/* Modern Search Deck */}
      <div className="p-6 rounded-3xl bg-white/40 dark:bg-card/40 border border-white/20 dark:border-border/50 backdrop-blur-3xl shadow-xl mb-8 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none rounded-3xl" />
        <form action="/dashboard/founders" className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative group relative z-10">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground group-focus-within:text-indigo-500 transition-colors" />
              <input 
                name="search" 
                defaultValue={searchVal} 
                placeholder="Search name, bio..." 
                className="w-full h-12 rounded-2xl border border-white/40 dark:border-zinc-700/50 bg-white/50 dark:bg-zinc-800/50 pl-11 pr-4 py-3 text-sm font-semibold placeholder:text-slate-500 dark:placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500/50 focus:bg-white dark:focus:bg-card/80 dark:bg-zinc-900 focus:shadow-[0_0_20px_-10px_rgba(99,102,241,0.5)] transition-all duration-300 dark:text-white" 
              />
            </div>
            
            <div className="relative relative z-10">
              <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground group-focus-within:text-indigo-500 transition-colors" />
              <input 
                name="location" 
                defaultValue={locationVal} 
                placeholder="Location..." 
                className="w-full h-12 rounded-2xl border border-white/40 dark:border-zinc-700/50 bg-white/50 dark:bg-zinc-800/50 pl-11 pr-4 py-3 text-sm font-semibold placeholder:text-slate-500 dark:placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500/50 focus:bg-white dark:focus:bg-card/80 dark:bg-zinc-900 focus:shadow-[0_0_20px_-10px_rgba(99,102,241,0.5)] transition-all duration-300 dark:text-white" 
              />
            </div>

            <div className="relative relative z-10">
              <Sparkles className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground group-focus-within:text-indigo-500 transition-colors" />
              <input 
                name="tag" 
                defaultValue={tagVal} 
                placeholder="Skill or tag..." 
                className="w-full h-12 rounded-2xl border border-white/40 dark:border-zinc-700/50 bg-white/50 dark:bg-zinc-800/50 pl-11 pr-4 py-3 text-sm font-semibold placeholder:text-slate-500 dark:placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500/50 focus:bg-white dark:focus:bg-card/80 dark:bg-zinc-900 focus:shadow-[0_0_20px_-10px_rgba(99,102,241,0.5)] transition-all duration-300 dark:text-white" 
              />
            </div>

            <select
              name="sort"
              defaultValue={sortVal}
              aria-label="Sort founders"
              className="h-12 w-full rounded-2xl border border-white/40 dark:border-zinc-700/50 bg-white/50 dark:bg-zinc-800/50 px-3 text-sm font-semibold outline-none focus:border-indigo-500/50 focus:bg-white dark:focus:bg-card/80 dark:bg-zinc-900 focus:shadow-[0_0_20px_-10px_rgba(99,102,241,0.5)] transition-all dark:text-white relative z-10"
            >
              <option value="relevant">Most relevant</option>
              <option value="open">Open to connect first</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-white/20 dark:border-border/50 pt-4 relative z-10">
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-zinc-300 font-bold cursor-pointer group">
              <input
                type="checkbox"
                name="open"
                value="true"
                defaultChecked={openVal}
                className="h-4 w-4 rounded border-slate-300 dark:border-zinc-700 text-indigo-500 focus:ring-indigo-500/50 dark:bg-zinc-900 transition-all cursor-pointer group-hover:border-indigo-400"
              />
              Open to connect
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-zinc-300 font-bold cursor-pointer group">
              <input
                type="checkbox"
                name="startup"
                value="true"
                defaultChecked={startupVal}
                className="h-4 w-4 rounded border-slate-300 dark:border-zinc-700 text-indigo-500 focus:ring-indigo-500/50 dark:bg-zinc-900 transition-all cursor-pointer group-hover:border-indigo-400"
              />
              Has startup
            </label>

            <div className="ml-auto flex items-center gap-3">
              {(searchVal || locationVal || openVal || startupVal || tagVal) && (
                <Link
                  href="/dashboard/founders"
                  className="rounded-xl border border-slate-200/50 bg-white/50 hover:bg-white px-5 py-2.5 text-xs font-bold text-slate-600 dark:border-zinc-800 dark:bg-card/50 dark:hover:bg-zinc-800 dark:text-zinc-300 transition-all shadow-sm"
                >
                  Reset
                </Link>
              )}
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 text-xs font-black uppercase tracking-wider text-white shadow-[0_0_15px_-3px_rgba(99,102,241,0.4)] transition-all hover:shadow-[0_0_20px_-3px_rgba(99,102,241,0.6)]"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Grid Layout */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rankedFounders.length > 0 ? (
          rankedFounders.map((f: any) => (
            <FounderCard 
              key={f.id} 
              founder={f} 
              matchScore={f.matchScore} 
              matchReasons={f.matchReasons} 
            />
          ))
        ) : (
          <div className="col-span-full">
            <EmptyState icon={<Users className="h-6 w-6" />} title="No founders found" description="Try adjusting your filters or search terms." />
          </div>
        )}
      </div>

      {/* Pagination control */}
      {hasMore && (
        <div className="mt-12 flex justify-center">
          <Link 
            href={`/dashboard/founders?page=${pageVal + 1}${searchVal ? `&search=${searchVal}` : ""}${locationVal ? `&location=${locationVal}` : ""}${openVal ? `&open=true` : ""}${startupVal ? `&startup=true` : ""}${tagVal ? `&tag=${tagVal}` : ""}${sortVal ? `&sort=${sortVal}` : ""}`} 
            className="group relative overflow-hidden rounded-2xl border border-white/40 bg-white/50 px-8 py-4 text-xs font-black uppercase tracking-widest text-indigo-600 shadow-xl backdrop-blur-3xl transition-all hover:-translate-y-1 hover:shadow-2xl dark:border-border/50 dark:bg-card/50 dark:text-indigo-400 hover:border-indigo-500/30 dark:hover:border-indigo-400/30"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/10 to-indigo-500/0 translate-x-[-100%] transition-transform duration-700 group-hover:translate-x-[100%]" />
            <span className="relative z-10 flex items-center gap-2">
              Load more builders
              <Sparkles className="h-4 w-4 transition-transform group-hover:scale-125 group-hover:text-indigo-500" />
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
