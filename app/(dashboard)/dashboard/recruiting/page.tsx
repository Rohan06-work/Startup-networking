import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { profileRepository } from "@/src/config/dependencies";
import { createClient } from "@/lib/supabase/server";
import { HiringKanban } from "@/components/recruiting/HiringKanban";
import { IncomingApplications } from "@/components/recruiting/IncomingApplications";
import { scoreApplications } from "@/lib/actions/recruiting.actions";
import { Target, AlertCircle, Plus, ClipboardList, Layers } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils/helpers";

export default async function RecruitingPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const params = searchParams ? await searchParams : undefined;
  const activeTab = params?.tab || "pipeline";

  const profile = await profileRepository.getFounderDetails(user.id);
  const supabase = await createClient();

  // Get user's startups
  const { data: startups } = await supabase
    .from("startups")
    .select("*, jobs(*)")
    .eq("owner_id", user.id);

  if (!startups || startups.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center p-8">
        <div className="max-w-md rounded-3xl border border-white/40 bg-white/30 p-10 text-center backdrop-blur-2xl dark:border-zinc-800/50 dark:bg-zinc-900/30">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <AlertCircle className="h-8 w-8" />
          </div>
          <h2 className="mt-6 font-display text-2xl font-black text-slate-900 dark:text-white">No Startups Found</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-zinc-400">
            You need to create a startup profile before you can manage your hiring pipeline.
          </p>
          <Link
            href="/dashboard/startups/new"
            className="mt-8 flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 font-bold text-white transition-all hover:bg-indigo-700 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/25"
          >
            <Plus className="h-4 w-4" />
            Create Startup
          </Link>
        </div>
      </div>
    );
  }

  const startupIds = startups.map((s) => s.id);
  const jobIds = startups.flatMap((s) => s.jobs || []).map((j) => j.id);

  // Get pipeline candidates for these startups
  const { data: pipelineData } = await (supabase as any)
    .from("candidate_pipeline")
    .select(`
      *,
      candidate:profiles(*),
      job:jobs(*)
    `)
    .in("startup_id", startupIds)
    .order("created_at", { ascending: false });

  // Get pending applications with full tags and founder scores
  let pendingApplications: any[] = [];
  if (jobIds.length > 0) {
    const { data: apps } = await (supabase as any)
      .from("applications")
      .select(`
        *,
        applicant:profiles(
          *,
          profile_tags(tags(name)),
          founder_scores(
            score, rank_label, build_streak_days, launches_count, 
            successful_hires_count, endorsements_count, collaborations_count, open_source_points
          )
        ),
        job:jobs(
          *,
          job_tags(tags(name))
        )
      `)
      .in("job_id", jobIds)
      .eq("status", "pending")
      .order("created_at", { ascending: false });
    
    pendingApplications = await scoreApplications(apps || []);
  }

  const activeJobs = startups.flatMap((s) => s.jobs).filter((j) => j.status === "open");

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      {/* Kicker Header */}
      <div className="mb-8 rounded-3xl border border-white/50 bg-white/40 dark:border-zinc-800/50 dark:bg-zinc-900/40 p-6 sm:p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-indigo-500/5 to-transparent dark:from-indigo-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
        
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-[10px] uppercase tracking-widest font-black text-indigo-700 dark:text-indigo-400">
              <Target className="h-3.5 w-3.5 text-indigo-500" />
              Founder Hiring Room
            </span>
            <h1 className="font-display font-black text-slate-900 dark:text-white text-3xl tracking-tight sm:text-4xl">
              Hiring & Sourcing Center
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-semibold max-w-xl leading-relaxed">
              Track candidate pipelines, shortlist direct applicants, compile AI insights, and launch tailored outreach.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link 
              href="/dashboard/jobs/new" 
              className="flex h-12 items-center gap-2 rounded-xl bg-slate-900 dark:bg-white px-6 font-black text-white dark:text-slate-900 transition-all hover:scale-105"
            >
              <Plus className="h-4 w-4" /> Post New Role
            </Link>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-200/50 dark:border-zinc-800/50 mb-8 gap-2">
        <Link
          href="/dashboard/recruiting?tab=pipeline"
          className={cn(
            "px-5 py-3 border-b-2 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2",
            activeTab === "pipeline"
              ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-zinc-300"
          )}
        >
          <Layers className="h-4 w-4" />
          Hiring Kanban
        </Link>
        <Link
          href="/dashboard/recruiting?tab=applications"
          className={cn(
            "px-5 py-3 border-b-2 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2",
            activeTab === "applications"
              ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-zinc-300"
          )}
        >
          <ClipboardList className="h-4 w-4" />
          Direct Applications
          {pendingApplications.length > 0 && (
            <span className="bg-indigo-600 text-white rounded-full text-[9px] px-2 py-0.5 font-black animate-pulse">
              {pendingApplications.length}
            </span>
          )}
        </Link>
      </div>

      {activeTab === "pipeline" ? (
        <HiringKanban 
          startups={startups} 
          activeJobs={activeJobs}
          initialPipeline={pipelineData || []} 
          currentUserId={user.id}
        />
      ) : (
        <IncomingApplications
          initialApplications={pendingApplications}
          startups={startups}
        />
      )}
    </div>
  );
}
