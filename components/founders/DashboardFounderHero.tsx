"use client";

import Link from "next/link";
import { Calendar, Globe, Linkedin, MapPin, Twitter, Orbit, Flame, BadgeCheck, Briefcase, Sparkles, Building, Rocket } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { FounderProfileActions } from "@/app/(dashboard)/dashboard/founders/[username]/profile-actions";
import { motion } from "framer-motion";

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
      className="premium-glass-card rounded-[2.5rem] relative overflow-hidden shadow-sovereign glow-card-container text-left bg-gradient-to-br from-white/60 to-white/30 dark:from-zinc-900/60 dark:to-zinc-950/40 backdrop-blur-3xl border border-white/20 dark:border-white/5"
    >
      <div className="glow-card-bg opacity-50" />
      
      {/* Decorative ID Card Elements */}
      <div className="absolute top-0 right-0 p-6 pointer-events-none opacity-20 dark:opacity-40 flex flex-col items-end gap-1">
        <div className="h-1 w-12 bg-slate-800 dark:bg-white rounded-full" />
        <div className="h-1 w-8 bg-slate-800 dark:bg-white rounded-full" />
        <div className="text-[8px] font-mono tracking-widest uppercase mt-2 font-bold text-slate-800 dark:text-white">
          ID: {founder.id.split('-')[0]}
        </div>
      </div>
      
      <div className="absolute -left-32 -top-32 w-64 h-64 bg-indigo-500/20 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute -right-32 -bottom-32 w-64 h-64 bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative p-8 z-10 flex flex-col gap-6">
        
        {/* Top Header: Avatar & Primary Info */}
        <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-[2rem] blur-xl opacity-40 animate-pulse" />
            <div className="relative rounded-[2rem] p-1.5 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md shadow-xl border border-white/20 dark:border-white/5">
              <Avatar
                src={founder.avatar_url}
                name={founder.full_name}
                size="xl"
                className="rounded-[1.6rem] w-24 h-24 sm:w-32 sm:h-32 object-cover border-2 border-white/50 dark:border-white/10"
              />
            </div>
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-display font-black text-slate-950 dark:text-white text-3xl sm:text-4xl tracking-tight">
                {founder.full_name ?? founder.username}
              </h1>
              {founder.verification_status === "trusted" && (
                <BadgeCheck className="h-6 w-6 text-blue-500 fill-blue-500/10" />
              )}
            </div>
            
            <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mb-3 tracking-wide">
              @{founder.username} • <span className="uppercase">{founder.role ?? "Founder"}</span>
            </p>
            
            <div className="flex flex-wrap gap-2 mt-3">
              {founder.open_to_connect && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-[10px] font-black text-emerald-500 uppercase tracking-widest shadow-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Active Catalyst
                </span>
              )}
              {connectionLabel && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 text-[10px] font-black text-blue-500 uppercase tracking-widest shadow-sm">
                  <Orbit className="h-3 w-3" />
                  {connectionLabel}
                </span>
              )}
            </div>
          </div>
          
          <div className="shrink-0 flex flex-col gap-3">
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

        {/* Middle Section: Quick Stats (ID Card Data) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 border-y border-slate-200/50 dark:border-white/5 py-6">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
              <MapPin className="h-3 w-3" /> Location
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {founder.city || founder.location || "Earth"}
              {founder.country ? `, ${founder.country}` : ""}
            </span>
          </div>
          
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
              <Building className="h-3 w-3" /> Industry
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {founder.industry || "General"}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
              <Rocket className="h-3 w-3" /> Stage
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {founder.current_stage || "Stealth"}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
              <Briefcase className="h-3 w-3" /> Funding
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {founder.funding_raised || "Bootstrapped"}
            </span>
          </div>
        </div>
        
        {/* Bottom Section: Socials & Extras */}
        <div className="flex items-center justify-between pt-2">
          <SocialLinks founder={founder} />
          
          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
            {joinedAt && (
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                Since {joinedAt.split(' ')[1] ?? joinedAt}
              </span>
            )}
            {(scoreData?.build_streak_days ?? 0) > 0 && (
              <span className="flex items-center gap-1.5 text-amber-500">
                <Flame className="h-3.5 w-3.5" />
                {scoreData.build_streak_days}d Streak
              </span>
            )}
          </div>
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
  if (isOwnProfile) {
    return (
      <Link
        href="/dashboard/settings"
        className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-6 py-3 text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 shadow-sm transition-all hover:bg-indigo-500/20 hover:scale-105 active:scale-95"
      >
        Edit Profile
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
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/50 bg-white/50 text-slate-500 shadow-sm transition-all hover:border-indigo-500/30 hover:bg-indigo-500/10 hover:text-indigo-600 hover:-translate-y-1 dark:border-white/5 dark:bg-zinc-950/40 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-indigo-400"
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}
