import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Calendar, Globe, Linkedin, MapPin, Twitter, Users, Briefcase, Sparkles, Orbit, Handshake, ArrowLeft, ArrowUpRight, Flame, Trophy, Award, Zap } from "lucide-react";
import { getConnectionStatus, getProfileByUsername, getFollowStatus } from "@/lib/queries/founder.queries";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { ConnectButton } from "./connect-button";
import { FollowButton } from "./follow-button";
import { SynergyWidget } from "@/components/founders/SynergyWidget";
import { platformIntelligenceService, profileRepository } from "@/src/config/dependencies";
import { createClient } from "@/lib/supabase/server";

interface Props { params: Promise<{ username: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const profile = await getProfileByUsername(username);
  if (!profile) return { title: "Not Found" };
  return { title: `${profile.full_name ?? username} | StartupSync` };
}

export default async function FounderProfilePage({ params }: Props) {
  const { username } = await params;
  const founder = await getProfileByUsername(username);
  if (!founder) notFound();

  const currentUser = await getCurrentUser();
  const isOwnProfile = currentUser?.id === founder.id;
  
  const connectionStatus =
    !isOwnProfile && currentUser?.id
      ? await getConnectionStatus(currentUser.id, founder.id)
      : "none";
      
  const isFollowing =
    !isOwnProfile && currentUser?.id
      ? await getFollowStatus(currentUser.id, founder.id)
      : false;

  const joinedAt = founder.created_at
    ? new Date(founder.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const normalizedStartups = ((founder as any).startups ?? [])
    .map((item: any) => item?.startup ?? item)
    .filter((startup: any) => startup?.id && startup?.name);

  const connectionLabel =
    connectionStatus === "accepted"
      ? "Connected Partner"
      : connectionStatus === "pending"
      ? "Connection Pending"
      : connectionStatus === "blocked"
      ? "Unavailable"
      : null;

  // Retrieve Founder Credibility Metrics from Supabase
  const supabase = (await createClient()) as any;
  const { data: scoreData } = await supabase
    .from("founder_scores")
    .select("*")
    .eq("profile_id", founder.id)
    .maybeSingle();

  // Compute synergy score if viewing another builder's profile
  let matchResult = null;
  const currentUserProfile = currentUser ? await profileRepository.getFounderDetails(currentUser.id) : null;
  
  if (currentUserProfile && !isOwnProfile) {
    const userSignal = {
      id: currentUserProfile.id,
      role: currentUserProfile.role as any,
      bio: currentUserProfile.bio,
      location: currentUserProfile.location,
      open_to_connect: currentUserProfile.open_to_connect,
      tags: currentUserProfile.tags?.map((t: any) => t.name) || [],
    };
    const founderSignal = {
      id: founder.id,
      role: founder.role as any,
      bio: founder.bio,
      location: founder.location,
      open_to_connect: founder.open_to_connect,
      tags: founder.tags?.map((t: any) => t.name) || [],
    };
    matchResult = platformIntelligenceService.scoreFounderMatch(userSignal, founderSignal);
  }

  // Setup dynamic mockup Ship Heatmap representing execution velocity consistency
  const heatmapDays = [
    { active: true, count: 2 }, { active: true, count: 4 }, { active: false, count: 0 }, { active: true, count: 1 },
    { active: true, count: 3 }, { active: true, count: 2 }, { active: true, count: 5 }, { active: false, count: 0 },
    { active: true, count: 1 }, { active: true, count: 2 }, { active: true, count: 4 }, { active: true, count: 3 },
    { active: true, count: 2 }, { active: true, count: 1 }, { active: false, count: 0 }, { active: true, count: 2 }
  ];

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      {/* Back navigation */}
      <Link
        href="/dashboard/founders"
        className="group mb-6 inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-muted-foreground hover:text-indigo-650 dark:hover:text-indigo-400 transition-colors"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        Back to Ecosystem
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main profile section (2 cols on large screen) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 1. Glassmorphic Core Header Card */}
          <div className="premium-glass-card rounded-[2.5rem] relative overflow-hidden shadow-sovereign">
            {/* Header banner background */}
            <div className="h-36 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-pink-500/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none" />
            </div>

            {/* Profile info block */}
            <div className="relative px-6 pb-6 pt-0">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between -mt-16 sm:-mt-12 gap-4 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                  <div className="relative rounded-2xl p-1.5 bg-zinc-950 inline-block shadow-md border border-white/5">
                    <Avatar
                      src={founder.avatar_url}
                      name={founder.full_name}
                      size="xl"
                      className="rounded-xl border border-white/5"
                    />
                  </div>
                  <div className="pt-2 text-left">
                    <h1 className="font-display font-black text-white text-2xl leading-none flex items-center gap-2 flex-wrap">
                      {founder.full_name ?? founder.username}
                      {founder.open_to_connect && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[9px] font-black text-emerald-400 uppercase tracking-widest animate-pulse">
                          🟢 Open to Connect
                        </span>
                      )}
                    </h1>
                    <p className="text-sm font-semibold text-zinc-500 mt-1.5">@{founder.username}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!isOwnProfile && currentUser && (
                    <>
                      <ConnectButton founderId={founder.id} initialConnectionStatus={connectionStatus} />
                      <FollowButton founderId={founder.id} initialIsFollowing={isFollowing} />
                    </>
                  )}
                  {isOwnProfile && (
                    <Link
                      href="/dashboard/settings"
                      className="rounded-xl border border-white/5 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-zinc-300 hover:bg-zinc-900 transition-all shadow-sm bg-zinc-900/40"
                    >
                      Edit profile
                    </Link>
                  )}
                </div>
              </div>

              {/* Dynamic Connection badge */}
              {!isOwnProfile && currentUser && connectionLabel && (
                <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-400">
                  <Orbit className="h-3.5 w-3.5 signal-pulse text-indigo-400" />
                  {connectionLabel}
                </div>
              )}

              {/* Details & Location Row */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-zinc-400 border-y border-white/5 py-4 mb-6">
                {founder.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-indigo-500" />
                    {founder.location}
                  </span>
                )}
                {joinedAt && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-zinc-500" />
                    Joined {joinedAt}
                  </span>
                )}
                {scoreData?.build_streak_days > 0 && (
                  <span className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded text-amber-400">
                    <Flame className="h-4 w-4" /> {scoreData.build_streak_days} Day Streak
                  </span>
                )}
              </div>

              {/* Social Channels */}
              <div className="flex gap-2">
                {founder.linkedin_url && (
                  <a
                    href={founder.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/5 text-zinc-400 hover:text-indigo-400 hover:bg-zinc-900 transition-all shadow-sm bg-zinc-950/40"
                  >
                    <Linkedin className="h-4.5 w-4.5" />
                  </a>
                )}
                {founder.twitter_handle && (
                  <a
                    href={`https://x.com/${founder.twitter_handle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/5 text-zinc-400 hover:text-indigo-400 hover:bg-zinc-900 transition-all shadow-sm bg-zinc-950/40"
                  >
                    <Twitter className="h-4.5 w-4.5" />
                  </a>
                )}
                {founder.website && (
                  <a
                    href={founder.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/5 text-zinc-400 hover:text-indigo-400 hover:bg-zinc-900 transition-all shadow-sm bg-zinc-950/40"
                  >
                    <Globe className="h-4.5 w-4.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* 2. Interactive Execution Velocity Grid */}
          <div className="rounded-3xl border border-white/50 bg-white/40 p-6 sm:p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-zinc-800/50 dark:bg-zinc-900/40 relative overflow-hidden group">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-display text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                <Flame className="h-6 w-6 text-orange-500" /> Execution Velocity
              </h2>
              <span className="flex items-center gap-1.5 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 text-xs font-black uppercase tracking-wider text-orange-600 dark:text-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.15)]">
                Active Streak: 12 Days
              </span>
            </div>
            <div className="rounded-2xl border border-slate-200/50 bg-white/30 p-6 backdrop-blur-xl dark:border-zinc-800/50 dark:bg-zinc-900/30">
              <div className="grid grid-cols-8 gap-2.5 sm:grid-cols-16">
                {heatmapDays.map((day, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "group relative h-10 rounded-md border transition-all duration-300 cursor-crosshair",
                      day.active
                        ? day.count >= 4
                          ? "border-indigo-400/50 bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)] hover:scale-125 hover:z-10 hover:shadow-[0_0_25px_rgba(99,102,241,0.8)]"
                          : "border-indigo-400/40 bg-indigo-400/80 hover:scale-110 hover:z-10 hover:bg-indigo-400 hover:shadow-[0_0_15px_rgba(99,102,241,0.4)]"
                        : "border-slate-200/80 bg-slate-100/60 dark:border-zinc-800/80 dark:bg-zinc-800/40 hover:bg-slate-200 dark:hover:bg-zinc-700"
                    )}
                    title={`${day.count} updates shipped`}
                  >
                    {/* Tooltip on hover */}
                    <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-2 text-[11px] font-bold tracking-wide text-white opacity-0 transition-opacity group-hover:opacity-100 dark:bg-white dark:text-slate-900 whitespace-nowrap shadow-xl">
                      {day.count} updates
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Professional Brief */}
          <div className="premium-glass-card rounded-[2.5rem] p-6 text-left">
            <h2 className="font-display font-black text-white text-lg mb-4">
              Founder Narrative
            </h2>
            <p className="text-sm leading-relaxed text-zinc-400 whitespace-pre-wrap font-medium">
              {founder.bio || "This builder has not documented a dynamic narrative yet."}
            </p>
          </div>

          {/* Competency Stack tags */}
          {founder.tags && founder.tags.length > 0 && (
            <div className="premium-glass-card rounded-[2.5rem] p-6 text-left">
              <h2 className="font-display font-black text-white text-lg mb-4">
                Expertise & Tools
              </h2>
              <div className="flex flex-wrap gap-2">
                {founder.tags.map((t: any) => (
                  <Badge
                    key={t.id}
                    variant="outline"
                    className="px-3.5 py-1.5 bg-zinc-950/20 border-white/5 font-extrabold hover:border-blue-500/25 transition-all text-xs text-zinc-300 rounded-lg"
                  >
                    {t.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Affiliated Ventures */}
          {normalizedStartups.length > 0 && (
            <div className="premium-glass-card rounded-[2.5rem] p-6 text-left">
              <h2 className="font-display font-black text-white text-lg mb-4 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-indigo-500" />
                Affiliated Ventures
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {normalizedStartups.map((startup: any) => (
                  <Link
                    key={startup.id}
                    href={`/dashboard/startups/${startup.slug ?? startup.id}`}
                    className="group relative overflow-hidden rounded-2xl border border-white/5 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/20 bg-zinc-950/20 hover:shadow-sovereign"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-black text-white group-hover:text-blue-400 transition-colors">
                          {startup.name}
                        </h4>
                        <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500 mt-1.5 font-display">
                          {startup.stage || "Pre-Seed"} stage
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-zinc-500 group-hover:text-blue-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Synergy & Credibility Score Gauge */}
        <div className="space-y-6">
          
          {/* Synergy Widget for matches */}
          {matchResult && currentUserProfile && (
            <SynergyWidget
              score={matchResult.score}
              reasons={matchResult.reasons}
              userRole={currentUserProfile.role}
              otherRole={founder.role}
              userTags={currentUserProfile.tags?.map((t: any) => t.name) || []}
              otherTags={founder.tags?.map((t: any) => t.name) || []}
              userLocation={currentUserProfile.location}
              otherLocation={founder.location}
              otherOpenToConnect={founder.open_to_connect}
            />
          )}

          {/* 3. Glowing Founder OS Credibility Gauge */}
          <div className="premium-glass-card rounded-[2.5rem] p-6 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-36 h-36 bg-blue-500/[0.02] blur-[80px] rounded-full pointer-events-none" />
            <h3 className="font-display font-black text-white text-xs mb-6 uppercase tracking-widest text-zinc-500 flex items-center gap-1.5">
              <Award className="h-4 w-4 text-blue-400" /> Credibility Score
            </h3>
            
            {/* Main Score radial display */}
            <div className="flex flex-col items-center justify-center text-center pb-6 border-b border-white/5">
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-blue-500/25 bg-zinc-950/60 shadow-[0_0_30px_rgba(37,99,235,0.06)]">
                <span className="absolute h-full w-full rounded-full border border-dashed border-zinc-800 animate-spin-slow" />
                <span className="font-display text-3xl font-black text-white tracking-tight">
                  {scoreData?.score ? Math.round(scoreData.score) : 42}
                </span>
              </div>
              <p className="text-xs font-black text-blue-400 uppercase tracking-widest mt-4">
                {scoreData?.rank_label ? `${scoreData.rank_label} builder` : "Ecosystem Shipper"}
              </p>
            </div>

            {/* Credibility sub-metrics breakdown list */}
            <div className="mt-6 space-y-4 text-xs font-bold text-zinc-400">
              <div className="flex justify-between items-center py-1.5 border-b border-white/5">
                <span className="flex items-center gap-1.5"><Flame className="h-4 w-4 text-amber-500" /> Build Streak</span>
                <span className="text-white font-mono">{scoreData?.build_streak_days ?? 0} days</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-white/5">
                <span className="flex items-center gap-1.5"><Zap className="h-4 w-4 text-blue-400" /> Shipped Launches</span>
                <span className="text-white font-mono">{scoreData?.launches_count ?? 0} releases</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-white/5">
                <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-indigo-400" /> Collaborations</span>
                <span className="text-white font-mono">{scoreData?.collaborations_count ?? 0} projects</span>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="flex items-center gap-1.5"><Trophy className="h-4 w-4 text-violet-400" /> OS Points</span>
                <span className="text-white font-mono">{scoreData?.open_source_points ?? 0} pts</span>
              </div>
            </div>
          </div>

          {/* Quick Snapshot Details */}
          <div className="premium-glass-card rounded-[2.5rem] p-6 text-left">
            <h3 className="font-display font-black text-zinc-500 text-xs mb-4 uppercase tracking-widest">
              Quick Snapshot
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-xs text-zinc-500 font-semibold">Primary Role</span>
                <span className="text-xs font-black uppercase text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
                  {founder.role ?? "founder"}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-xs text-zinc-550 font-semibold">Ventures Built</span>
                <span className="text-sm font-bold text-white">
                  {normalizedStartups.length}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs text-zinc-550 font-semibold">Status</span>
                <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                  founder.open_to_connect 
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                    : "bg-zinc-800 text-zinc-500 border-white/5"
                }`}>
                  {founder.open_to_connect ? "Active Catalyst" : "Stealth"}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
