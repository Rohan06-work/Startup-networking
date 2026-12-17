import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Globe, MapPin, Users, Calendar, Briefcase, ExternalLink, Play, Sparkles, Trophy, ArrowUpRight, BadgeCheck } from "lucide-react";
import { getStartupById } from "@/lib/queries/startup.queries";
import { getJobsByStartup } from "@/lib/queries/job.queries";
import { getStartupBuildLogs } from "@/lib/queries/growth.queries";
import { Badge } from "@/components/shared/Badge";
import { Avatar } from "@/components/shared/Avatar";
import { formatDate, cleanImageSrc } from "@/lib/utils/helpers";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { platformIntelligenceService, profileRepository, launchRepository } from "@/src/config/dependencies";
import { StartupDashboardTabs } from "@/components/startups/StartupDashboardTabs";
import { StartupHeaderMenu } from "@/components/startups/StartupHeaderMenu";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const startup = await getStartupById(id);
  if (!startup) return { title: "Not Found" };
  return { title: startup.name, description: startup.tagline ?? startup.description?.slice(0, 160) };
}

export default async function StartupDetailPage({ params }: Props) {
  const { id } = await params;
  const startup = await getStartupById(id);
  if (!startup) notFound();

  const jobs = await getJobsByStartup(startup.id);

  const cleanedLogo = startup.logo_url ? cleanImageSrc(startup.logo_url) : null;
  const cleanedBanner = startup.banner_url ? cleanImageSrc(startup.banner_url) : null;

  const currentUser = await getCurrentUser();
  const currentUserProfile = currentUser ? await profileRepository.getFounderDetails(currentUser.id) : null;

  let matchResult = null;
  if (currentUserProfile) {
    const userSignal = {
      id: currentUserProfile.id,
      role: currentUserProfile.role as any,
      bio: currentUserProfile.bio,
      location: currentUserProfile.location,
      open_to_connect: currentUserProfile.open_to_connect,
      tags: currentUserProfile.tags?.map((t: any) => t.name) || [],
    };
    const startupSignal = {
      id: startup.id,
      name: startup.name,
      tagline: startup.tagline,
      description: startup.description,
      industry: startup.industry,
      stage: startup.stage as any,
      location: "Remote",
      tags: startup.tags?.map((t: any) => t.name) || [],
      open_jobs_count: jobs.length,
      member_count: startup.member_count ?? 1,
    };
    matchResult = platformIntelligenceService.scoreStartupMatch(userSignal, startupSignal);
  }

  const STAGE_LABELS: Record<string, string> = { 
    idea: "Idea Stage", 
    "pre-seed": "Pre-seed", 
    seed: "Seed Align", 
    "series-a": "Series A", 
    "series-b": "Series B", 
    growth: "Growth Stage" 
  };

  const milestones = await launchRepository.getMilestones(startup.id);
  const isOwner = currentUser?.id === startup.owner_id;
  const buildLogs = await getStartupBuildLogs(startup.id);


  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 animate-rise-in text-left">
      
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground dark:text-zinc-500 uppercase tracking-wider mb-5">
        <Link href="/dashboard" className="hover:text-slate-700 dark:hover:text-zinc-300 transition-colors">Dashboard</Link>
        <span>/</span>
        <Link href="/dashboard/startups" className="hover:text-slate-700 dark:hover:text-zinc-300 transition-colors">Startups</Link>
        <span>/</span>
        <span className="text-slate-900 dark:text-white truncate max-w-[200px]">{startup.name}</span>
      </div>

      {/* 1. Brand Showcase Header Card */}
      <div className="premium-glass-card rounded-[2rem] relative overflow-hidden mb-6">
        {/* Banner Area */}
        <div className="relative h-44 w-full bg-card dark:bg-zinc-950 border-b border-white/5 overflow-hidden">
          {cleanedBanner ? (
            <Image
              src={cleanedBanner}
              alt={`${startup.name} Banner`}
              fill
              className="object-cover"
              priority
              unoptimized={cleanedBanner.startsWith("data:")}
            />
          ) : (
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.05)_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-30" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          
          {/* Cohort Ribbon Badge */}
          <div className="absolute top-4 left-4 z-20">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/60 backdrop-blur-md text-amber-600 dark:text-amber-400 border border-amber-500/30 shadow-lg">
              <Trophy className="h-3 w-3 text-amber-600 dark:text-amber-400" />
              StartupSync W26 Cohort
            </div>
          </div>

          {/* 3-Dot Options Menu */}
          <div className="absolute top-4 right-4 z-20">
            <StartupHeaderMenu
              startupId={startup.id}
              startupName={startup.name}
              isOwner={isOwner}
            />
          </div>
        </div>

        <div className="p-6 sm:p-8 pt-0 -mt-10 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end gap-6">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[1.5rem] border-2 border-zinc-900 bg-card dark:bg-zinc-950 flex items-center justify-center shadow-2xl">
              {cleanedLogo ? (
                <Image
                  src={cleanedLogo}
                  alt={startup.name}
                  fill
                  className="object-cover"
                  sizes="96px"
                  unoptimized={cleanedLogo.startsWith("data:")}
                />
              ) : (
                <span className="text-3xl font-black bg-gradient-to-br from-blue-400 to-indigo-500 bg-clip-text text-transparent">
                  {startup.name[0]}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0 md:pb-1">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
                    {startup.name}
                    {startup.owner?.verification_status === "trusted" && (
                      <BadgeCheck className="h-6 w-6 text-emerald-500 fill-emerald-500/10 shrink-0" />
                    )}
                  </h1>
                  {startup.tagline && (
                    <p className="mt-1 text-sm text-zinc-400 font-semibold leading-relaxed">
                      {startup.tagline}
                    </p>
                  )}
                </div>
              <div className="flex items-center gap-2 flex-wrap">
                {startup.stage && (
                  <span className="rounded-full bg-blue-500/10 border border-blue-500/25 px-3 py-1 text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                    {STAGE_LABELS[startup.stage] ?? startup.stage}
                  </span>
                )}
                <span className="rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                  Batch Verified
                </span>
              </div>
            </div>
            
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-zinc-500 uppercase tracking-wide">
              {isOwner && (
                <Link
                  href={`/dashboard/startups/${startup.id}/edit`}
                  className="flex items-center gap-1.5 rounded-md bg-indigo-600 px-2.5 py-1 text-white font-bold border border-indigo-500/25 hover:bg-indigo-700 transition-all shadow-sm"
                >
                  Edit Startup
                </Link>
              )}
              {startup.industry && (
                <span className="flex items-center gap-1.5 rounded-md bg-card/80 dark:bg-zinc-900 px-2.5 py-1 text-zinc-400 border border-white/5">
                  <Briefcase className="h-3.5 w-3.5" /> {startup.industry}
                </span>
              )}
              {startup.team_size && (
                <span className="flex items-center gap-1.5 rounded-md bg-card/80 dark:bg-zinc-900 px-2.5 py-1 text-zinc-400 border border-white/5">
                  <Users className="h-3.5 w-3.5" /> {startup.team_size} Shippers
                </span>
              )}
              {startup.website && (
                <a 
                  href={startup.website} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center gap-1.5 rounded-md bg-card/80 dark:bg-zinc-900 px-2.5 py-1 text-blue-600 dark:text-blue-400 border border-blue-500/15 hover:bg-blue-500/5 transition-all"
                >
                  <Globe className="h-3.5 w-3.5" /> Launch Site <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <span className="flex items-center gap-1.5 text-zinc-600 font-semibold lowercase">
                <Calendar className="h-3.5 w-3.5 text-zinc-700" /> joined {formatDate(startup.created_at)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* 2. Interactive Startup Dashboard Tabs */}
      <StartupDashboardTabs
        startup={startup}
        jobs={jobs}
        milestones={milestones}
        isOwner={isOwner}
        matchResult={matchResult}
        currentUserProfile={currentUserProfile}
        buildLogs={buildLogs}
      />

    </div>
  );
}
