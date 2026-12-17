import type { Metadata } from "next";
import Link from "next/link";
import { Search, Rocket, Users, ArrowRight, ChevronDown, TrendingUp, Zap, Star, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { startupRepository, profileRepository, platformIntelligenceService } from "@/src/config/dependencies";
import { startupHref } from "@/lib/routes/safe-redirect";
import { formatRelativeTime } from "@/lib/utils/helpers";


export const metadata: Metadata = {
  title: "Startups Directory",
  description: "Discover fast-growing startups, filter by stage and industry, and connect with teams building the future.",
  alternates: { canonical: "/startups" },
};

export default async function StartupsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : typeof params.query === "string" ? params.query : "";
  const industryParam = typeof params.industry === "string" ? params.industry : "";
  const stageParam = typeof params.stage === "string" ? params.stage : "";

  const currentUser = await getCurrentUser();
  const profile = currentUser ? await profileRepository.getFounderDetails(currentUser.id) : null;

  const { data: startups } = await startupRepository.getStartups({
    search: query || undefined,
    industry: industryParam || undefined,
    stage: stageParam || undefined,
    limit: 24,
  });

  const rankedStartups = startups.map((startup: any) => {
    if (profile) {
      const userSignal = {
        id: profile.id,
        role: profile.role as any,
        bio: profile.bio,
        location: profile.location,
        open_to_connect: profile.open_to_connect,
        tags: profile.tags?.map((t: any) => t.name) || [],
        preferredSalaryMin: (profile as any).preferred_salary_min || null,
        remotePreference: (profile as any).remote_preference || 'any',
      };

      const startupSignal = {
        id: startup.id,
        name: startup.name,
        tagline: startup.tagline,
        description: startup.description,
        industry: startup.industry,
        stage: startup.stage as any,
        location: null,
        tags: startup.tags?.map((t: any) => t.name) || [],
        open_jobs_count: startup.open_jobs_count,
        member_count: startup.member_count,
      };

      const matchResult = platformIntelligenceService.scoreStartupMatch(userSignal, startupSignal);
      return {
        ...startup,
        matchScore: matchResult.score,
        matchReasons: matchResult.reasons,
      };
    }
    return {
      ...startup,
      matchScore: 0,
      matchReasons: [],
    };
  });

  // Sort startups by match score if logged in
  if (profile) {
    rankedStartups.sort((a: any, b: any) => (b.matchScore || 0) - (a.matchScore || 0));
  }


  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-[#0A0A0A] selection:bg-blue-500/30">
      <Navbar />

      <main className="flex-1 pt-28 pb-20 relative overflow-hidden">
        {/* Dynamic Ambient Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden flex justify-center -z-10">
          <div className="absolute -top-[10%] w-[800px] h-[800px] bg-blue-500/10 dark:bg-blue-500/5 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
          <div className="absolute top-[30%] -left-[10%] w-[600px] h-[600px] bg-indigo-500/10 dark:bg-indigo-500/5 blur-[100px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-5 dark:opacity-[0.02]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 animate-rise-in">

          {/* ── Hero Header ─────────────────────────────────────────────── */}
          <div className="mb-14 flex flex-col gap-6 text-center md:flex-row md:items-end md:justify-between md:text-left">
            <div className="max-w-3xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-1.5 text-sm font-bold text-blue-700 shadow-sm dark:bg-blue-500/20 dark:text-blue-400">
                <Rocket className="h-4 w-4" />
                {startups.length}+ startups actively building
              </div>
              <h1 className="mb-5 font-display text-5xl font-black leading-[1.05] tracking-tight text-slate-900 dark:text-white md:text-7xl">
                Discover the <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">next big thing</span>
              </h1>
              <p className="mx-auto max-w-2xl text-xl font-semibold leading-relaxed text-slate-600 dark:text-zinc-400 md:mx-0">
                Browse startups building the future across every industry. Find your next mission, co-found, invest early, or join as a builder.
              </p>
            </div>
            <Link
              href={currentUser ? "/dashboard/startups/new" : "/login?next=/dashboard/startups/new"}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-blue-600 px-6 text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-blue-500/25 transition-all hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" /> Launch a startup
            </Link>
          </div>

          {/* ── Search & Filters (StartupSync Pill Styling) ─────────────────── */}
          <form action="/startups" className="flex flex-col lg:flex-row gap-3 mb-12">
            <div className="relative flex-1 group">
              <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-blue-500" />
              <Input
                name="q"
                defaultValue={query}
                className="h-14 rounded-full pl-12 text-base border-slate-200/80 bg-white dark:bg-card/80 dark:border-zinc-800 text-slate-900 dark:text-white placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-blue-500/40 shadow-sm font-semibold"
                placeholder="Search startups by name, keyword, or industry..."
              />
            </div>
            
            <div className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center">
              {/* Industry Filter Dropdown */}
              <div className="relative group min-w-[160px] flex-1 sm:flex-none">
                <select
                  name="industry"
                  defaultValue={industryParam}
                  aria-label="Filter by industry"
                  className="w-full h-14 rounded-full border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-5 py-0 leading-normal text-xs font-bold text-slate-800 dark:text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 appearance-none [-webkit-appearance:none] [-moz-appearance:none] bg-none cursor-pointer pr-10"
                >
                  <option value="" className="dark:bg-zinc-950">All Industries</option>
                  <option value="AI & SaaS" className="dark:bg-zinc-950">AI & SaaS</option>
                  <option value="Fintech" className="dark:bg-zinc-950">Fintech</option>
                  <option value="Healthtech" className="dark:bg-zinc-950">Healthtech</option>
                  <option value="Developer Tools" className="dark:bg-zinc-950">Developer Tools</option>
                  <option value="E-commerce" className="dark:bg-zinc-950">E-commerce</option>
                  <option value="Web3 & Crypto" className="dark:bg-zinc-950">Web3 & Crypto</option>
                  <option value="Edtech" className="dark:bg-zinc-950">Edtech</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              </div>

              {/* Stage Filter Dropdown */}
              <div className="relative group min-w-[140px] flex-1 sm:flex-none">
                <select
                  name="stage"
                  defaultValue={stageParam}
                  aria-label="Filter by stage"
                  className="w-full h-14 rounded-full border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-5 py-0 leading-normal text-xs font-bold text-slate-800 dark:text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 appearance-none [-webkit-appearance:none] [-moz-appearance:none] bg-none cursor-pointer pr-10"
                >
                  <option value="" className="dark:bg-zinc-950">All Stages</option>
                  <option value="idea" className="dark:bg-zinc-950">Idea</option>
                  <option value="pre-seed" className="dark:bg-zinc-950">Pre-seed</option>
                  <option value="seed" className="dark:bg-zinc-950">Seed</option>
                  <option value="series-a" className="dark:bg-zinc-950">Series A</option>
                  <option value="series-b" className="dark:bg-zinc-950">Series B</option>
                  <option value="growth" className="dark:bg-zinc-950">Growth</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              </div>

              {/* Clear filters trigger if any filter is set */}
              {(query || industryParam || stageParam) && (
                <Link
                  href="/startups"
                  className="flex h-14 items-center justify-center rounded-full border border-red-500/20 bg-red-500/5 px-5 text-xs font-bold text-red-500 hover:bg-red-500/10 transition-colors shadow-sm"
                  title="Clear all filters"
                >
                  Reset
                </Link>
              )}

              <button
                type="submit"
                className="flex h-14 items-center gap-2 whitespace-nowrap rounded-full bg-blue-600 hover:bg-blue-700 px-8 text-xs font-black uppercase tracking-wider text-white shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-95 flex-1 sm:flex-none justify-center"
              >
                Search
              </button>
            </div>
          </form>

          {/* ── Stats strip ─────────────────────────────────────────────── */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 mb-10 text-sm text-slate-600 dark:text-zinc-400 font-bold">
            <span className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500">
                <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 opacity-75" />
              </span>
              <strong className="text-slate-900 dark:text-white font-black">{rankedStartups.length}</strong> startups found
            </span>
            <span className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-blue-500" />Updated live</span>
            <span className="flex items-center gap-2"><Zap className="h-4 w-4 text-indigo-500" />Equity opportunities included</span>
          </div>

          {/* ── Grid ─────────────────────────────────────────────────────── */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rankedStartups.map((startup, idx) => (
              <Link key={startup.id} href={startupHref(startup.slug || startup.id)} className="block h-full group">
                <div className="relative h-full rounded-3xl border border-white/40 bg-white/30 p-7 backdrop-blur-2xl shadow-sm dark:border-border/50 dark:bg-card/30 transition-all duration-500 hover:-translate-y-2 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:bg-card/80 dark:bg-card/50 flex flex-col overflow-hidden">
                  {/* Hover glow */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-indigo-500/5 dark:from-blue-500/10 dark:via-transparent dark:to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  {/* Top row */}
                  <div className="relative z-10 flex items-start justify-between mb-6">
                    <div className="h-14 w-14 rounded-2xl border-2 border-white/60 bg-white shadow-sm dark:border-border/80 dark:bg-zinc-950 flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                      <Rocket className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    {startup.matchScore && startup.matchScore > 0 ? (
                      <span className="flex items-center gap-1 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 px-2.5 py-1 text-[10px] font-black text-blue-600 dark:text-blue-400 border border-blue-500/20">
                        <Zap className="h-3 w-3 fill-current" /> {Math.round(startup.matchScore * 100)}% Match
                      </span>
                    ) : profile ? (
                      // Profile is logged in but match score is extremely low / 0, show featured as fallback
                      idx < 3 ? (
                        <span className="flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-[10px] uppercase tracking-wider font-black text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          <Star className="h-3 w-3 fill-current" /> Featured
                        </span>
                      ) : null
                    ) : (
                      // Anonymous visitor, prompt to log in
                      <span className="flex items-center gap-1 rounded-lg bg-indigo-500/5 dark:bg-indigo-500/10 px-2.5 py-1 text-[9px] uppercase tracking-wider font-bold text-indigo-500 dark:text-indigo-400 border border-indigo-500/10 hover:bg-blue-500/15 transition-all">
                        Sign in for Match
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="relative z-10 flex-1">
                    <h3 className="font-display text-xl font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-600 dark:text-blue-400 transition-colors mb-1">
                      {startup.name}
                    </h3>
                    <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-3">
                      {startup.industry}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-zinc-400 font-semibold line-clamp-3 leading-relaxed">
                      {startup.tagline || startup.description}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="relative z-10 mt-6 pt-5 border-t border-slate-200/50 dark:border-border/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-xs font-bold text-slate-500 dark:text-zinc-400">
                        <span className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-blue-500" />
                          {startup.team_size ?? startup.member_count}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Zap className="h-3.5 w-3.5 text-indigo-500" />
                          {startup.open_jobs_count > 0 ? `${startup.open_jobs_count} open roles` : "No open roles"}
                        </span>
                        {startup.created_at && (
                          <span className="text-[11px] text-muted-foreground">
                            · {formatRelativeTime(startup.created_at)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg border border-slate-200/50 dark:border-border/50 bg-white/50 dark:bg-card/50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
                          {startup.stage}
                        </span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {rankedStartups.length === 0 && (
            <div className="py-24 text-center">
              <div className="h-20 w-20 rounded-2xl bg-blue-500/5 flex items-center justify-center mx-auto mb-5 border border-blue-500/10">
                <Rocket className="h-10 w-10 text-blue-600/50" />
              </div>
              <p className="text-slate-600 dark:text-zinc-400 text-lg font-bold">No startups found matching your search.</p>
              <Link href="/startups" className="inline-flex items-center gap-2 mt-4 text-blue-600 dark:text-blue-400 font-black tracking-wide hover:underline">
                Clear search <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

        </div>
      </main>
      <Footer />
    </div>
  );
}
