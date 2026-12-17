import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Clock, Banknote, ArrowLeft, Orbit, ArrowUpRight, Award, HelpCircle } from "lucide-react";
import { getJobById, getUserApplication } from "@/lib/queries/job.queries";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { Badge } from "@/components/shared/Badge";
import { formatSalary, formatEquity, formatDate, cleanImageSrc } from "@/lib/utils/helpers";
import { ApplicationFormClient } from "./application-form";
import { JobSynergyWidget } from "@/components/jobs/JobSynergyWidget";
import { platformIntelligenceService, profileRepository } from "@/src/config/dependencies";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const job = await getJobById(id);
  if (!job) return { title: "Not Found" };
  return { title: `${job.title} at ${job.startup?.name} | Career Synergy` };
}

export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;
  const job = await getJobById(id);
  if (!job) notFound();

  const user = await getCurrentUser();
  const existingApp = user ? await getUserApplication(id, user.id) : null;
  const salary = formatSalary(job.salary_min, job.salary_max, job.location);
  const equity = formatEquity(job.equity_min, job.equity_max);

  // Compute job synergy score if user is logged in
  let matchResult = null;
  const currentUserProfile = user ? await profileRepository.getFounderDetails(user.id) : null;

  if (currentUserProfile) {
    const userSignal = {
      id: currentUserProfile.id,
      role: currentUserProfile.role as any,
      bio: currentUserProfile.bio,
      location: currentUserProfile.location,
      open_to_connect: currentUserProfile.open_to_connect,
      tags: currentUserProfile.tags?.map((t: any) => t.name) || [],
      preferredSalaryMin: (currentUserProfile as any).preferred_salary_min || null,
      remotePreference: (currentUserProfile as any).remote_preference || 'any',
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
    matchResult = platformIntelligenceService.scoreJobMatch(userSignal, jobSignal);
  }

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      {/* Structured Breadcrumbs */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground dark:text-zinc-500 uppercase tracking-wider">
          <Link href="/dashboard" className="hover:text-slate-700 dark:hover:text-zinc-300 transition-colors">Dashboard</Link>
          <span>/</span>
          <Link href="/dashboard/jobs" className="hover:text-slate-700 dark:hover:text-zinc-300 transition-colors">Synergy Jobs</Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white truncate max-w-[200px]">{job.title}</span>
        </div>

        <Link 
          href="/dashboard/jobs" 
          className="group inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
          Back to Jobs
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Job Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/70 backdrop-blur-md dark:border-border/80 dark:bg-card/60 p-6 shadow-lg">
            {/* Soft decorative glow */}
            <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-500/5 blur-3xl rounded-full pointer-events-none" />

            <div className="flex flex-col sm:flex-row sm:items-start gap-5 pb-6 border-b border-slate-100 dark:border-border/80">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200/60 bg-slate-50 dark:border-zinc-800 dark:bg-zinc-800/60 shadow-sm flex items-center justify-center">
                {job.startup?.logo_url ? (
                  <Image 
                    src={cleanImageSrc(job.startup.logo_url)} 
                    alt={job.startup.name} 
                    fill 
                    className="object-cover" 
                    sizes="56px" 
                    unoptimized={cleanImageSrc(job.startup.logo_url).startsWith("data:")}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-lg font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/5">
                    {job.startup?.name?.[0]}
                  </div>
                )}
              </div>

              <div className="flex-1 text-left">
                <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-indigo-500/5 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 border border-indigo-500/10">
                  {job.type.replace("-", " ")}
                </span>
                <h1 className="font-display font-black text-slate-800 dark:text-zinc-100 text-2xl leading-tight">
                  {job.title}
                </h1>
                <Link 
                  href={`/dashboard/startups/${job.startup?.slug ?? job.startup?.id}`} 
                  className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors"
                >
                  {job.startup?.name}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Badges Info Section */}
            <div className="mt-6 flex flex-wrap gap-2">
              {job.is_remote && (
                <Badge variant="success" className="px-3 py-1 font-bold text-xs uppercase tracking-wider bg-emerald-500/10 text-emerald-600 border border-emerald-500/15">
                  Remote
                </Badge>
              )}
              {job.location && !job.is_remote && (
                <Badge variant="outline" className="px-3 py-1 font-bold text-xs bg-slate-50/50 dark:bg-background/80 dark:border-border/80">
                  <MapPin className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
                  {job.location}
                </Badge>
              )}
              {salary !== "Undisclosed" && (
                <Badge variant="outline" className="px-3 py-1 font-bold text-xs bg-slate-50/50 dark:bg-background/80 dark:border-border/80">
                  <Banknote className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
                  {salary}
                </Badge>
              )}
              {equity && (
                <Badge variant="outline" className="px-3 py-1 font-bold text-xs bg-slate-50/50 dark:bg-background/80 dark:border-border/80">
                  <Award className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
                  {equity} Equity
                </Badge>
              )}
            </div>

            <div className="mt-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
              Posted {formatDate(job.created_at)}
            </div>
          </div>

          {/* Job Description details */}
          {job.description && (
            <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-6 backdrop-blur-md dark:border-border/80 dark:bg-card/60 shadow-lg">
              <h2 className="font-display font-black text-slate-800 dark:text-zinc-100 text-lg mb-4">
                Description & Opportunity
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-300 whitespace-pre-wrap font-medium">
                {job.description}
              </p>
            </div>
          )}

          {/* Core Skills Required */}
          {job.tags && job.tags.length > 0 && (
            <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-6 backdrop-blur-md dark:border-border/80 dark:bg-card/60 shadow-lg">
              <h2 className="font-display font-black text-slate-800 dark:text-zinc-100 text-lg mb-4">
                Target Skillsets
              </h2>
              <div className="flex flex-wrap gap-2">
                {job.tags.map((t: any) => (
                  <Badge 
                    key={t.id} 
                    variant="outline" 
                    className="px-3.5 py-1.5 bg-slate-50 dark:bg-background/80 dark:border-zinc-800 font-semibold hover:border-indigo-500/25 transition-all text-xs"
                  >
                    {t.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Application Multi-stepper Section */}
          <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-6 backdrop-blur-md dark:border-border/80 dark:bg-card/60 shadow-lg">
            <h2 className="font-display font-black text-slate-800 dark:text-zinc-100 text-lg mb-4">
              Apply for this Position
            </h2>
            
            {existingApp ? (
              <div className="text-center py-6 bg-slate-50 dark:bg-background/80 rounded-xl border border-slate-100 dark:border-border/50">
                <p className="text-sm font-black text-slate-700 dark:text-zinc-200">You have already applied for this role</p>
                <div className="mt-3 flex items-center justify-center gap-1.5">
                  <span className="text-xs font-semibold text-muted-foreground">Application Status:</span>
                  <Badge variant={(existingApp as any).status === "accepted" ? "success" : (existingApp as any).status === "rejected" ? "danger" : "secondary"} className="text-[10px] font-black uppercase">
                    {(existingApp as any).status}
                  </Badge>
                </div>
              </div>
            ) : user ? (
              <ApplicationFormClient jobId={id} />
            ) : (
              <div className="text-center py-6 bg-slate-50 dark:bg-background/80 rounded-xl border border-slate-100 dark:border-border/50">
                <p className="text-sm font-bold text-muted-foreground">Sign in to unlock interactive applications</p>
                <Link 
                  href={`/login?next=/dashboard/jobs/${id}`} 
                  className="mt-4 inline-flex rounded-xl bg-indigo-600 hover:bg-indigo-700 px-6 py-3 text-xs font-black uppercase tracking-wider text-white shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all duration-200"
                >
                  Authenticate Profile
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Info & Synergy Widget */}
        <div className="space-y-6">
          {matchResult && currentUserProfile && (
            <JobSynergyWidget
              score={matchResult.score}
              reasons={matchResult.reasons}
              userRemotePreference={(currentUserProfile as any).remote_preference || 'any'}
              jobIsRemote={job.is_remote ?? false}
              userLocation={currentUserProfile.location}
              jobLocation={job.location}
              userPreferredSalaryMin={(currentUserProfile as any).preferred_salary_min || null}
              jobSalaryMin={job.salary_min}
              jobSalaryMax={job.salary_max}
            />
          )}

          {/* Quick Snapshot stats */}
          <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-6 backdrop-blur-md dark:border-border/80 dark:bg-card/60 shadow-lg">
            <h3 className="font-display font-black text-slate-800 dark:text-zinc-100 text-sm mb-4 uppercase tracking-wider text-muted-foreground/80">
              Role telemetry
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-border/80">
                <span className="text-xs text-muted-foreground font-semibold">Active applicants</span>
                <span className="text-xs font-black uppercase text-indigo-600 dark:text-indigo-400 bg-indigo-500/5 px-2.5 py-1 rounded-full border border-indigo-500/10">
                  {job.application_count ?? 0} applied
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-border/80">
                <span className="text-xs text-muted-foreground font-semibold">Opening status</span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 px-2.5 py-1 rounded-full border border-emerald-500/10">
                  Actively Recruiting
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs text-muted-foreground font-semibold">Remote preference</span>
                <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                  {job.is_remote ? "100% Distributed" : "Hybrid / Local"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
