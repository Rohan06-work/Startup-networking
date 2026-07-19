import type { Metadata } from "next";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { JobsDashboardClient } from "@/components/jobs/JobsDashboardClient";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { jobRepository, profileRepository, platformIntelligenceService } from "@/src/config/dependencies";
import { getUserBookmarks } from "@/lib/queries/job.queries";

export const metadata: Metadata = {
  title: "Startup Jobs | StartupSync",
  description: "Find startup jobs with salary and equity transparency. Explore roles across engineering, product, and growth.",
  alternates: { canonical: "/jobs" },
};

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

  const supabase = await createClient();
  const currentUser = await getCurrentUser();
  const profile = currentUser ? await profileRepository.getFounderDetails(currentUser.id) : null;
  const bookmarks = currentUser ? await getUserBookmarks(currentUser.id) : [];

  // Fetch all tags for autocomplete filter
  const { data: tagsData } = await supabase
    .from("tags")
    .select("id, name, slug")
    .order("name");
  
  const allTags = tagsData || [];

  // Fetch initial batch of jobs
  const { data: jobs } = await jobRepository.getJobs(filters);

  const rankedJobs = jobs.map((job) => {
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

      const startupSignal = job.startup ? {
        id: job.startup.id,
        name: job.startup.name,
        tagline: null,
        description: null,
        industry: job.startup.industry,
        stage: job.startup.stage,
        location: null,
        tags: [],
        open_jobs_count: job.startup.team_size || undefined,
        member_count: undefined,
      } : undefined;

      const matchResult = platformIntelligenceService.scoreJobMatch(userSignal, jobSignal, startupSignal);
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

  return (
    <div className="relative flex min-h-screen flex-col bg-background overflow-hidden">
      {/* ── Ambient background ────────────────────────────────── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden flex justify-center z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 dark:opacity-40" />
      </div>

      <Navbar />

      <main className="relative z-10 flex-1 pt-28 pb-24">
        {/* ── Hero ──────────────────────────────────────────── */}
        <div className="mx-auto max-w-3xl px-4 text-center mb-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-4 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-[11px] font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-400">
              {rankedJobs.length} open roles
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05] mb-4 text-slate-900 dark:text-white">
            Find your next{" "}
            <span className="text-blue-600 dark:text-blue-500">
              mission
            </span>
          </h1>

          <p className="text-base text-muted-foreground leading-relaxed max-w-xl mx-auto font-semibold">
            Discover roles at the world&apos;s most innovative startups.
            Work on problems that matter — and earn real equity.
          </p>
        </div>

        {/* ── Dashboard ─────────────────────────────────────── */}
        <JobsDashboardClient
          initialJobs={rankedJobs}
          allTags={allTags}
          isAuthenticated={!!currentUser}
          currentUserProfile={profile}
          initialBookmarkedIds={bookmarks}
        />
      </main>

      <Footer />
    </div>
  );
}
