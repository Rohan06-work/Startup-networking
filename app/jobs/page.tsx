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
    search: params.search || (params as any).query || (params as any).q || undefined,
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
    <div className="relative flex min-h-screen flex-col bg-background">

      <Navbar />

      <main className="relative z-10 flex-1 pb-20 pt-28">
        <header className="mx-auto mb-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              {rankedJobs.length} open roles
            </span>
          </div>

            <h1 className="font-display text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              Find a role worth building for.
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Explore transparent startup roles with salary, equity, and the context you need to choose well.
            </p>
          </div>
        </header>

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
