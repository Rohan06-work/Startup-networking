import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Calendar, Briefcase, ArrowLeft, ArrowUpRight, Award } from "lucide-react";
import { getConnectionStatus, getProfileByUsername, getFollowStatus } from "@/lib/queries/founder.queries";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { Badge } from "@/components/shared/Badge";
import { SynergyWidget } from "@/components/founders/SynergyWidget";
import { platformIntelligenceService, profileRepository } from "@/src/config/dependencies";
import { createClient } from "@/lib/supabase/server";
import { MomentumGraph } from "@/components/dashboard/MomentumGraph";
import { getProfileMomentum } from "@/lib/actions/ai.actions";
import { DashboardFounderHero } from "@/components/founders/DashboardFounderHero";
import { CredibilityGauge } from "@/components/founders/CredibilityGauge";
import { ProfileViewTracker } from "@/components/founders/ProfileViewTracker";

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
  const [
    { data: scoreData },
    momentumDates
  ] = await Promise.all([
    supabase
      .from("founder_scores")
      .select("*")
      .eq("profile_id", founder.id)
      .maybeSingle(),
    getProfileMomentum(founder.id)
  ]);

  // Fetch owned startups with jobs for the recruiting modal
  let ownedStartups: any[] = [];
  if (currentUser) {
    const { data: startupsData } = await supabase
      .from("startups")
      .select("id, name, jobs(id, title, status)")
      .eq("owner_id", currentUser.id);
    ownedStartups = startupsData || [];
  }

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


  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      <ProfileViewTracker profileId={founder.id} />
      {/* Back navigation */}
      <Link
        href="/dashboard/founders"
        className="group mb-6 inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        Back to Ecosystem
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main profile section (2 cols on large screen) */}
        <div className="lg:col-span-2 space-y-6">
          
          <DashboardFounderHero
            founder={founder}
            currentUser={currentUser}
            isOwnProfile={isOwnProfile}
            connectionStatus={connectionStatus}
            isFollowing={isFollowing}
            connectionLabel={connectionLabel}
            joinedAt={joinedAt}
            scoreData={scoreData}
            ownedStartups={ownedStartups}
          />

          <div className="relative z-10">
            <MomentumGraph dates={momentumDates} />
          </div>

          {/* Professional Brief */}
          <div className="premium-glass-card rounded-[2.5rem] p-6 text-left">
            <h2 className="font-display font-black text-slate-950 dark:text-white text-lg mb-4">
              Founder Narrative
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap font-medium">
              {founder.bio || "This builder has not documented a dynamic narrative yet."}
            </p>
          </div>

          {/* Competency Stack tags */}
          {founder.tags && founder.tags.length > 0 && (
            <div className="premium-glass-card rounded-[2.5rem] p-6 text-left">
              <h2 className="font-display font-black text-slate-950 dark:text-white text-lg mb-4">
                Expertise & Tools
              </h2>
              <div className="flex flex-wrap gap-2">
                {founder.tags.map((t: any) => (
                  <Badge
                    key={t.id}
                    variant="outline"
                    className="px-3.5 py-1.5 bg-blue-500/5 border-blue-500/10 font-extrabold hover:border-blue-500/25 transition-all text-xs text-slate-700 dark:bg-zinc-950/20 dark:border-white/5 dark:text-zinc-300 rounded-lg"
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
              <h2 className="font-display font-black text-slate-950 dark:text-white text-lg mb-4 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-indigo-500" />
                Affiliated Ventures
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {normalizedStartups.map((startup: any) => (
                  <Link
                    key={startup.id}
                    href={`/dashboard/startups/${startup.slug ?? startup.id}`}
                    className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card/60 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/25 hover:shadow-sovereign dark:border-white/5 dark:bg-zinc-950/20"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-black text-slate-950 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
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

          <CredibilityGauge scoreData={scoreData} />

          {/* Quick Snapshot Details */}
          <div className="premium-glass-card rounded-[2.5rem] p-6 text-left">
            <h3 className="font-display font-black text-zinc-500 text-xs mb-4 uppercase tracking-widest">
              Quick Snapshot
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-border/70 dark:border-white/5">
                <span className="text-xs text-zinc-500 font-semibold">Primary Role</span>
                <span className="text-xs font-black uppercase text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
                  {founder.role ?? "founder"}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border/70 dark:border-white/5">
                <span className="text-xs text-muted-foreground font-semibold">Ventures Built</span>
                <span className="text-sm font-bold text-slate-950 dark:text-white">
                  {normalizedStartups.length}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs text-muted-foreground font-semibold">Status</span>
                <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                  founder.open_to_connect 
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                    : "bg-zinc-100 text-zinc-500 border-zinc-200 dark:bg-zinc-800 dark:border-white/5"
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
