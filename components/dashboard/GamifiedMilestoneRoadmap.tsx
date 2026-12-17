"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  CheckCircle2, Sparkles, Trophy, ArrowRight, ShieldCheck, 
  Flame, Award, ChevronDown, ChevronUp, Rocket, FileText, Users, Zap 
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface GamifiedMilestoneRoadmapProps {
  profile: {
    full_name?: string | null;
    bio?: string | null;
    location?: string | null;
    website?: string | null;
    linkedin_url?: string | null;
    twitter_handle?: string | null;
    open_to_connect?: boolean | null;
  };
  startupsCount: number;
  connectionsCount: number;
  applicationsCount: number;
}

export function GamifiedMilestoneRoadmap({
  profile,
  startupsCount,
  connectionsCount,
  applicationsCount,
}: GamifiedMilestoneRoadmapProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const stage1Complete = Boolean(profile.full_name && profile.bio && profile.location);
  const stage2Complete = Boolean(startupsCount > 0 || profile.website);
  const stage3Complete = Boolean(profile.open_to_connect || profile.linkedin_url || profile.twitter_handle);
  const stage4Complete = Boolean(connectionsCount > 0 || applicationsCount > 0);

  const milestones = [
    {
      id: "stage-1",
      title: "Profile Setup",
      subtitle: "Identity & Location verified",
      completed: stage1Complete,
      icon: Users,
      xp: "+50 XP",
      actionHref: "/dashboard/settings?tab=profile",
      actionLabel: "Update Bio",
    },
    {
      id: "stage-2",
      title: "Pitch Uploaded",
      subtitle: "Venture deck or demo attached",
      completed: stage2Complete,
      icon: FileText,
      xp: "+100 XP",
      actionHref: "/dashboard/startups/new",
      actionLabel: "Add Startup",
    },
    {
      id: "stage-3",
      title: "Dealflow Open",
      subtitle: "Active catalyst signals enabled",
      completed: stage3Complete,
      icon: Zap,
      xp: "+75 XP",
      actionHref: "/dashboard/settings?tab=preferences",
      actionLabel: "Enable Intro",
    },
    {
      id: "stage-4",
      title: "First Synergy / App",
      subtitle: "Joined cohort or sent invite",
      completed: stage4Complete,
      icon: Rocket,
      xp: "+125 XP",
      actionHref: "/dashboard/matches",
      actionLabel: "Find Matches",
    },
  ];

  const completedCount = milestones.filter((m) => m.completed).length;
  const overallPercentage = Math.round((completedCount / milestones.length) * 100);

  return (
    <div className="rounded-synapse border border-border/80 bg-card/85 dark:bg-card/90 backdrop-blur-2xl p-6 sm:p-7 shadow-2xl text-left relative overflow-hidden transition-all duration-300">
      {/* Decorative ambient gradient */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-amber-500/10 via-emerald-500/10 to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/60 dark:border-white/[0.08]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-2xs">
              <Trophy className="h-3.5 w-3.5 text-amber-500" />
              Builder Readiness Track
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <Flame className="h-3 w-3 fill-emerald-500" />
              Tier 1 Builder
            </span>
          </div>
          <h3 className="font-display font-black text-xl text-foreground mt-2 tracking-tight">
            Accelerator Readiness Track
          </h3>
          <p className="text-xs text-muted-foreground font-medium mt-0.5">
            Complete high-signal milestones to unlock automated syndicate matchmaking and cohort fast-tracks.
          </p>
        </div>

        {/* Score & XP Pill */}
        <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
          <div className="text-right">
            <div className="flex items-baseline justify-end gap-1">
              <span className="font-display text-3xl font-black text-foreground">{overallPercentage}%</span>
              <span className="text-xs font-bold text-muted-foreground uppercase">Ready</span>
            </div>
            <p className="text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest">
              {completedCount}/{milestones.length} Milestones Cleared
            </p>
          </div>

          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-emerald-400 p-0.5 shadow-[0_4px_24px_rgba(248,203,70,0.15)] flex items-center justify-center">
            <div className="h-full w-full bg-card dark:bg-[#111622] rounded-[0.9rem] flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Progress Track Bar */}
      <div className="mt-6 space-y-2">
        <div className="h-2.5 w-full bg-muted/80 dark:bg-[#0B0E14] rounded-full overflow-hidden p-0.5 border border-border/60 dark:border-white/[0.08]">
          <div 
            className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full transition-all duration-700 shadow-[0_0_12px_rgba(248,203,70,0.4)]"
            style={{ width: `${Math.max(overallPercentage, 6)}%` }}
          />
        </div>
      </div>

      {/* Connected Milestone Nodes (Unstop Style) */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 relative">
        {milestones.map((m) => {
          const IconComponent = m.icon;
          return (
            <div
              key={m.id}
              className={cn(
                "group relative rounded-2xl p-4 border transition-all duration-300 ease-out flex flex-col justify-between hover:-translate-y-0.5",
                m.completed
                  ? "bg-emerald-500/10 border-emerald-500/20 hover:shadow-[0_4px_24px_rgba(16,185,129,0.08)]"
                  : "bg-card/70 dark:bg-[#1C2333] border-border/70 dark:border-white/[0.08] hover:border-amber-500/40 hover:shadow-md dark:hover:shadow-[0_4px_24px_rgba(248,203,70,0.06)]"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className={cn(
                    "h-8 w-8 rounded-xl flex items-center justify-center border shadow-2xs shrink-0",
                    m.completed
                      ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                      : "bg-muted/60 border-border/60 dark:bg-white/[0.04] dark:border-white/[0.06] text-amber-600 dark:text-amber-400"
                  )}>
                    {m.completed ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 stroke-[2.5]" />
                    ) : (
                      <IconComponent className="h-4 w-4" />
                    )}
                  </div>
                  <span className="text-[10px] font-black font-mono uppercase px-2 py-0.5 rounded-md bg-slate-500/10 text-muted-foreground border border-border/40">
                    {m.xp}
                  </span>
                </div>

                <p className="text-xs font-black text-foreground">{m.title}</p>
                <p className="text-[11px] font-medium text-muted-foreground mt-0.5 line-clamp-1">{m.subtitle}</p>
              </div>

              <div className="mt-3.5 pt-2.5 border-t border-border/40 flex items-center justify-between">
                <span className={cn(
                  "text-[10px] font-black uppercase tracking-wider",
                  m.completed ? "text-emerald-600 dark:text-emerald-400" : "text-amber-500 dark:text-amber-400"
                )}>
                  {m.completed ? "Unlocked" : "Action Needed"}
                </span>

                {!m.completed && (
                  <Link
                    href={m.actionHref}
                    className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors"
                  >
                    {m.actionLabel}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Expandable detailed requirements trigger */}
      <div className="mt-5 pt-4 border-t border-border/50 flex items-center justify-between">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
        >
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          <span>{isExpanded ? "Hide detailed rubric" : "View complete accelerator checklist"}</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider hidden sm:inline">
            Next Reward: YC Syndicate Fast-Track
          </span>
          <Link
            href="/dashboard/settings"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/25 px-3 py-1 text-xs font-black uppercase tracking-wider transition-all"
          >
            Optimize Profile
          </Link>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-4 grid gap-2 sm:grid-cols-2 p-4 rounded-2xl bg-slate-500/[0.03] dark:bg-background/80 border border-border/50 text-xs">
          <div className="space-y-1.5">
            <p className="font-bold text-foreground">Verified Founder Credentials</p>
            <p className="text-muted-foreground text-[11px]">Include your current startup URL, GitHub, or LinkedIn profile to grant instant access to tier-1 founder circles.</p>
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-foreground">Synergy Matching Algorithm</p>
            <p className="text-muted-foreground text-[11px]">Tags such as Next.js, AI, and PyTorch power compatibility scores between potential co-founders and active investors.</p>
          </div>
        </div>
      )}
    </div>
  );
}
