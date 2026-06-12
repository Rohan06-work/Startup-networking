"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, Briefcase, Sparkles, SlidersHorizontal, ArrowUpDown } from "lucide-react";
import { JobsFilterPanel } from "./JobsFilterPanel";
import { JobDetailsPane } from "./JobDetailsPane";
import { JobCard } from "./JobCard";
import { EmptyState } from "@/components/shared/EmptyState";
import type { JobWithStartup } from "@/types/app.types";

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

  // ── State Initialization ──────────────────────────────────────────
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

  // ── Debounced URL Syncing ─────────────────────────────────────────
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

  // ── Client-side Real-time Filtering ───────────────────────────────
  const filteredJobs = initialJobs
    .filter((job) => {
      // Search query (title / startup name)
      if (filters.search) {
        const query = filters.search.toLowerCase();
        const matchesTitle = job.title.toLowerCase().includes(query);
        const matchesStartup = job.startup?.name?.toLowerCase().includes(query);
        const matchesDesc = job.description?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesStartup && !matchesDesc) return false;
      }

      // Work Mode (Remote)
      if (filters.is_remote !== undefined && job.is_remote !== filters.is_remote) {
        return false;
      }

      // Job Type
      if (filters.type && job.type !== filters.type) {
        return false;
      }

      // Location
      if (filters.location) {
        const loc = filters.location.toLowerCase();
        if (job.is_remote && loc !== "remote") {
          // keep global remote search flexible
        } else if (!job.location?.toLowerCase().includes(loc)) {
          return false;
        }
      }

      // Min Salary
      if (filters.salary_min > 0) {
        const salaryMax = job.salary_max || job.salary_min || 0;
        const salaryMin = job.salary_min || job.salary_max || 0;
        if (salaryMax < filters.salary_min && salaryMin < filters.salary_min) {
          return false;
        }
      }

      // Min Equity
      if (filters.equity_min > 0) {
        const equityMax = job.equity_max || job.equity_min || 0;
        if (equityMax < filters.equity_min) {
          return false;
        }
      }

      // Startup Stage
      if (filters.stage && job.startup?.stage !== filters.stage) {
        return false;
      }

      // Skills Tag Check
      if (filters.skills.length > 0) {
        const hasMatchingSkill = filters.skills.every((skill) =>
          job.tags?.some((t) => t.name.toLowerCase().includes(skill.toLowerCase()))
        );
        if (!hasMatchingSkill) return false;
      }

      return true;
    })
    // ── Sorting ───────────────────────────────────────────────────────
    .sort((a, b) => {
      if (sortBy === "salary_desc") {
        return (b.salary_max || b.salary_min || 0) - (a.salary_max || a.salary_min || 0);
      }
      if (sortBy === "equity_desc") {
        return (b.equity_max || b.equity_min || 0) - (a.equity_max || a.equity_min || 0);
      }
      if (sortBy === "best_match") {
        return (b.matchScore || 0) - (a.matchScore || 0);
      }
      // Newest
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  // Automatically select the first job in the filtered list if active job is filtered out
  const activeJob = filteredJobs.find((j) => j.id === activeJobId) || filteredJobs[0] || null;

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
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
      {/* Search Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6 p-4 rounded-2xl bg-white/40 dark:bg-zinc-900/40 border border-slate-200/50 dark:border-zinc-800/50 backdrop-blur-xl shadow-sm">
        <div className="relative w-full max-w-md group">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground group-focus-within:text-indigo-500 transition-colors" />
          <input
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
            placeholder="Search jobs by title, keyword, startup..."
            className="w-full rounded-xl border border-slate-200/80 bg-white/50 pl-11 pr-4 py-2.5 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-bold dark:border-zinc-800/80 dark:bg-zinc-950/50 dark:text-white"
          />
        </div>

        {/* Sort and Count */}
        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/85 whitespace-nowrap">
            {filteredJobs.length} roles found
          </span>

          <div className="flex items-center gap-2 border border-slate-200/80 bg-white/50 rounded-xl px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950/50">
            <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs font-bold text-slate-700 dark:text-zinc-300 bg-transparent outline-none cursor-pointer"
            >
              <option value="best_match" className="dark:bg-zinc-900">Best Match</option>
              <option value="newest" className="dark:bg-zinc-900">Newest</option>
              <option value="salary_desc" className="dark:bg-zinc-900">High Salary</option>
              <option value="equity_desc" className="dark:bg-zinc-900">High Equity</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main split-screen panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Column 1: Filters */}
        <aside className="lg:col-span-3">
          <JobsFilterPanel
            filters={filters}
            setFilters={setFilters}
            allTags={allTags}
            onClearAll={handleClearAll}
          />
        </aside>

        {/* Column 2: Job List Cards */}
        <main className="lg:col-span-4 space-y-4 max-h-[82vh] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-indigo-500/10">
          {filteredJobs.length > 0 ? (
            filteredJobs.map((job) => {
              const isBookmarked = bookmarkedIds.includes(job.id);
              const isActive = activeJob?.id === job.id;
              return (
                <div
                  key={job.id}
                  onClick={() => {
                    setActiveJobId(job.id);
                    setIsMobileDetailOpen(true);
                  }}
                  className={`cursor-pointer rounded-2xl transition-all ${
                    isActive
                      ? "ring-2 ring-indigo-500/50 bg-indigo-500/[0.02] border-indigo-500/25"
                      : ""
                  }`}
                >
                  <JobCard
                    job={job}
                    matchScore={job.matchScore}
                    matchReasons={job.matchReasons}
                    className={isActive ? "border-indigo-500/20 shadow-md" : ""}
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
        </main>

        {/* Column 3: Split details view (Desktop only) */}
        <section className="hidden lg:block lg:col-span-5 h-[82vh] sticky top-[100px]">
          <JobDetailsPane
            job={activeJob}
            isAuthenticated={isAuthenticated}
            currentUserProfile={currentUserProfile}
            isBookmarked={activeJob ? bookmarkedIds.includes(activeJob.id) : false}
            onBookmarkToggle={handleBookmarkToggle}
          />
        </section>
      </div>

      {/* Responsive Slide-Over details for Mobile views */}
      {isMobileDetailOpen && activeJob && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#ffffff] dark:bg-[#09090b] ml-auto h-full shadow-2xl p-6 relative flex flex-col justify-between overflow-y-auto animate-slide-in">
            <button
              onClick={() => setIsMobileDetailOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:text-zinc-500"
            >
              ✕
            </button>
            <div className="pt-8 flex-1">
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
