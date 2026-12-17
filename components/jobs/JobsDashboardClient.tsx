"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, Briefcase, Sparkles, SlidersHorizontal, ArrowUpDown, FileText, X } from "lucide-react";
import { JobsFilterPanel } from "./JobsFilterPanel";
import { JobDetailsPane } from "./JobDetailsPane";
import { JobCard } from "./JobCard";
import { BatchJobApplyModal } from "./BatchJobApplyModal";
import { ResumeParserCard } from "./ResumeParserCard";
import { EmptyState } from "@/components/shared/EmptyState";
import type { JobWithStartup } from "@/types/app.types";
import { cn } from "@/lib/utils/helpers";
import { getAppliedJobFilterCount, getJobResultsLabel } from "@/lib/jobs/experience";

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
  runway: string;
  notice_period: string;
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
    runway: searchParams.get("runway") || "",
    notice_period: searchParams.get("notice_period") || "",
  });

  const [sortBy, setSortBy] = useState<string>(searchParams.get("sort_by") || "best_match");
  const [activeJobId, setActiveJobId] = useState<string | null>(initialJobs[0]?.id || null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(initialBookmarkedIds);
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [isBatchApplyOpen, setIsBatchApplyOpen] = useState(false);
  const [isResumeToolsOpen, setIsResumeToolsOpen] = useState(false);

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
      if (filters.runway) params.set("runway", filters.runway);
      if (filters.notice_period) params.set("notice_period", filters.notice_period);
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
      if (filters.runway) {
        if (filters.runway === "profitable") {
          if (job.runway_status !== "profitable") return false;
        } else if (filters.runway === ">18_months") {
          if (job.runway_status && job.runway_status !== ">18_months" && job.runway_status !== "profitable") return false;
        }
      }
      if (filters.notice_period) {
        if (job.notice_period_accepted && job.notice_period_accepted.length > 0) {
          if (!job.notice_period_accepted.includes(filters.notice_period as any)) return false;
        }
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

  const activeFilterCount = getAppliedJobFilterCount(filters);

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
      runway: "",
      notice_period: "",
    });
    setSortBy("best_match");
  };

  const handleBookmarkToggle = (jobId: string, bookmarked: boolean) => {
    setBookmarkedIds((prev) =>
      bookmarked ? [...prev, jobId] : prev.filter((id) => id !== jobId)
    );
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-4 sm:px-6 lg:px-8">
      {/* Batch Job Apply Modal */}
      <BatchJobApplyModal
        isOpen={isBatchApplyOpen}
        onClose={() => setIsBatchApplyOpen(false)}
      />

      {/* === Search Toolbar (StartupSync Styling) ========================= */}
      <section aria-label="Job discovery controls" className="rounded-3xl border border-border/80 bg-card/85 backdrop-blur-xl p-4 shadow-soft text-left">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search input */}
          <div className="relative w-full lg:max-w-xl group">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <Search className="h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-blue-500" />
            </div>
            <input
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              placeholder="Search roles, startups, keywords…"
              aria-label="Search job opportunities"
              className="h-11 w-full rounded-full border border-border/80 bg-background/60 pl-11 pr-4 text-xs font-semibold placeholder:text-muted-foreground focus:border-blue-500/50 focus:bg-background focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-xs"
            />
          </div>

          {/* Controls row with StartupSync pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsBatchApplyOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary hover:bg-primary/90 px-4 text-xs font-bold text-primary-foreground shadow-xs transition-all hover:scale-[1.02] active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Batch apply</span>
            </button>
            <button
              type="button"
              onClick={() => setIsResumeToolsOpen((open) => !open)}
              aria-expanded={isResumeToolsOpen}
              aria-controls="resume-match-tools"
              className={cn(
                "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-all shadow-2xs",
                isResumeToolsOpen
                  ? "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  : "border-border/80 bg-card/60 text-foreground hover:bg-card"
              )}
            >
              <FileText className="h-3.5 w-3.5 text-blue-500" />
              <span>Improve matches</span>
            </button>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-colors lg:hidden shadow-2xs",
                showFilters
                  ? "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  : "border-border/80 bg-card/60 text-muted-foreground"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-black text-primary-foreground">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="flex h-10 items-center gap-1.5 rounded-full border border-border/80 bg-card/60 px-3.5 shadow-2xs">
              <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort job opportunities"
                className="bg-transparent text-xs font-bold text-foreground focus:outline-none cursor-pointer pr-2"
              >
                <option value="best_match" className="dark:bg-zinc-900">Best Match</option>
                <option value="recent" className="dark:bg-zinc-900">Newest</option>
                <option value="salary_desc" className="dark:bg-zinc-900">Highest Comp</option>
                <option value="equity_desc" className="dark:bg-zinc-900">Highest Equity</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto border-t border-border/70 pt-3 no-scrollbar">
          <span className="shrink-0 text-[11px] font-semibold text-muted-foreground">Quick filters</span>
          <button
            onClick={() => setFilters((prev) => ({ ...prev, is_remote: prev.is_remote === true ? undefined : true }))}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
              filters.is_remote === true
                ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 shadow-xs"
                : "bg-slate-100/60 dark:bg-zinc-800/40 text-slate-600 dark:text-zinc-400 border-slate-200/60 dark:border-zinc-700/60 hover:bg-slate-200 dark:hover:bg-zinc-800"
            )}
          >
            Remote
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
            $150k+ salary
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
            1%+ equity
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
            AI roles
          </button>
          <button
            onClick={() => setFilters((prev) => ({ ...prev, notice_period: prev.notice_period === "immediate" ? "" : "immediate" }))}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 border",
              filters.notice_period === "immediate"
                ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 shadow-xs"
                : "bg-slate-100/60 dark:bg-zinc-800/40 text-slate-600 dark:text-zinc-400 border-slate-200/60 dark:border-zinc-700/60 hover:bg-slate-200 dark:hover:bg-zinc-800"
            )}
          >
            ⚡ Immediate
          </button>
          <button
            onClick={() => setFilters((prev) => ({ ...prev, runway: prev.runway === ">18_months" ? "" : ">18_months" }))}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 border",
              filters.runway === ">18_months"
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shadow-xs"
                : "bg-slate-100/60 dark:bg-zinc-800/40 text-slate-600 dark:text-zinc-400 border-slate-200/60 dark:border-zinc-700/60 hover:bg-slate-200 dark:hover:bg-zinc-800"
            )}
          >
            🛡️ &gt;18 Mo Runway
          </button>
          <button
            onClick={() => setFilters((prev) => ({ ...prev, runway: prev.runway === "profitable" ? "" : "profitable" }))}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 border",
              filters.runway === "profitable"
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shadow-xs"
                : "bg-slate-100/60 dark:bg-zinc-800/40 text-slate-600 dark:text-zinc-400 border-slate-200/60 dark:border-zinc-700/60 hover:bg-slate-200 dark:hover:bg-zinc-800"
            )}
          >
            💰 Profitable
          </button>
        </div>
      </section>

      {isResumeToolsOpen && (
        <section id="resume-match-tools" className="rounded-2xl border border-border/80 bg-card/80 p-4 shadow-sm">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-foreground">Improve your job matches</h2>
              <p className="mt-1 text-xs text-muted-foreground">Upload a resume only when you want personalised skill extraction.</p>
            </div>
            <button type="button" onClick={() => setIsResumeToolsOpen(false)} aria-label="Close resume tools" className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </div>
          <ResumeParserCard />
        </section>
      )}

      {/* === 3-Column Layout ================================================ */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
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
          <div className="mb-3 flex items-center justify-between px-1">
            <div>
              <h2 className="text-sm font-bold text-foreground">Opportunities</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">{getJobResultsLabel(filteredJobs.length)} available</p>
            </div>
            {activeFilterCount > 0 && (
              <button type="button" onClick={handleClearAll} className="text-xs font-semibold text-primary hover:underline">
                Clear {activeFilterCount} filter{activeFilterCount === 1 ? "" : "s"}
              </button>
            )}
          </div>
          <div tabIndex={0} aria-label="Jobs list" className="max-h-[82vh] space-y-2 overflow-y-auto pr-1 focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-xl">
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
                      "cursor-pointer rounded-2xl p-px transition-colors",
                      isActive
                        ? "bg-primary shadow-[0_10px_24px_-20px_rgba(37,99,235,0.7)]"
                        : "bg-transparent hover:bg-border/80"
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
