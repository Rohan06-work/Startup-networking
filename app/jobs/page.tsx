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

export default async function JobsPage() {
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

  // Fetch initial batch of jobs (limit 100 to allow smooth client-side filtering)
  const { data: jobs } = await jobRepository.getJobs({
    limit: 100,
  });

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

      const matchResult = platformIntelligenceService.scoreJobMatch(userSignal, jobSignal);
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
      {/* Ambient backgrounds */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 inset-x-0 h-[600px] bg-gradient-to-b from-cyan-50/60 via-blue-50/20 to-transparent dark:from-cyan-950/20 dark:via-blue-950/5 dark:to-transparent" />
        <div className="absolute -top-40 right-0 h-[700px] w-[700px] rounded-full bg-cyan-400/10 blur-[150px] dark:bg-cyan-500/8" />
        <div className="absolute top-60 -left-40 h-[500px] w-[500px] rounded-full bg-blue-400/8 blur-[130px]" />
      </div>

      <Navbar />

      <main className="flex-1 pt-28 pb-24 relative z-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.05] mb-4 text-slate-900 dark:text-white">
            Find your next{" "}
            <span className="bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
              mission
            </span>
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed max-w-xl mx-auto font-semibold">
            Discover roles at the world's most innovative startups. Work on problems that matter — and earn real equity.
          </p>
        </div>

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
