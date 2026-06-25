"use client";

import Link from "next/link";
import { Calendar, Globe, Linkedin, MapPin, Twitter, Orbit, Flame, BadgeCheck } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { FounderProfileActions } from "@/app/(dashboard)/dashboard/founders/[username]/profile-actions";

interface DashboardFounderHeroProps {
  founder: any;
  currentUser: any;
  isOwnProfile: boolean;
  connectionStatus: "none" | "pending" | "accepted" | "blocked";
  isFollowing: boolean;
  connectionLabel: string | null;
  joinedAt: string | null;
  scoreData: any;
  ownedStartups: any[];
}

export function DashboardFounderHero({
  founder,
  currentUser,
  isOwnProfile,
  connectionStatus,
  isFollowing,
  connectionLabel,
  joinedAt,
  scoreData,
  ownedStartups,
}: DashboardFounderHeroProps) {
  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="premium-glass-card rounded-[2.5rem] relative overflow-hidden shadow-sovereign glow-card-container text-left"
    >
      <div className="glow-card-bg" />
      <HeroBanner />

      <div className="relative px-6 pb-6 pt-0 z-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between -mt-16 sm:-mt-12 gap-4 mb-6">
          <AvatarRow founder={founder} />
          <ActionsRow
            isOwnProfile={isOwnProfile}
            currentUser={currentUser}
            founder={founder}
            connectionStatus={connectionStatus}
            isFollowing={isFollowing}
            ownedStartups={ownedStartups}
          />
        </div>

        {connectionLabel && <ConnectionBadge label={connectionLabel} />}
        
        <MetaInfoRow founder={founder} joinedAt={joinedAt} scoreData={scoreData} />
        
        <SocialLinks founder={founder} />
      </div>
    </div>
  );
}

function HeroBanner() {
  return (
    <div className="h-36 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-pink-500/10 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none" />
    </div>
  );
}

function AvatarRow({ founder }: { founder: any }) {
  return (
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
        <h1 className="font-display font-black text-slate-950 dark:text-white text-2xl leading-none flex items-center gap-2 flex-wrap">
          {founder.full_name ?? founder.username}
          {founder.verification_status === "trusted" && (
            <span title="Trusted Founder" className="inline-flex shrink-0">
              <BadgeCheck className="h-5.5 w-5.5 text-emerald-500 fill-emerald-500/10 shrink-0" />
            </span>
          )}
          {founder.open_to_connect && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[9px] font-black text-emerald-400 uppercase tracking-widest animate-pulse">
              🟢 Open to Connect
            </span>
          )}
        </h1>
        <p className="text-sm font-semibold text-muted-foreground mt-1.5">@{founder.username}</p>
      </div>
    </div>
  );
}

function ActionsRow({
  isOwnProfile,
  currentUser,
  founder,
  connectionStatus,
  isFollowing,
  ownedStartups,
}: {
  isOwnProfile: boolean;
  currentUser: any;
  founder: any;
  connectionStatus: "none" | "pending" | "accepted" | "blocked";
  isFollowing: boolean;
  ownedStartups: any[];
}) {
  if (isOwnProfile) {
    return (
      <Link
        href="/dashboard/settings"
        className="rounded-xl border border-border/80 bg-muted/60 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-muted-foreground shadow-sm transition-all hover:bg-muted hover:text-foreground dark:border-white/5 dark:bg-zinc-900/40 dark:text-zinc-300 dark:hover:bg-zinc-900"
      >
        Edit profile
      </Link>
    );
  }

  if (currentUser) {
    return (
      <FounderProfileActions
        founderId={founder.id}
        founderName={founder.full_name || founder.username}
        initialConnectionStatus={connectionStatus}
        initialIsFollowing={isFollowing}
        startups={ownedStartups}
      />
    );
  }

  return null;
}

function ConnectionBadge({ label }: { label: string }) {
  return (
    <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-400">
      <Orbit className="h-3.5 w-3.5 signal-pulse text-indigo-400" />
      {label}
    </div>
  );
}

function MetaInfoRow({ founder, joinedAt, scoreData }: { founder: any; joinedAt: string | null; scoreData: any }) {
  const streak = scoreData?.build_streak_days ?? 0;
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-muted-foreground border-y border-border/70 dark:border-white/5 py-4 mb-6">
      {founder.location && (
        <span className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-indigo-500" />
          {founder.location}
        </span>
      )}
      {joinedAt && (
        <span className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          Joined {joinedAt}
        </span>
      )}
      {streak > 0 && (
        <span className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded text-amber-400">
          <Flame className="h-4 w-4" /> {streak} Day Streak
        </span>
      )}
    </div>
  );
}

function SocialLinks({ founder }: { founder: any }) {
  const links = [
    { href: founder.linkedin_url, icon: Linkedin, label: "LinkedIn" },
    { href: founder.twitter_handle ? `https://x.com/${founder.twitter_handle}` : null, icon: Twitter, label: "X" },
    { href: founder.website, icon: Globe, label: "Website" },
  ].filter((s) => s.href);

  return (
    <div className="flex gap-2">
      {links.map(({ href, icon: Icon, label }) => (
        <a
          key={label}
          href={href!}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${label}`}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-border/80 bg-card/70 text-muted-foreground shadow-sm transition-all hover:border-indigo-500/30 hover:bg-indigo-500/10 hover:text-indigo-650 dark:border-white/5 dark:bg-zinc-950/40 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-indigo-400"
        >
          <Icon className="h-[18px] w-[18px]" />
        </a>
      ))}
    </div>
  );
}
