"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, Briefcase, Sparkles, SlidersHorizontal, ArrowUpDown, LayoutGrid, List } from "lucide-react";
import { JobsFilterPanel } from "./JobsFilterPanel";
import { JobDetailsPane } from "./JobDetailsPane";
import { JobCard } from "./JobCard";
import { BatchJobApplyModal } from "./BatchJobApplyModal";
import { ResumeParserCard } from "./ResumeParserCard";
import { EmptyState } from "@/components/shared/EmptyState";
import type { JobWithStartup } from "@/types/app.types";
import { cn } from "@/lib/utils/helpers";

interface Tag {
  id: string;
  name: string;
  slug: string;
}

interface JobsDashboardClientProps {
  initialJobs: JobWithStartup[];
  allTags: Tag[];
  isAuthenticated: boolean;
  currentUserProfile: any | null;
  initialBookmarkedIds: string[];
}

interface FilterState {
  search: string;
  is_remote: boolean | undefined;
  type: string;
  location: string;
  salary_min: number;
  equity_min: number;
  stage: string;
  skills: string[];
}

export function JobsDashboardClient({
  initialJobs,
  allTags,
  isAuthenticated,
  currentUserProfile,
  initialBookmarkedIds,
}: JobsDashboardClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [filters, setFilters] = useState<FilterState>({
    search: searchParams.get("search") || "",
    is_remote:
      searchParams.get("is_remote") === "true"
        ? true
        : searchParams.get("is_remote") === "false"
        ? false
        : undefined,
    type: searchParams.get("type") || "",
    location: searchParams.get("location") || "",
    salary_min: Number(searchParams.get("salary_min")) || 0,
    equity_min: Number(searchParams.get("equity_min")) || 0,
    stage: searchParams.get("stage") || "",
    skills: searchParams.get("skills")?.split(",").filter(Boolean) || [],
  });

  const [sortBy, setSortBy] = useState<string>(searchParams.get("sort_by") || "best_match");
  const [activeJobId, setActiveJobId] = useState<string | null>(initialJobs[0]?.id || null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(initialBookmarkedIds);
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [isBatchApplyOpen, setIsBatchApplyOpen] = useState(false);

  // === Debounced URL Syncing ==========================================
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (filters.search) params.set("search", filters.search);
      if (filters.is_remote !== undefined) params.set("is_remote", String(filters.is_remote));
      if (filters.type) params.set("type", filters.type);
      if (filters.location) params.set("location", filters.location);
      if (filters.salary_min > 0) params.set("salary_min", String(filters.salary_min));
      if (filters.equity_min > 0) params.set("equity_min", String(filters.equity_min));
      if (filters.stage) params.set("stage", filters.stage);
      if (filters.skills.length > 0) params.set("skills", filters.skills.join(","));
      if (sortBy !== "best_match") params.set("sort_by", sortBy);

      startTransition(() => {
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
      });
    }, 450);

    return () => clearTimeout(timer);
  }, [filters, sortBy, pathname, router]);

  // === Client-side Real-time Filtering ================================
  const filteredJobs = initialJobs
    .filter((job) => {
      if (filters.search) {
        const query = filters.search.toLowerCase();
        const matchesTitle = job.title.toLowerCase().includes(query);
        const matchesStartup = job.startup?.name?.toLowerCase().includes(query);
        const matchesDesc = job.description?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesStartup && !matchesDesc) return false;
      }
      if (filters.is_remote !== undefined && job.is_remote !== filters.is_remote) return false;
      if (filters.type && job.type !== filters.type) return false;
      if (filters.location) {
        const loc = filters.location.toLowerCase();
        if (job.is_remote && loc !== "remote") {
          // keep global remote search flexible
        } else if (!job.location?.toLowerCase().includes(loc)) {
          return false;
        }
      }
      if (filters.salary_min > 0) {
        const salaryMax = job.salary_max || job.salary_min || 0;
        const salaryMin = job.salary_min || job.salary_max || 0;
        if (salaryMax < filters.salary_min && salaryMin < filters.salary_min) return false;
      }
      if (filters.equity_min > 0) {
        const equityMax = job.equity_max || job.equity_min || 0;
        if (equityMax < filters.equity_min) return false;
      }
      if (filters.stage && job.startup?.stage !== filters.stage) return false;
      if (filters.skills.length > 0) {
        const hasMatchingSkill = filters.skills.every((skill) =>
          job.tags?.some((t) => t.name.toLowerCase().includes(skill.toLowerCase()))
        );
        if (!hasMatchingSkill) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "salary_desc") return (b.salary_max || b.salary_min || 0) - (a.salary_max || a.salary_min || 0);
      if (sortBy === "equity_desc") return (b.equity_max || b.equity_min || 0) - (a.equity_max || a.equity_min || 0);
      if (sortBy === "best_match") return (b.matchScore || 0) - (a.matchScore || 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const activeJob = filteredJobs.find((j) => j.id === activeJobId) || filteredJobs[0] || null;

  const activeFilterCount = [
    filters.is_remote !== undefined,
    filters.type,
    filters.location,
    filters.salary_min > 0,
    filters.equity_min > 0,
    filters.stage,
    filters.skills.length > 0,
  ].filter(Boolean).length;

  const handleClearAll = () => {
    setFilters({
      search: "",
      is_remote: undefined,
      type: "",
      location: "",
      salary_min: 0,
      equity_min: 0,
      stage: "",
      skills: [],
    });
    setSortBy("best_match");
  };

  const handleBookmarkToggle = (jobId: string, bookmarked: boolean) => {
    setBookmarkedIds((prev) =>
      bookmarked ? [...prev, jobId] : prev.filter((id) => id !== jobId)
    );
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-4 space-y-6">
      {/* Resume Parser Card */}
      <ResumeParserCard />

      {/* Batch Job Apply Modal */}
      <BatchJobApplyModal
        isOpen={isBatchApplyOpen}
        onClose={() => setIsBatchApplyOpen(false)}
      />

      {/* === Search Toolbar ================================================= */}
      <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-white/20 bg-white/50 p-5 shadow-xl backdrop-blur-3xl dark:bg-zinc-900/40 transition-all hover:shadow-2xl text-left">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Search input */}
          <div className="relative w-full max-w-md group">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <Search className="h-4 w-4 text-slate-400 transition-colors group-focus-within:text-indigo-500" />
            </div>
            <input
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              placeholder="Search roles, startups, keywords…"
              className="h-11 w-full rounded-2xl border border-white/40 dark:border-zinc-700/50 bg-white/60 dark:bg-zinc-800/50 pl-11 pr-4 text-sm font-semibold placeholder:text-slate-500 dark:placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500/50 focus:bg-white dark:focus:bg-zinc-900 focus:shadow-[0_0_20px_-10px_rgba(99,102,241,0.5)] transition-all duration-300 dark:text-white"
            />
          </div>

          {/* Controls row */}
          <div className="flex items-center gap-3">
            {/* AI Batch Auto-Apply Launcher */}
            <button
              onClick={() => setIsBatchApplyOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-2 text-xs font-black text-white hover:from-amber-400 hover:to-orange-400 shadow-md transition-all active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>⚡ AI Batch Apply</span>
            </button>
            {/* Filter toggle on mobile/tablet */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors lg:hidden",
                showFilters
                  ? "border-indigo-500/30 bg-indigo-500/5 text-indigo-600"
                  : "border-slate-200/80 text-slate-500 hover:text-slate-700 dark:border-zinc-800 dark:text-zinc-400"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[9px] font-black text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Count */}
            <span className="whitespace-nowrap text-[11px] font-black uppercase tracking-wider text-slate-400">
              {filteredJobs.length} roles
            </span>

            {/* Sort dropdown */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/60 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950/50">
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort jobs"
                className="bg-transparent text-xs font-black text-slate-700 dark:text-zinc-300 focus:outline-none cursor-pointer"
              >
                <option value="best_match">Best AI Match</option>
                <option value="recent">Most Recent</option>
                <option value="salary_desc">Highest Salary</option>
                <option value="equity_desc">Highest Equity</option>
              </select>
            </div>
          </div>
        </div>

        {/* Quick Smart Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-slate-100 dark:border-zinc-800/60 no-scrollbar">
          <button
            onClick={() => setFilters((prev) => ({ ...prev, is_remote: prev.is_remote === true ? undefined : true }))}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 border",
              filters.is_remote === true
                ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 shadow-xs"
                : "bg-slate-100/60 dark:bg-zinc-800/40 text-slate-600 dark:text-zinc-400 border-slate-200/60 dark:border-zinc-700/60 hover:bg-slate-200 dark:hover:bg-zinc-800"
            )}
          >
            🌐 100% Remote
          </button>
          <button
            onClick={() => setFilters((prev) => ({ ...prev, salary_min: prev.salary_min === 150000 ? 0 : 150000 }))}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 border",
              filters.salary_min === 150000
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shadow-xs"
                : "bg-slate-100/60 dark:bg-zinc-800/40 text-slate-600 dark:text-zinc-400 border-slate-200/60 dark:border-zinc-700/60 hover:bg-slate-200 dark:hover:bg-zinc-800"
            )}
          >
            💰 $150k+ Salary
          </button>
          <button
            onClick={() => setFilters((prev) => ({ ...prev, equity_min: prev.equity_min === 1.0 ? 0 : 1.0 }))}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 border",
              filters.equity_min === 1.0
                ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30 shadow-xs"
                : "bg-slate-100/60 dark:bg-zinc-800/40 text-slate-600 dark:text-zinc-400 border-slate-200/60 dark:border-zinc-700/60 hover:bg-slate-200 dark:hover:bg-zinc-800"
            )}
          >
            ⚡ Equity &gt; 1%
          </button>
          <button
            onClick={() => setFilters((prev) => ({ ...prev, search: prev.search === "AI" ? "" : "AI" }))}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 border",
              filters.search === "AI"
                ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30 shadow-xs"
                : "bg-slate-100/60 dark:bg-zinc-800/40 text-slate-600 dark:text-zinc-400 border-slate-200/60 dark:border-zinc-700/60 hover:bg-slate-200 dark:hover:bg-zinc-800"
            )}
          >
            🤖 AI & Machine Learning
          </button>
        </div>
      </div>

      {/* === 3-Column Layout ================================================ */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Column 1: Filters (collapsible on mobile) */}
        <aside className={cn("lg:col-span-3", showFilters ? "block" : "hidden lg:block")}>
          <div className="lg:sticky lg:top-24">
            <JobsFilterPanel
              filters={filters}
              setFilters={setFilters}
              allTags={allTags}
              onClearAll={handleClearAll}
            />
          </div>
        </aside>

        {/* Column 2: Job List Cards */}
        <main className="lg:col-span-4">
          <div
            tabIndex={0}
            aria-label="Jobs list"
            className="max-h-[82vh] space-y-3 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-indigo-500/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 rounded-xl"
          >
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => {
                const isActive = activeJob?.id === job.id;
                return (
                  <div
                    key={job.id}
                    onClick={() => {
                      setActiveJobId(job.id);
                      setIsMobileDetailOpen(true);
                    }}
                    className={cn(
                      "cursor-pointer rounded-3xl p-[2px] transition-all duration-300",
                      isActive
                        ? "bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-500 shadow-[0_0_25px_rgba(99,102,241,0.25)] scale-[1.01]"
                        : "bg-transparent hover:bg-white/40 dark:hover:bg-zinc-800/40 opacity-90 hover:opacity-100"
                    )}
                  >
                    <JobCard
                      job={job}
                      matchScore={job.matchScore}
                      matchReasons={job.matchReasons}
                    />
                  </div>
                );
              })
            ) : (
              <EmptyState
                icon={<Briefcase className="h-6 w-6" />}
                title="No open roles found"
                description="Adjust filters or check back later."
              />
            )}
          </div>
        </main>

        {/* Column 3: Details pane (desktop only) */}
        <section className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-24 h-[82vh]">
            <JobDetailsPane
              job={activeJob}
              isAuthenticated={isAuthenticated}
              currentUserProfile={currentUserProfile}
              isBookmarked={activeJob ? bookmarkedIds.includes(activeJob.id) : false}
              onBookmarkToggle={handleBookmarkToggle}
            />
          </div>
        </section>
      </div>

      {/* === Mobile Slide-Over ============================================== */}
      {isMobileDetailOpen && activeJob && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsMobileDetailOpen(false);
          }}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          {/* Panel */}
          <div className="relative ml-auto flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl dark:bg-zinc-950">
            <button
              onClick={() => setIsMobileDetailOpen(false)}
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
              aria-label="Close details"
            >
              ✕
            </button>
            <div className="flex-1 p-6 pt-14">
              <JobDetailsPane
                job={activeJob}
                isAuthenticated={isAuthenticated}
                currentUserProfile={currentUserProfile}
                isBookmarked={bookmarkedIds.includes(activeJob.id)}
                onBookmarkToggle={handleBookmarkToggle}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
