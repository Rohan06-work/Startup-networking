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
        <div className="max-w-md rounded-3xl border border-white/40 bg-white/30 p-10 text-center backdrop-blur-2xl dark:border-border/50 dark:bg-card/30">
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
      {/* ── Breadcrumbs ─────────────────────────── */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-muted-foreground mb-4">
        <Link href="/dashboard" className="hover:text-foreground transition-colors">
          Dashboard
        </Link>
        <span className="text-muted-foreground/40">/</span>
        <span className="text-foreground font-bold">Recruiting &amp; Evaluation Center</span>
      </nav>

      {/* ── Kicker Header (Techstars / YC Committee Style) ── */}
      <div className="mb-8 rounded-3xl border border-border/80 bg-card/85 p-6 sm:p-8 shadow-soft backdrop-blur-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-indigo-500/10 via-purple-500/5 to-transparent blur-3xl pointer-events-none -z-10" />
        
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div>
            <div className="flex flex-wrap gap-2 items-center mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-[10px] uppercase tracking-widest font-black text-indigo-700 dark:text-indigo-400">
                <Target className="h-3.5 w-3.5 text-indigo-500" />
                Founder Selection Committee
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-muted-foreground bg-muted/40 px-2.5 py-0.5 rounded-full">
                {activeJobs.length} active open role{activeJobs.length === 1 ? "" : "s"}
              </span>
            </div>
            <h1 className="font-display font-black text-foreground text-3xl tracking-tight sm:text-4xl">
              Applicant Review &amp; Evaluation
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground font-medium max-w-xl leading-relaxed">
              Screen talent, score technical proof-of-work, review custom questionnaire responses, and fast-track top candidates.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link 
              href="/dashboard/jobs/new" 
              className="flex h-10 items-center gap-2 rounded-full bg-primary hover:bg-primary/90 px-5 text-xs font-bold text-primary-foreground shadow-xs transition-all hover:scale-102"
            >
              <Plus className="h-4 w-4" /> Post New Role
            </Link>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-border/80 mb-8 gap-2">
        <Link
          href="/dashboard/recruiting?tab=pipeline"
          className={cn(
            "px-4 py-3 border-b-2 text-xs font-bold transition-all flex items-center gap-2",
            activeTab === "pipeline"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <Layers className="h-4 w-4" />
          Hiring Kanban Pipeline
        </Link>
        <Link
          href="/dashboard/recruiting?tab=applications"
          className={cn(
            "px-4 py-3 border-b-2 text-xs font-bold transition-all flex items-center gap-2",
            activeTab === "applications"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <ClipboardList className="h-4 w-4" />
          Direct Applications
          {pendingApplications.length > 0 && (
            <span className="bg-primary text-primary-foreground rounded-full text-[10px] px-2 py-0.5 font-black">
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
