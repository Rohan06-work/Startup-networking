"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Filter,
  Layers3,
  Plus,
  Search,
  Users,
  X,
  Trophy,
  Clock,
  Sparkles,
  Zap,
} from "lucide-react";
import { cleanImageSrc } from "@/lib/utils/helpers";

export interface VentureSummary {
  id: string;
  name: string;
  tagline: string | null;
  description: string | null;
  logoUrl: string | null;
  stage: string | null;
  industry: string | null;
  memberCount: number;
  openJobsCount: number;
}

interface VenturePortfolioProps {
  ventures: VentureSummary[];
}

const stageLabel = (stage: string | null) => {
  if (!stage) return "Unspecified";
  return stage.replace(/-/g, " ");
};

export function VenturePortfolio({ ventures }: VenturePortfolioProps) {
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("all");

  const stages = useMemo(
    () => Array.from(new Set(ventures.map((venture) => venture.stage).filter(Boolean))) as string[],
    [ventures]
  );

  const filteredVentures = useMemo(
    () => filterVentures(ventures, query, stage),
    [query, stage, ventures]
  );

  const totalMembers = ventures.reduce((total, venture) => total + venture.memberCount, 0);
  const totalOpenRoles = ventures.reduce((total, venture) => total + venture.openJobsCount, 0);
  const hasFilters = query.length > 0 || stage !== "all";

  const clearFilters = () => {
    setQuery("");
    setStage("all");
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 text-left sm:px-6 lg:px-8 lg:py-8">
      {/* Structured Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground dark:text-zinc-500 uppercase tracking-wider mb-5">
        <Link href="/dashboard" className="hover:text-slate-700 dark:hover:text-zinc-300 transition-colors">Dashboard</Link>
        <span>/</span>
        <span className="text-slate-900 dark:text-white">Ventures &amp; Accelerator Launchpad</span>
      </div>

      {/* Accelerator Cohort & Grant Pool Spotlight Banner */}
      <div className="mb-8 rounded-3xl border border-indigo-500/25 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent p-6 backdrop-blur-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                <Trophy className="h-3 w-3 text-amber-500" />
                StartupSync W26 Cohort
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20">
                <Clock className="h-3 w-3" /> Closes in 12 days
              </span>
            </div>
            <h2 className="font-display font-black text-xl text-foreground">
              $150,000 Non-Dilutive Syndicate Grant Pool
            </h2>
            <p className="text-xs text-muted-foreground font-medium max-w-xl">
              All active ventures registered on StartupSync are automatically indexed for fast-track selection by top venture partners and angels.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/dashboard/challenges"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-4 py-2.5 text-xs font-black uppercase tracking-wider shadow-md shadow-indigo-500/20 transition-all hover:scale-[1.02]"
            >
              <Zap className="h-3.5 w-3.5" />
              Apply with 1-Click
            </Link>
          </div>
        </div>
      </div>

      <header className="border-b border-border/70 pb-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-blue-600 dark:text-blue-400">
              <Layers3 className="h-4 w-4" aria-hidden="true" />
              Venture workspace
            </div>
            <h1 className="font-display text-3xl font-black text-foreground sm:text-4xl">
              My ventures
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              A focused view of the companies you are building, the people involved, and the next opportunities to grow.
            </p>
          </div>

          <Link
            href="/dashboard/startups/new"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 text-sm font-extrabold text-white shadow-lg shadow-indigo-500/25 transition-all hover:from-blue-500 hover:to-violet-500 hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            + Create a venture
          </Link>
        </div>

        <dl className="mt-7 grid grid-cols-3 border-y border-slate-200/80 dark:border-white/10 sm:max-w-2xl">
          <div className="py-4 pr-3">
            <dt className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Active ventures</dt>
            <dd className="mt-1 text-2xl font-black tabular-nums text-foreground">{ventures.length}</dd>
          </div>
          <div className="border-l border-slate-200/80 dark:border-white/10 px-3 py-4">
            <dt className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Builders</dt>
            <dd className="mt-1 text-2xl font-black tabular-nums text-foreground">{totalMembers}</dd>
          </div>
          <div className="border-l border-slate-200/80 dark:border-white/10 px-3 py-4">
            <dt className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Open roles</dt>
            <dd className="mt-1 text-2xl font-black tabular-nums text-foreground">{totalOpenRoles}</dd>
          </div>
        </dl>
      </header>

      <section className="pt-7" aria-labelledby="venture-list-heading">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id="venture-list-heading" className="text-xl font-black text-foreground">Your portfolio</h2>
            <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
              {hasFilters ? `${filteredVentures.length} of ${ventures.length} ventures` : `${ventures.length} active venture${ventures.length === 1 ? "" : "s"}`}
            </p>
          </div>

          {ventures.length > 1 && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="relative block">
                <span className="sr-only">Search ventures</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search ventures"
                  className="h-10 w-full rounded-full border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-card/70 pl-9 pr-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:w-52 backdrop-blur-md"
                />
              </label>
              <label className="relative block">
                <span className="sr-only">Filter ventures by stage</span>
                <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <select
                  aria-label="Filter ventures by stage"
                  value={stage}
                  onChange={(event) => setStage(event.target.value)}
                  className="h-10 w-full appearance-none rounded-full border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-card/70 pl-9 pr-8 text-sm font-medium capitalize text-foreground outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:w-40 backdrop-blur-md"
                >
                  <option value="all">All stages</option>
                  {stages.map((item) => (
                    <option key={item} value={item}>{stageLabel(item)}</option>
                  ))}
                </select>
              </label>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 dark:border-white/10 text-muted-foreground transition-colors hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  aria-label="Clear filters"
                  title="Clear filters"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>

        {filteredVentures.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredVentures.map((venture) => (
              <Link
                key={venture.id}
                href={`/dashboard/startups/${venture.id}`}
                aria-label={`Manage ${venture.name}`}
                className="group flex flex-col rounded-3xl border border-border/80 dark:border-white/[0.08] bg-card dark:bg-[#111622] p-5 shadow-soft transition-all duration-300 ease-out hover:-translate-y-1 hover:border-indigo-500/40 dark:hover:border-white/[0.12] hover:shadow-[0_4px_24px_rgba(248,203,70,0.06)]"
              >
                {/* Zone 1: Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[0.9rem] border border-border/60 dark:border-white/[0.06] bg-muted/60 dark:bg-white/[0.04]">
                      {venture.logoUrl ? (
                        <Image
                          src={cleanImageSrc(venture.logoUrl)}
                          alt=""
                          fill
                          sizes="48px"
                          className="object-cover"
                          unoptimized={cleanImageSrc(venture.logoUrl).startsWith("data:")}
                        />
                      ) : (
                        <Building2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="truncate text-base font-black text-foreground group-hover:text-amber-600 dark:text-amber-400 transition-colors">
                          {venture.name}
                        </h3>
                        <Trophy className="h-3.5 w-3.5 text-emerald-500 fill-emerald-500" />
                      </div>
                      <p className="mt-0.5 truncate text-xs font-bold text-muted-foreground">
                        {venture.industry || "Startup"}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {stageLabel(venture.stage)}
                  </span>
                </div>

                {/* Zone 2: Data Density Grid */}
                <div className="mt-5 grid grid-cols-3 divide-x divide-border/60 dark:divide-white/[0.04] rounded-xl border border-border/60 dark:border-white/[0.04] bg-muted/50 dark:bg-[#0B0E14] py-3 text-center shadow-inner">
                  <div className="flex flex-col gap-1 px-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Raise</span>
                    <span className="text-xs font-bold text-foreground">Active</span>
                  </div>
                  <div className="flex flex-col gap-1 px-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Team</span>
                    <span className="text-xs font-bold text-foreground">{venture.memberCount} Mbr</span>
                  </div>
                  <div className="flex flex-col gap-1 px-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Roles</span>
                    <span className="text-xs font-bold text-foreground text-amber-600 dark:text-amber-400">{venture.openJobsCount} Open</span>
                  </div>
                </div>

                {/* Zone 3: Action Footer */}
                <div className="mt-5 pt-4 border-t border-border/80 dark:border-white/[0.08] flex items-center justify-between">
                  <p className="line-clamp-1 text-[11px] font-medium text-muted-foreground w-2/3 pr-2">
                    {venture.tagline || venture.description || "No description provided."}
                  </p>
                  <div className="inline-flex h-8 items-center justify-center rounded-lg bg-emerald-500/10 px-3 text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 transition-all group-hover:bg-emerald-500/20">
                    View Dealflow
                  </div>
                </div>
              </Link>
            ))}

            <Link
              href="/dashboard/startups/new"
              className="flex min-h-[240px] flex-col justify-between rounded-[2rem] border border-dashed border-slate-300 dark:border-white/20 bg-white/40 dark:bg-background/80 p-6 backdrop-blur-md transition-all hover:border-indigo-500/60 hover:bg-indigo-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"><Plus className="h-5 w-5" aria-hidden="true" /></div>
              <div>
                <h3 className="text-base font-black text-foreground">Create another venture</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground font-medium">Start a new workspace for an idea, product, or company you are ready to build.</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Create venture <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
            </Link>
          </div>
        ) : (
          <div className="mt-5 rounded-lg border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
            <Building2 className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
            <h3 className="mt-3 font-black text-foreground">No ventures match those filters</h3>
            <button type="button" onClick={clearFilters} className="mt-3 text-sm font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">Clear filters</button>
          </div>
        )}
      </section>
    </main>
  );
}

export function filterVentures(ventures: VentureSummary[], query: string, stage: string) {
  const normalizedQuery = query.trim().toLowerCase();

  return ventures.filter((venture) => {
    const matchesQuery = !normalizedQuery || [
      venture.name,
      venture.tagline,
      venture.description,
      venture.industry,
    ].some((value) => value?.toLowerCase().includes(normalizedQuery));
    const matchesStage = stage === "all" || venture.stage === stage;

    return matchesQuery && matchesStage;
  });
}
