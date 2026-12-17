"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Globe, Linkedin, MapPin, Twitter, Orbit, Flame, BadgeCheck, Briefcase, Sparkles, Building, Rocket, Share2, Check } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { FounderProfileActions } from "@/app/(dashboard)/dashboard/founders/[username]/profile-actions";
import { toast } from "@/components/ui/use-toast";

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
  profileStats?: {
    followers?: number;
    connections?: number;
    posts?: number;
    views?: number;
  };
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
  profileStats,
}: DashboardFounderHeroProps) {
  return (
    <div className="rounded-3xl relative overflow-hidden text-left bg-card border border-border">
      {/* Minimalist Architectural Header Banner */}
      <div className="relative h-28 sm:h-36 w-full overflow-hidden border-b border-border bg-muted/40 dark:bg-zinc-950">
        <div
          className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(128,128,128,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(128,128,128,0.12) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="absolute right-5 top-4 flex flex-wrap items-center gap-2">
          {founder.verification_status === "trusted" && (
            <span
              title="Verified builder: profile identity and proof-of-execution signals reviewed"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-card/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400"
            >
              <BadgeCheck className="h-3.5 w-3.5" />
              Identity &amp; PoE Verified
            </span>
          )}
          {founder.open_to_connect && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Open to Connect
            </span>
          )}
        </div>
      </div>

      <div className="relative px-6 pb-8 sm:px-8 z-10 flex flex-col gap-6">
        {/* Top Row: Overlapping Avatar + Action Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-16">
          <div className="relative inline-block w-fit">
            <div className="relative rounded-3xl p-1 bg-card border border-border shadow-md">
              <Avatar
                src={founder.avatar_url}
                name={founder.full_name}
                size="xl"
                className="rounded-2xl w-24 h-24 sm:w-28 sm:h-28 object-cover"
              />
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-3 pb-1">
            <ActionsRow
              isOwnProfile={isOwnProfile}
              currentUser={currentUser}
              founder={founder}
              connectionStatus={connectionStatus}
              isFollowing={isFollowing}
              ownedStartups={ownedStartups}
            />
          </div>
        </div>

        {/* Identity & Bio */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-display font-black text-foreground text-3xl sm:text-4xl tracking-tight">
                  {founder.full_name ?? founder.username}
                </h1>
                {founder.verification_status === "trusted" && (
                  <BadgeCheck className="h-6 w-6 text-blue-500 fill-blue-500/10" />
                )}
              </div>
              <p className="text-sm font-bold text-blue-600 dark:text-blue-400 mt-1">
                @{founder.username} · <span className="capitalize">{founder.role ?? "Founder"}</span>
                {founder.tagline ? ` — ${founder.tagline}` : ""}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {founder.current_stage && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                  <Rocket className="h-3.5 w-3.5" />
                  {founder.current_stage}
                </span>
              )}
              {(founder.reputation_score ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 text-[11px] font-bold text-blue-600 dark:text-blue-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  {founder.reputation_score.toLocaleString()} XP
                </span>
              )}
              {connectionLabel && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  <Orbit className="h-3.5 w-3.5" />
                  {connectionLabel}
                </span>
              )}
            </div>
          </div>

          {founder.bio && (
            <p className="text-sm sm:text-base text-muted-foreground font-medium leading-relaxed max-w-3xl">
              {founder.bio}
            </p>
          )}
        </div>

        {/* Real Network Metrics + Inline Social Metadata Strip */}
        {profileStats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="rounded-xl border border-border bg-background/60 px-3.5 py-2.5">
              <div className="text-base font-bold tabular-nums text-foreground">{profileStats.followers ?? 0}</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Followers</div>
            </div>
            <div className="rounded-xl border border-border bg-background/60 px-3.5 py-2.5">
              <div className="text-base font-bold tabular-nums text-foreground">{profileStats.connections ?? 0}</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Connections</div>
            </div>
            <div className="rounded-xl border border-border bg-background/60 px-3.5 py-2.5">
              <div className="text-base font-bold tabular-nums text-foreground">{profileStats.posts ?? 0}</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Updates</div>
            </div>
            <div className="rounded-xl border border-border bg-background/60 px-3.5 py-2.5">
              <div className="text-base font-bold tabular-nums text-foreground">{profileStats.views ?? 0}</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Profile Views</div>
            </div>
          </div>
        )}

        {/* Sleek Inline Social Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-muted-foreground">
            {(founder.city || founder.location || founder.country) && (
              <span className="inline-flex items-center gap-1.5 text-foreground/85">
                <MapPin className="h-3.5 w-3.5 text-blue-500" />
                {[founder.city || founder.location, founder.country].filter(Boolean).join(", ")}
              </span>
            )}
            {founder.industry && (
              <span className="inline-flex items-center gap-1.5 text-foreground/85">
                <Building className="h-3.5 w-3.5 text-indigo-500" />
                {founder.industry}
              </span>
            )}
            {founder.funding_raised && (
              <span className="inline-flex items-center gap-1.5 text-foreground/85">
                <Briefcase className="h-3.5 w-3.5 text-emerald-500" />
                {founder.funding_raised}
              </span>
            )}
            {joinedAt && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                Joined {joinedAt}
              </span>
            )}
            {(scoreData?.build_streak_days ?? 0) > 0 && (
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                <Flame className="h-3.5 w-3.5" />
                {scoreData.build_streak_days}d Build Streak
              </span>
            )}
          </div>

          <SocialLinks founder={founder} />
        </div>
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
  const [copied, setCopied] = useState(false);

  const handleShareProfile = async () => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/dashboard/founders/${founder.username}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({ title: "Profile link copied", description: "Ready to share anywhere." });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Could not copy link", variant: "destructive" });
    }
  };

  if (isOwnProfile) {
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleShareProfile}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Share"}
        </button>
        <Link
          href="/dashboard/settings"
          className="rounded-xl bg-foreground px-5 py-2.5 text-xs font-semibold text-background transition-opacity hover:opacity-90"
        >
          Edit Profile
        </Link>
      </div>
    );
  }

  if (currentUser) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <FounderProfileActions
          founderId={founder.id}
          founderName={founder.full_name || founder.username}
          initialConnectionStatus={connectionStatus}
          initialIsFollowing={isFollowing}
          startups={ownedStartups}
        />
        <button
          type="button"
          onClick={handleShareProfile}
          aria-label="Copy profile link"
          title="Copy profile link"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className="h-4 w-4" />}
        </button>
      </div>
    );
  }

  return null;
}

function SocialLinks({ founder }: { founder: any }) {
  const links = [
    { href: founder.linkedin_url, icon: Linkedin, label: "LinkedIn" },
    { href: founder.twitter_handle ? `https://x.com/${founder.twitter_handle}` : null, icon: Twitter, label: "X" },
    { href: founder.website, icon: Globe, label: "Website" },
    { href: founder.portfolio_url, icon: Sparkles, label: "Portfolio" },
  ].filter((s) => s.href);

  if (links.length === 0) return <div />;

  return (
    <div className="flex gap-2">
      {links.map(({ href, icon: Icon, label }) => (
        <a
          key={label}
          href={href!}
          target="_blank"
          rel="noopener noreferrer"
          title={label}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-muted/40 text-blue-600 dark:text-blue-400 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:bg-blue-500/10"
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}
