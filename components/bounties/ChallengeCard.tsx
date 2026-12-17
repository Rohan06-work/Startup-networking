"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  Trophy, 
  Sparkles, 
  Users, 
  Clock, 
  Building2, 
  CheckCircle2, 
  ExternalLink, 
  ChevronRight,
  ShieldCheck,
  Award,
  Zap
} from "lucide-react";
import { type Bounty, type ChallengeRound } from "@/types/bounty.types";
import { cn } from "@/lib/utils/helpers";
import { Button } from "@/components/ui/button";

interface ChallengeCardProps {
  bounty: Bounty;
  onRegister?: (bountyId: string) => void;
}

export function ChallengeCard({ bounty, onRegister }: ChallengeCardProps) {
  const [isRegistered, setIsRegistered] = useState(false);

  const daysLeft = bounty.deadline
    ? Math.max(1, Math.round((new Date(bounty.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 7;

  const isHackathon = bounty.category === "hackathon" || (bounty.rounds && bounty.rounds.length > 1);
  const isChallenge = bounty.category === "hiring_challenge";

  const formattedReward = bounty.reward_currency === "INR"
    ? `₹${bounty.reward_amount.toLocaleString("en-IN")}`
    : `$${bounty.reward_amount.toLocaleString("en-US")}`;

  const handleRegister = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsRegistered(!isRegistered);
    onRegister?.(bounty.id);
  };

  return (
    <div className="group relative card-surface rounded-2xl p-5 sm:p-6 transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-glow-mint flex flex-col justify-between">
      {/* Top Banner Row: Category & Badges */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Category Pill */}
            <span className={cn(
              "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider",
              isHackathon
                ? "bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/60"
                : isChallenge
                ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60"
                : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60"
            )}>
              <Trophy className="h-3 w-3" />
              {bounty.category ? bounty.category.replace("_", " ") : "Bounty"}
            </span>

            {/* Mode (Online/Offline) */}
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800/70 text-muted-foreground border border-border/50">
              {bounty.mode ? bounty.mode.toUpperCase() : "ONLINE"}
            </span>

            {/* Unstop-style PPI / PPO Magnet Badge */}
            {bounty.has_ppo && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/60 animate-pulse">
                <Sparkles className="h-2.5 w-2.5 text-amber-600" />
                PPO Guarantee
              </span>
            )}
            {!bounty.has_ppo && bounty.has_ppi && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/70">
                <Zap className="h-2.5 w-2.5 text-blue-600" />
                PPI Fast-Track
              </span>
            )}
          </div>

          {/* Prize Amount Pill */}
          <div className="shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
            <Trophy className="h-3.5 w-3.5 text-emerald-600" />
            <span className="text-xs font-black tracking-tight">{formattedReward}</span>
          </div>
        </div>

        {/* Startup & Title Header */}
        <div className="flex items-start gap-3.5 mb-3">
          <div className="h-11 w-11 rounded-xl bg-slate-100 dark:bg-slate-800 border border-border/80 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
            {bounty.startup?.logo_url ? (
              <Image 
                src={bounty.startup.logo_url} 
                alt={bounty.startup.company_name} 
                width={44} 
                height={44} 
                className="h-full w-full object-cover"
              />
            ) : (
              <Building2 className="h-5 w-5 text-muted-foreground" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <Link 
              href={`/dashboard/bounties/${bounty.id}`}
              className="block font-bold text-base text-foreground group-hover:text-emerald-600 transition-colors line-clamp-1"
            >
              {bounty.title}
            </Link>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-semibold mt-0.5">
              <span>{bounty.startup?.company_name || "Verified Startup"}</span>
              {bounty.startup?.stage && (
                <>
                  <span>•</span>
                  <span className="text-foreground">{bounty.startup.stage}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed font-medium mb-4">
          {bounty.description}
        </p>

        {/* Unstop-style Multi-Stage Sequential Stepper (if multi-round) */}
        {bounty.rounds && bounty.rounds.length > 0 && (
          <div className="my-3.5 rounded-xl bg-slate-50 dark:bg-card/80 border border-border/60 p-2.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground mb-1.5">
              <span className="flex items-center gap-1 text-foreground">
                <Clock className="h-3 w-3 text-emerald-600" />
                Challenge Progression
              </span>
              <span>{bounty.rounds.length} Rounds</span>
            </div>

            <div className="flex items-center gap-1.5">
              {bounty.rounds.map((round, idx) => (
                <div key={round.round_order} className="flex-1 flex items-center gap-1">
                  <div className={cn(
                    "h-1.5 flex-1 rounded-full",
                    round.status === "completed" 
                      ? "bg-emerald-500"
                      : round.status === "active"
                      ? "bg-emerald-500 animate-pulse"
                      : "bg-slate-200 dark:bg-slate-700"
                  )} />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-1.5 truncate">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                Active: {bounty.rounds.find(r => r.status === "active")?.title || bounty.rounds[0]?.title}
              </span>
              <span className="shrink-0 text-slate-400">
                Finale: {bounty.rounds[bounty.rounds.length - 1]?.title}
              </span>
            </div>
          </div>
        )}

        {/* Skills Pills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {bounty.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/60"
            >
              {skill}
            </span>
          ))}
          {bounty.team_size && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200/60">
              👥 {bounty.team_size}
            </span>
          )}
        </div>
      </div>

      {/* Bottom Footer: Registrations, Deadline & Action */}
      <div className="pt-3 border-t border-border/70 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 text-muted-foreground font-semibold text-[11px]">
          {bounty.participants_count && (
            <span className="flex items-center gap-1 text-foreground">
              <Users className="h-3.5 w-3.5 text-blue-600" />
              {bounty.participants_count.toLocaleString()} Registered
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-amber-500" />
            {daysLeft}d left
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/dashboard/bounties/${bounty.id}`}>
            <Button size="sm" variant="outline" className="h-8 text-xs font-bold px-3">
              Details
            </Button>
          </Link>
          <Button
            size="sm"
            onClick={handleRegister}
            className={cn(
              "h-8 text-xs font-black px-3.5 transition-all",
              isRegistered
                ? "bg-emerald-600 text-white"
                : "bg-slate-900 text-white hover:bg-emerald-600 dark:bg-white dark:text-slate-900 dark:hover:bg-emerald-400"
            )}
          >
            {isRegistered ? (
              <>
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Registered
              </>
            ) : (
              "Register →"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
