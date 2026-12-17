"use client";

import Image from "next/image";
import Link from "next/link";
import { Award, Calendar, MapPin, Rocket, Users, Flame, Github, Linkedin, Twitter, Globe, BadgeCheck } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { formatDate, cleanImageSrc } from "@/lib/utils/helpers";
import { FounderActionButtons } from "@/components/founders/FounderActionButtons";
import { ShareButton } from "@/components/shared/ShareButton";

interface PublicFounderHeroProps {
  profile: any;
  scoreData: any;
  startupsCount: number;
  isOwnProfile: boolean;
  isAuthenticated: boolean;
  connectionStatus: "none" | "pending" | "accepted" | "blocked";
}

export function PublicFounderHero({
  profile,
  scoreData,
  startupsCount,
  isOwnProfile,
  isAuthenticated,
  connectionStatus,
}: PublicFounderHeroProps) {
  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  };

  const displayName = profile.full_name || profile.username;
  const score = scoreData?.score ? Math.round(scoreData.score) : 42;

  return (
    <section
      onMouseMove={handleMouseMove}
      className="glow-card-container mb-10 rounded-3xl border border-white/40 bg-white/30 p-6 sm:p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.02)] backdrop-blur-2xl dark:border-border/60 dark:bg-card/30 relative overflow-hidden group transition-all duration-300"
    >
      <div className="glow-card-bg" />
      
      <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-indigo-500/10 via-purple-500/5 to-transparent dark:from-indigo-500/10 opacity-60 pointer-events-none" />

      <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-center relative z-10 text-left">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <AvatarBlock avatarUrl={profile.avatar_url} username={profile.username} displayName={displayName} />
          
          <div className="min-w-0 flex-1 pt-2">
            <BadgesList profile={profile} score={score} />
            <h1 className="font-display text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl flex items-center gap-2">
              {displayName}
              {profile.verification_status === "trusted" && (
                <span title="Trusted Founder" className="inline-flex shrink-0">
                  <BadgeCheck className="h-6 w-6 text-emerald-500 fill-emerald-500/10 shrink-0" />
                </span>
              )}
            </h1>
            <p className="mt-1 text-sm font-bold text-indigo-650 dark:text-indigo-400">@{profile.username}</p>

            <ProfileMeta location={profile.location} createdAt={profile.created_at} />

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {isOwnProfile ? (
                <Link
                  href="/dashboard/settings?tab=profile"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  Edit public profile
                </Link>
              ) : isAuthenticated ? (
                <FounderActionButtons
                  founderId={profile.id}
                  isOwnProfile={isOwnProfile}
                  initialConnectionStatus={connectionStatus}
                />
              ) : (
                <Link
                  href={`/login?next=/founders/${profile.id}`}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  Sign in to connect
                </Link>
              )}
              <SocialLinks profile={profile} />
              <ShareButton
                title={`${displayName} on StartupSync`}
                path={`/founders/${profile.id}`}
                label="Share founder profile"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/50 text-slate-550 shadow-sm transition-all hover:scale-105 hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:text-indigo-650 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-zinc-800 dark:bg-card/50 dark:text-zinc-400 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-400"
              />
            </div>
          </div>
        </div>

        <StatsGrid
          score={score}
          streak={scoreData?.build_streak_days ?? 0}
          startupsCount={startupsCount}
          collabs={scoreData?.collaborations_count ?? 0}
        />
      </div>
    </section>
  );
}

function AvatarBlock({ avatarUrl, username, displayName }: { avatarUrl?: string; username: string; displayName: string }) {
  const cleanedUrl = avatarUrl ? cleanImageSrc(avatarUrl) : "";
  const shouldSkipOptimization = cleanedUrl && (cleanedUrl.includes(".svg") || cleanedUrl.includes("/svg?") || cleanedUrl.startsWith("data:"));
  return (
    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-white/80 bg-white shadow-lg dark:border-zinc-850 dark:bg-zinc-950 sm:h-28 sm:w-28 transition-transform group-hover:scale-[1.01] duration-300">
      {cleanedUrl ? (
        <Image
          src={cleanedUrl}
          alt={displayName}
          fill
          className="object-cover"
          unoptimized={!!shouldSkipOptimization}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500/10 to-purple-500/10">
          <span className="font-display text-4xl font-black text-indigo-650 dark:text-indigo-400">
            {username?.[0]?.toUpperCase()}
          </span>
        </div>
      )}
    </div>
  );
}

