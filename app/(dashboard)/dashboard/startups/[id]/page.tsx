import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Globe, MapPin, Users, Calendar, Briefcase, ExternalLink, Play, Sparkles, Trophy, ArrowUpRight } from "lucide-react";
import { getStartupById } from "@/lib/queries/startup.queries";
import { getJobsByStartup } from "@/lib/queries/job.queries";
import { Badge } from "@/components/shared/Badge";
import { Avatar } from "@/components/shared/Avatar";
import { formatDate } from "@/lib/utils/helpers";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { platformIntelligenceService, profileRepository } from "@/src/config/dependencies";
import { StartupSynergyWidget } from "@/components/startups/StartupSynergyWidget";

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

  // Curated Mock Milestones for execution velocity visual storytelling
  const milestones = [
    { title: "Alpha V1 Launch", date: "Jan 2026", status: "completed", desc: "Successfully deployed basic sandbox framework." },
    { title: "First 100 Builders Joined", date: "Mar 2026", status: "completed", desc: "Crossed double-digit daily active team usage." },
    { title: "Supabase Hooks Integration", date: "May 2026", status: "active", desc: "Calibrating real-time socket synchronizations." },
    { title: "Seed Round Alignment", date: "Sep 2026", status: "planned", desc: "Unlocking institutional builder capital pipeline." }
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 animate-rise-in text-left">
      
      {/* 1. Brand Showcase Header Card */}
      <div className="premium-glass-card rounded-[2rem] p-6 sm:p-8 relative overflow-hidden mb-6">
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/[0.03] blur-[80px] rounded-full pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center gap-6 relative z-10">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[1.5rem] border border-white/5 bg-zinc-950 flex items-center justify-center">
            {startup.logo_url ? (
              <Image src={startup.logo_url} alt={startup.name} fill className="object-cover" sizes="96px" />
            ) : (
              <span className="text-3xl font-black bg-gradient-to-br from-blue-400 to-indigo-500 bg-clip-text text-transparent">
                {startup.name[0]}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {startup.name}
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

          {/* Sprints & Shipping Roadmap */}
          <div className="premium-glass-card rounded-[2rem] p-6 text-left">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-lg font-black text-white tracking-tight flex items-center gap-2">
                <Trophy className="h-4.5 w-4.5 text-amber-500" /> Traction Roadmap
              </h2>
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                Live Velocity
              </span>
            </div>
            
            <div className="relative border-l border-zinc-800 ml-3.5 pl-6 space-y-6">
              {milestones.map((m, idx) => (
                <div key={idx} className="relative group text-left">
                  {/* Status Indicator nodes */}
                  <span className={`absolute -left-[31px] top-1 h-3.5 w-3.5 rounded-full border-2 border-zinc-950 transition-all ${
                    m.status === "completed"
                      ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                      : m.status === "active"
                      ? "bg-blue-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                      : "bg-zinc-800"
                  }`} />
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-500">
                      {m.date}
                    </span>
                    <h4 className="font-bold text-white text-sm mt-0.5 group-hover:text-blue-400 transition-colors">
                      {m.title}
                    </h4>
                    <p className="text-xs text-zinc-500 mt-1 font-semibold leading-relaxed">
                      {m.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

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
