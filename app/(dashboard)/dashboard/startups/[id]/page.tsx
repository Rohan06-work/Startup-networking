import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Globe, MapPin, Users, Calendar, Briefcase, ExternalLink, Play, Sparkles, Trophy, ArrowUpRight, BadgeCheck } from "lucide-react";
import { getStartupById } from "@/lib/queries/startup.queries";
import { getJobsByStartup } from "@/lib/queries/job.queries";
import { Badge } from "@/components/shared/Badge";
import { Avatar } from "@/components/shared/Avatar";
import { formatDate, cleanImageSrc } from "@/lib/utils/helpers";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { platformIntelligenceService, profileRepository, launchRepository } from "@/src/config/dependencies";
import { StartupSynergyWidget } from "@/components/startups/StartupSynergyWidget";
import { TractionRoadmap } from "@/components/startups/TractionRoadmap";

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


  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 animate-rise-in text-left">
      
      {/* 1. Brand Showcase Header Card */}
      <div className="premium-glass-card rounded-[2rem] relative overflow-hidden mb-6">
        {/* Banner Area */}
        <div className="relative h-44 w-full bg-zinc-950 border-b border-white/5 overflow-hidden">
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
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
        </div>

        <div className="p-6 sm:p-8 pt-0 -mt-10 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end gap-6">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[1.5rem] border-2 border-zinc-900 bg-zinc-950 flex items-center justify-center shadow-2xl">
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
                  <h1 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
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
              {startup.stage && (
                <span className="rounded-full bg-blue-500/10 border border-blue-500/25 px-3 py-1 text-xs font-black text-blue-400 uppercase tracking-widest">
                  {STAGE_LABELS[startup.stage] ?? startup.stage}
                </span>
              )}
            </div>
            
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-zinc-500 uppercase tracking-wide">
              {isOwner && (
                <Link
                  href={`/dashboard/startups/${startup.id}/edit`}
                  className="flex items-center gap-1.5 rounded-md bg-indigo-600 px-2.5 py-1 text-white border border-indigo-500/25 hover:bg-indigo-700 transition-all shadow-sm"
                >
                  Edit Startup
                </Link>
              )}
              {startup.industry && (
                <span className="flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1 text-zinc-400 border border-white/5">
                  <Briefcase className="h-3.5 w-3.5" /> {startup.industry}
                </span>
              )}
              {startup.team_size && (
                <span className="flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1 text-zinc-400 border border-white/5">
                  <Users className="h-3.5 w-3.5" /> {startup.team_size} Shippers
                </span>
              )}
              {startup.website && (
                <a 
                  href={startup.website} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1 text-blue-400 border border-blue-500/15 hover:bg-blue-500/5 transition-all"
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Storytelling & Roadmap */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 60-Second Demo Showcase */}
          <div className="premium-glass-card rounded-[2rem] p-6 relative overflow-hidden">
            <h2 className="font-display text-lg font-black text-white tracking-tight mb-4 flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-blue-400" /> Interactive Demo Sandbox
            </h2>
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-zinc-950 border border-white/5 group cursor-pointer shadow-sovereign">
              <div className="absolute inset-0 bg-blue-900/10 mix-blend-overlay group-hover:opacity-60 transition-opacity" />
              {/* Pulse Play button overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="absolute h-16 w-16 rounded-full bg-blue-500/20 opacity-75 animate-ping pointer-events-none" />
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-transform duration-300 group-hover:scale-110 active:scale-95">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </div>
              </div>
              <div className="absolute bottom-4 left-4 right-4 text-left p-3 rounded-xl bg-black/40 backdrop-blur-md border border-white/5">
                <p className="text-xs font-black text-white">60s Elevator Walkthrough</p>
                <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Explore our features and live socket configurations.</p>
              </div>
            </div>
          </div>

          {/* About Section */}
          {startup.description && (
            <div className="premium-glass-card rounded-[2rem] p-6 text-left">
              <h2 className="font-display text-lg font-black text-white tracking-tight">Mission & Storytelling</h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400 whitespace-pre-wrap font-medium">
                {startup.description}
              </p>
            </div>
          )}

          <TractionRoadmap
            startupId={startup.id}
            initialMilestones={milestones}
            isOwner={isOwner}
            currentStage={startup.stage}
          />

        </div>

        {/* Right Column: Founder & Open Roles */}
        <div className="space-y-6">
          
          {/* Synergy Match Widget */}
          {matchResult && currentUserProfile && (
            <StartupSynergyWidget
              score={matchResult.score}
              reasons={matchResult.reasons}
              userRole={currentUserProfile.role}
              userTags={currentUserProfile.tags?.map((t: any) => t.name) || []}
              startupTags={startup.tags?.map((t: any) => t.name) || []}
              startupStage={startup.stage}
              startupLocation="Remote"
              userLocation={currentUserProfile.location}
              openJobsCount={jobs.length}
            />
          )}

          {/* Active Founder block */}
          <div className="premium-glass-card rounded-[2rem] p-6 text-left">
            <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Owner Profile</span>
            <div className="mt-4 flex items-center gap-3">
              <Avatar src={startup.owner?.avatar_url} name={startup.owner?.full_name} size="md" className="border border-border-glow" />
              <div>
                <p className="font-bold text-white text-sm">{startup.owner?.full_name}</p>
                <Link 
                  href={`/dashboard/founders/${startup.owner?.username}`} 
                  className="text-xs font-bold text-blue-500 hover:underline transition-colors mt-0.5 block"
                >
                  @{startup.owner?.username}
                </Link>
              </div>
            </div>
          </div>

          {/* Jobs & Open Roles Grid */}
          <div className="premium-glass-card rounded-[2rem] p-6 text-left">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-black text-white tracking-tight">Open Opportunities</h3>
              <span className="rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                {jobs.length} Open
              </span>
            </div>
            
            {jobs.length > 0 ? (
              <div className="space-y-3">
                {jobs.filter((j) => j.status === "open").map((job) => (
                  <Link 
                    key={job.id} 
                    href={`/dashboard/jobs/${job.id}`} 
                    className="group flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 hover:border-blue-500/20 hover:bg-zinc-900/60 transition-all text-left"
                  >
                    <div>
                      <p className="font-bold text-zinc-200 text-sm group-hover:text-blue-400 transition-colors">
                        {job.title}
                      </p>
                      <p className="text-[10px] text-zinc-500 font-semibold mt-1 uppercase tracking-wider">
                        {job.type} · {job.is_remote ? "Remote" : job.location}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-zinc-600 group-hover:text-blue-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-zinc-800 p-6 text-center">
                <p className="text-xs font-bold text-zinc-500">No active hiring announcements</p>
                <p className="text-[10px] text-zinc-600 mt-1">This startup is currently fully staffed.</p>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