function BadgesList({ profile, score }: { profile: any; score: number }) {
  const modes = profile.availability_mode || [];
  return (
    <div className="mb-3 flex flex-wrap items-center gap-1.5">
      {profile.verification_status === "trusted" && (
        <Badge variant="success" className="rounded-lg px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-450 flex items-center gap-1">
          <BadgeCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
          Verified
        </Badge>
      )}
      {profile.role && (
        <Badge variant="default" className="rounded-lg px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider bg-muted/70 dark:bg-zinc-800 text-foreground dark:text-zinc-200 border-0">
          {profile.role}
        </Badge>
      )}
      {profile.reputation_score !== undefined && profile.reputation_score > 0 && (
        <Badge variant="outline" className="rounded-lg px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider border-indigo-500/30 text-indigo-600 bg-indigo-500/10 dark:text-indigo-400">
          <Award className="h-3 w-3 mr-1 inline" />
          {profile.reputation_score} XP
        </Badge>
      )}
      {profile.open_to_connect && (
        <Badge variant="success" className="rounded-lg px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-450">
          Open to connect
        </Badge>
      )}
      {modes.map((mode: string) => (
        <Badge key={mode} variant="outline" className="rounded-lg px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider border-amber-500/30 text-amber-600 bg-amber-500/5 dark:text-amber-450">
          {mode.replace("_", " ")}
        </Badge>
      ))}
      <Badge variant="outline" className="rounded-lg px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider border-indigo-500/30 text-indigo-600 bg-indigo-500/5 dark:text-indigo-400">
        Score {score}
      </Badge>
    </div>
  );
}

function ProfileMeta({ location, createdAt }: { location?: string; createdAt: string }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-bold text-slate-500 dark:text-zinc-400">
      {location && (
        <span className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-zinc-800/60 px-2.5 py-1 rounded-lg">
          <MapPin className="h-3.5 w-3.5 text-indigo-500" />
          {location}
        </span>
      )}
      <span className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-zinc-800/60 px-2.5 py-1 rounded-lg">
        <Calendar className="h-3.5 w-3.5 text-indigo-500" />
        Joined {formatDate(createdAt)}
      </span>
    </div>
  );
}

function SocialLinks({ profile }: { profile: any }) {
  const links = [
    { href: profile.github_url ?? null, icon: Github, label: "GitHub" },
    { href: profile.twitter_handle ? `https://x.com/${profile.twitter_handle}` : null, icon: Twitter, label: "X" },
    { href: profile.linkedin_url ?? null, icon: Linkedin, label: "LinkedIn" },
    { href: profile.website ?? null, icon: Globe, label: "Website" },
  ].filter((s) => s.href);

  return (
    <div className="flex gap-2">
      {links.map(({ href, icon: Icon, label }) => (
        <a
          key={label}
          href={href!}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/50 text-slate-550 transition-all hover:scale-105 hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:text-indigo-650 dark:border-zinc-800 dark:bg-card/50 dark:text-zinc-400 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-400 shadow-sm"
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}

function StatsGrid({ score, streak, startupsCount, collabs }: { score: number; streak: number; startupsCount: number; collabs: number }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <MetricCard icon={Award} label="Score" value={`${score}`} tone="indigo" />
      <MetricCard icon={Flame} label="Streak" value={`${streak} days`} tone="orange" />
      <MetricCard icon={Rocket} label="Startups" value={`${startupsCount}`} tone="blue" />
      <MetricCard icon={Users} label="Collaborations" value={`${collabs}`} tone="emerald" />
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, tone }: { icon: any; label: string; value: string; tone: "indigo" | "emerald" | "orange" | "blue" }) {
  const tones = {
    indigo: "text-indigo-600 dark:text-indigo-450 bg-indigo-500/10 border-indigo-500/20",
    emerald: "text-emerald-600 dark:text-emerald-450 bg-emerald-500/10 border-emerald-500/20",
    orange: "text-orange-600 dark:text-orange-450 bg-orange-500/10 border-orange-500/20",
    blue: "text-blue-600 dark:text-blue-450 bg-blue-500/10 border-blue-500/20",
  };
  
  return (
    <div className="rounded-2xl border border-slate-200/50 bg-white/50 p-3.5 dark:border-border/50 dark:bg-card/50 backdrop-blur-md shadow-sm transition-all duration-300 hover:scale-[1.03] hover:border-indigo-500/15">
      <div className={`inline-flex p-2 rounded-xl border mb-2 ${tones[tone]}`}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-[9px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400">{label}</p>
      <p className="mt-0.5 truncate text-sm font-black text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}
