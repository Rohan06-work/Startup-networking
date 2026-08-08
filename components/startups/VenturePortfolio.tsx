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
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create a venture
          </Link>
        </div>

        <dl className="mt-7 grid grid-cols-3 border-y border-border/70 sm:max-w-2xl">
          <div className="py-4 pr-3">
            <dt className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Active ventures</dt>
            <dd className="mt-1 text-xl font-black tabular-nums text-foreground">{ventures.length}</dd>
          </div>
          <div className="border-l border-border/70 px-3 py-4">
            <dt className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Builders</dt>
            <dd className="mt-1 text-xl font-black tabular-nums text-foreground">{totalMembers}</dd>
          </div>
          <div className="border-l border-border/70 px-3 py-4">
            <dt className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Open roles</dt>
            <dd className="mt-1 text-xl font-black tabular-nums text-foreground">{totalOpenRoles}</dd>
          </div>
        </dl>
      </header>

      <section className="pt-7" aria-labelledby="venture-list-heading">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id="venture-list-heading" className="text-lg font-black text-foreground">Your portfolio</h2>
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
                  className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:w-52"
                />
              </label>
              <label className="relative block">
                <span className="sr-only">Filter ventures by stage</span>
                <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <select
                  aria-label="Filter ventures by stage"
                  value={stage}
                  onChange={(event) => setStage(event.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-border bg-background pl-9 pr-8 text-sm font-medium capitalize text-foreground outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:w-40"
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
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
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
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredVentures.map((venture) => (
              <Link
                key={venture.id}
                href={`/dashboard/startups/${venture.id}`}
                aria-label={`Manage ${venture.name}`}
                className="group flex min-h-[238px] flex-col rounded-lg border border-border bg-card p-5 shadow-sm transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted text-blue-600 dark:text-blue-400">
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
                        <Building2 className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-black text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400">{venture.name}</h3>
                      <p className="mt-0.5 truncate text-sm text-muted-foreground">{venture.industry || "Startup"}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md border border-blue-500/20 bg-blue-500/10 px-2 py-1 text-[11px] font-bold capitalize text-blue-700 dark:text-blue-300">
                    {stageLabel(venture.stage)}
                  </span>
                </div>

                <p className="mt-5 line-clamp-3 text-sm leading-6 text-muted-foreground">
                  {venture.tagline || venture.description || "Add a short venture description to make this workspace easier to recognize."}
                </p>

                <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-4">
                  <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />{venture.memberCount} {venture.memberCount === 1 ? "builder" : "builders"}</span>
                    <span className="inline-flex items-center gap-1.5"><BriefcaseBusiness className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />{venture.openJobsCount} {venture.openJobsCount === 1 ? "role" : "roles"}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-blue-600" aria-hidden="true" />
                </div>
              </Link>
            ))}

            <Link
              href="/dashboard/startups/new"
              className="flex min-h-[238px] flex-col justify-between rounded-lg border border-dashed border-border bg-muted/20 p-5 transition-colors hover:border-blue-500/50 hover:bg-blue-500/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white"><Plus className="h-5 w-5" aria-hidden="true" /></div>
              <div>
                <h3 className="text-base font-black text-foreground">Create another venture</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">Start a new workspace for an idea, product, or company you are ready to build.</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400">Create venture <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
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
