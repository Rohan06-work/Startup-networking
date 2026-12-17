import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Calendar, Briefcase, ArrowLeft, ArrowUpRight, Award } from "lucide-react";
import { getConnectionStatus, getProfileByUsername, getFollowStatus } from "@/lib/queries/founder.queries";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getBuildLogs } from "@/lib/queries/growth.queries";
import { platformIntelligenceService, profileRepository } from "@/src/config/dependencies";
import { createClient } from "@/lib/supabase/server";
import { getProfileMomentum } from "@/lib/actions/ai.actions";
import { DashboardFounderHero } from "@/components/founders/DashboardFounderHero";
import { ProfileViewTracker } from "@/components/founders/ProfileViewTracker";
import { FounderDashboardTabs } from "@/components/founders/FounderDashboardTabs";

interface Props { params: Promise<{ username: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const profile = await getProfileByUsername(username);
  if (!profile) return { title: "Not Found" };
  return { title: profile.full_name ?? username };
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

  // Retrieve Founder Credibility Metrics & Real Network Stats from Supabase
  const supabase = (await createClient()) as any;
  const [
    { data: scoreData },
    momentumDates,
    { data: acceptedBounties },
    founderStats,
    { count: profileViewsCount },
  ] = await Promise.all([
    supabase
      .from("founder_scores")
      .select("*")
      .eq("profile_id", founder.id)
      .maybeSingle(),
    getProfileMomentum(founder.id),
    supabase
      .from("bounty_submissions")
      .select("*, bounty:bounties(*)")
      .eq("user_id", founder.id)
      .eq("status", "accepted")
      .limit(5),
    profileRepository.getFounderStats(founder.id),
    isOwnProfile
      ? supabase
          .from("profile_views")
          .select("id", { count: "exact", head: true })
          .eq("profile_id", founder.id)
      : Promise.resolve({ count: null }),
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


  const buildLogs = await getBuildLogs(founder.id);

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      <ProfileViewTracker profileId={founder.id} />
      {/* Structured Breadcrumbs */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground dark:text-zinc-500 uppercase tracking-wider">
          <Link href="/dashboard" className="hover:text-slate-700 dark:hover:text-zinc-300 transition-colors">Dashboard</Link>
          <span>/</span>
          <Link href="/dashboard/founders" className="hover:text-slate-700 dark:hover:text-zinc-300 transition-colors">Ecosystem</Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white truncate max-w-[200px]">@{founder.username}</span>
        </div>

        <Link
          href="/dashboard/founders"
          className="group inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
          Back to Founders
        </Link>
      </div>

      <div className="space-y-6">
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
          profileStats={{
            followers: founderStats.followers,
            connections: founderStats.connections,
            posts: founderStats.posts,
            views: isOwnProfile ? (profileViewsCount ?? 0) : undefined,
          }}
        />

        <FounderDashboardTabs
          founder={founder}
          startups={normalizedStartups}
          isOwnProfile={isOwnProfile}
          scoreData={scoreData}
          momentumDates={momentumDates}
          matchResult={matchResult}
          currentUserProfile={currentUserProfile}
          buildLogs={buildLogs}
          bounties={acceptedBounties || []}
        />
      </div>
    </div>
  );
}
