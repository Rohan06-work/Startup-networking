import type { Metadata } from "next";
import { Search, SlidersHorizontal, Orbit, Sparkles, User, Building2, Briefcase, FileText, CheckCircle2, MapPin, DollarSign, Percent, RefreshCw } from "lucide-react";
import { globalSearch } from "@/lib/actions/search.actions";
import type { SearchEntityType } from "@/lib/search/contracts";
import { SearchResultCard } from "@/components/search/SearchResultCard";
import { isFeatureEnabled } from "@/lib/launch/feature-flags";
import Link from "next/link";
import { cn } from "@/lib/utils/helpers";

export const metadata: Metadata = {
  title: "Discover | StartupSync",
  description: "Search trusted founders, startups, roles, and community posts.",
};

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const searchEnabled = await isFeatureEnabled("advanced_search");
  if (!searchEnabled) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center animate-rise-in">
        <div className="h-16 w-16 bg-rose-500/10 border border-rose-500/25 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <SlidersHorizontal className="h-8 w-8" />
        </div>
        <h1 className="font-display text-3xl font-black text-foreground">Discover is temporarily offline</h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
          We are currently tuning search indexing and relevance scores. Try again shortly.
        </p>
      </div>
    );
  }

  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const requestedTypes =
    typeof params.types === "string"
      ? params.types.split(",")
      : ["profile", "startup", "job", "post"];
  const types = requestedTypes.filter((type): type is SearchEntityType =>
    ["profile", "startup", "job", "post"].includes(type),
  );
  const cursor = typeof params.cursor === "string" ? params.cursor : undefined;
  const remote =
    params.remote === "true" ? true : params.remote === "false" ? false : undefined;
  const compensationMin =
    typeof params.compensation === "string" && params.compensation
      ? Number(params.compensation)
      : undefined;

  const result =
    query.length >= 2
      ? await globalSearch({
          query,
          types: types.length ? types : ["profile", "startup", "job", "post"],
          filters: {
            location: typeof params.location === "string" ? params.location : undefined,
            industry: typeof params.industry === "string" ? params.industry : undefined,
            stage: typeof params.stage === "string" ? (params.stage as any) : undefined,
            remote,
            compensationMin:
              Number.isFinite(compensationMin) ? compensationMin : undefined,
            skills:
              typeof params.skills === "string"
                ? params.skills.split(",").map((value) => value.trim()).filter(Boolean)
                : undefined,
          },
          cursor,
          limit: 20,
        })
      : { data: null, error: null };

  const activeTypeStr = types.join(",");
  const isAll = types.length === 4;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8 animate-rise-in text-left relative min-h-[85vh]">
      {/* Ambient background decoration */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex justify-center -z-10">
        <div className="absolute -top-[10%] right-[10%] w-[500px] h-[500px] bg-blue-500/10 dark:bg-blue-600/5 blur-[120px] rounded-full" />
        <div className="absolute top-[40%] -left-[10%] w-[450px] h-[450px] bg-violet-500/10 dark:bg-violet-600/5 blur-[100px] rounded-full" />
      </div>

      {/* Premium Header Command Center */}
      <header className="premium-glass-card group rounded-[2rem] p-6 sm:p-8 relative overflow-hidden mb-8 border border-border/60">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/[0.04] dark:bg-blue-500/[0.08] blur-[80px] rounded-full pointer-events-none" />
        <div className="relative z-10">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3.5 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-400">
            <Orbit className="h-3.5 w-3.5 signal-pulse text-blue-500" />
            Ecosystem Search
          </span>
          <h1 className="font-display text-gradient text-4xl font-black tracking-tight sm:text-5xl">
            Discover
          </h1>
          <p className="text-muted-foreground mt-2 text-base font-semibold">
            Query across verified builders, startup profiles, open job opportunities, and launch feed logs.
          </p>
        </div>
      </header>

      {/* Main unified search form enclosing all queries & filters */}
      <form action="/dashboard/search" method="GET" className="grid gap-6 lg:grid-cols-12 items-start">
        
        {/* Main search results & primary filters: 8-columns */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Main search input bar */}
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
            <input
              name="q"
              defaultValue={query}
              minLength={2}
              required
              placeholder="Search by name, role, tags, content..."
              className="field-surface w-full h-16 pl-14 pr-24 text-base font-semibold bg-white/40 dark:bg-background/80"
            />
            <button
              type="submit"
              className="absolute right-3.5 top-3 h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-black text-white transition-all active:scale-95 shadow-md shadow-blue-500/10 cursor-pointer"
            >
              Search
            </button>
          </div>

          {/* Interactive Entity Selector Pills (Submits form with type filter) */}
          <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-border/40">
            <input type="hidden" name="types" value={activeTypeStr} />
            
            <button
              type="submit"
              name="types"
              value="profile,startup,job,post"
              className={cn(
                "rounded-full border px-4.5 py-2 text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer",
                isAll 
                  ? "bg-slate-900 border-slate-900 text-white dark:bg-zinc-100 dark:border-zinc-100 dark:text-slate-900 font-extrabold"
                  : "bg-white/50 border-border/80 text-muted-foreground hover:text-foreground dark:bg-card/40"
              )}
            >
              <Orbit className="h-3.5 w-3.5" /> All Assets
            </button>

            {[
              { type: "profile", label: "Founders", icon: User },
              { type: "startup", label: "Startups", icon: Building2 },
              { type: "job", label: "Opportunities", icon: Briefcase },
              { type: "post", label: "Updates", icon: FileText }
            ].map((pill) => {
              const active = types.length === 1 && types.includes(pill.type as SearchEntityType);
              const PillIcon = pill.icon;
              return (
                <button
                  key={pill.type}
                  type="submit"
                  name="types"
                  value={pill.type}
                  className={cn(
                    "rounded-full border px-4.5 py-2 text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer",
                    active 
                      ? "bg-blue-600 border-blue-600 text-white font-extrabold"
                      : "bg-white/50 border-border/80 text-muted-foreground hover:text-foreground dark:bg-card/40"
                  )}
                >
                  <PillIcon className="h-3.5 w-3.5" /> {pill.label}
                </button>
              );
            })}
          </div>

          {/* Active Filter Badges visual summary */}
          {(query || params.location || params.industry || params.stage || params.remote || params.compensation || params.skills) && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground font-bold">
              <span>Active Signals:</span>
              {query && <span className="bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded">Query: &quot;{query}&quot;</span>}
              {params.location && <span className="bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded">Loc: {String(params.location)}</span>}
              {params.industry && <span className="bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded">Industry: {String(params.industry)}</span>}
              {params.stage && <span className="bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded uppercase">Stage: {String(params.stage)}</span>}
              {params.remote && <span className="bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded">Remote only</span>}
              {params.compensation && <span className="bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded">Comp: ${String(params.compensation)}</span>}
              {params.skills && <span className="bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded">Skills: {String(params.skills)}</span>}
            </div>
          )}

          {/* Search Result Cards Grid */}
          <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2" aria-live="polite">
            {result.data?.items.map((item) => (
              <SearchResultCard key={`${item.type}-${item.id}`} item={item} />
            ))}
          </div>

          {/* ── Initial Empty state / Onboarding Guidelines ──────────────── */}
          {query.length < 2 && (
            <div className="premium-glass-card rounded-[2rem] p-10 text-center flex flex-col items-center justify-center space-y-4 border-dashed border-border/80">
              <div className="h-16 w-16 rounded-2xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 flex items-center justify-center">
                <Orbit className="h-8 w-8 animate-spin-slow" />
              </div>
              <div className="max-w-md">
                <h3 className="font-display font-black text-xl text-foreground">Query the Startup Sync Matrix</h3>
                <p className="text-xs text-muted-foreground font-semibold mt-1.5 leading-relaxed">
                  Enter 2 or more characters in the command query bar above to explore builders, seed ventures, active hiring channels, or ship updates.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap gap-2.5 justify-center max-w-sm">
                <Link href="/dashboard/founders" className="text-[10px] font-black uppercase tracking-wider border border-border bg-card/60 hover:bg-muted rounded-xl px-4 py-2.5">
                  Browse founders
                </Link>
                <Link href="/dashboard/startups" className="text-[10px] font-black uppercase tracking-wider border border-border bg-card/60 hover:bg-muted rounded-xl px-4 py-2.5">
                  Browse startups
                </Link>
              </div>
            </div>
          )}

          {/* No results empty state */}
          {query.length >= 2 && result.data?.items.length === 0 && (
            <div className="premium-glass-card rounded-[2rem] p-12 text-center border-dashed border-border/80">
              <SlidersHorizontal className="h-10 w-10 text-muted-foreground/45 mx-auto mb-4" />
              <p className="font-black text-foreground">No matching ecosystem records found</p>
              <p className="mt-1 text-xs text-muted-foreground font-semibold">Try relaxing your advanced filter settings in the sidebar panel.</p>
            </div>
          )}

          {/* Pagination cursor */}
          {result.data?.nextCursor && (
            <div className="flex justify-center pt-4">
              <a
                href={buildNextHref(params, result.data.nextCursor)}
                className="rounded-xl border border-border bg-card/65 px-6 py-3 text-xs font-black uppercase tracking-wider text-foreground hover:bg-muted transition-all active:scale-95 flex items-center gap-1.5 shadow-sm"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Load More Results
              </a>
            </div>
          )}
        </div>

        {/* Sidebar Filters Deck: 4-columns */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="premium-glass-card rounded-[2rem] p-5 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border/40">
              <h3 className="font-display font-black text-sm uppercase tracking-widest text-zinc-550 flex items-center gap-1.5">
                <SlidersHorizontal className="h-4 w-4 text-zinc-500" /> Advanced Filters
              </h3>
              {(params.location || params.industry || params.stage || params.remote || params.compensation || params.skills) && (
                <Link
                  href="/dashboard/search"
                  className="text-[10px] font-black uppercase text-red-500 hover:underline"
                >
                  Clear
                </Link>
              )}
            </div>

            {/* Location input */}
            <div className="space-y-1.5">
              <label htmlFor="filter-location" className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">Location</label>
              <div className="relative group">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-blue-500" />
                <input
                  id="filter-location"
                  name="location"
                  defaultValue={typeof params.location === "string" ? params.location : ""}
                  placeholder="e.g. San Francisco, CA"
                  className="field-surface w-full text-xs h-10 pl-10 bg-white/40 dark:bg-background/80"
                />
              </div>
            </div>

            {/* Industry selector */}
            <div className="space-y-1.5">
              <label htmlFor="filter-industry" className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">Industry</label>
              <select
                id="filter-industry"
                name="industry"
                defaultValue={typeof params.industry === "string" ? params.industry : ""}
                className="field-surface w-full text-xs h-10 bg-white/40 dark:bg-background/80 cursor-pointer"
              >
                <option value="">Any Industry</option>
                <option value="AI & SaaS">AI & SaaS</option>
                <option value="Fintech">Fintech</option>
                <option value="Healthtech">Healthtech</option>
                <option value="Developer Tools">Developer Tools</option>
                <option value="E-commerce">E-commerce</option>
                <option value="Web3 & Crypto">Web3 & Crypto</option>
                <option value="Edtech">Edtech</option>
              </select>
            </div>

            {/* Stage selector */}
            <div className="space-y-1.5">
              <label htmlFor="filter-stage" className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">Venture Stage</label>
              <select
                id="filter-stage"
                name="stage"
                defaultValue={typeof params.stage === "string" ? params.stage : ""}
                className="field-surface w-full text-xs h-10 bg-white/40 dark:bg-background/80 cursor-pointer"
              >
                <option value="">Any stage</option>
                <option value="idea">Idea</option>
                <option value="pre-seed">Pre-seed</option>
                <option value="seed">Seed</option>
                <option value="series-a">Series A</option>
                <option value="series-b">Series B</option>
                <option value="growth">Growth</option>
              </select>
            </div>

            {/* Remote flag */}
            <div className="space-y-1.5">
              <label htmlFor="filter-remote" className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">Work Entitlement</label>
              <select
                id="filter-remote"
                name="remote"
                defaultValue={typeof params.remote === "string" ? params.remote : ""}
                className="field-surface w-full text-xs h-10 bg-white/40 dark:bg-background/80 cursor-pointer"
              >
                <option value="">Remote or Onsite</option>
                <option value="true">Remote only</option>
                <option value="false">Onsite only</option>
              </select>
            </div>

            {/* Salary input */}
            <div className="space-y-1.5">
              <label htmlFor="filter-compensation" className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">Minimum Salary</label>
              <div className="relative group">
                <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  id="filter-compensation"
                  name="compensation"
                  type="number"
                  min="0"
                  step="10000"
                  defaultValue={typeof params.compensation === "string" ? params.compensation : ""}
                  placeholder="e.g. 80000"
                  className="field-surface w-full text-xs h-10 pl-10 bg-white/40 dark:bg-background/80"
                />
              </div>
            </div>

            {/* Skills tag input */}
            <div className="space-y-1.5">
              <label htmlFor="filter-skills" className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">Competencies / Skills</label>
              <div className="relative group">
                <Sparkles className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  id="filter-skills"
                  name="skills"
                  defaultValue={typeof params.skills === "string" ? params.skills : ""}
                  placeholder="e.g. Next.js, Python"
                  className="field-surface w-full text-xs h-10 pl-10 bg-white/40 dark:bg-background/80"
                />
              </div>
              <p className="text-[9px] text-muted-foreground/75 font-semibold leading-relaxed">Separate multiple skills with commas.</p>
            </div>

            {/* Submit button for sidebar filters */}
            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-muted/60 dark:bg-slate-900 dark:bg-white text-foreground dark:text-slate-950 text-xs font-black uppercase tracking-wider transition-all active:scale-95 shadow-sm"
            >
              Apply Filter Signals
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

function buildNextHref(
  params: Record<string, string | string[] | undefined>,
  cursor: string,
) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" && key !== "cursor") search.set(key, value);
  }
  search.set("cursor", cursor);
  return `/dashboard/search?${search.toString()}`;
}
