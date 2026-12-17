"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Trophy,
  Users,
  Flame,
  Clock,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Calendar,
  Sparkles,
  Share2,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { cn, formatSalary } from "@/lib/utils/helpers";
import { Button } from "@/components/ui/button";

export interface ChallengeRoundStep {
  roundOrder: number;
  title: string;
  type: "QUIZ" | "CODE_IDE" | "FILE_UPLOAD" | "LIVE_PITCH";
  status: "COMPLETED" | "ACTIVE" | "UPCOMING";
  isEliminator: boolean;
  dateLabel?: string;
}

export interface MultiRoundChallengeCardProps {
  id: string;
  title: string;
  organizationName: string;
  organizationLogo?: string;
  track: "AI_AGENTS" | "FULLSTACK" | "SYSTEMS" | "DESIGN" | "GROWTH";
  totalPrizeUsd: number;
  hasPpoGuarantee?: boolean;
  hasPpiGuarantee?: boolean;
  daysLeft: number;
  registeredCount: number;
  viewerHeatCount?: number;
  rounds: ChallengeRoundStep[];
  registrationUrl?: string;
  onRegisterClick?: (challengeId: string) => void;
}

export function MultiRoundChallengeCard({
  id,
  title,
  organizationName,
  organizationLogo,
  track,
  totalPrizeUsd,
  hasPpoGuarantee = true,
  hasPpiGuarantee = false,
  daysLeft = 5,
  registeredCount = 1420,
  viewerHeatCount = 84,
  rounds = [
    { roundOrder: 1, title: "Online Coding Test", type: "CODE_IDE", status: "COMPLETED", isEliminator: true, dateLabel: "Passed" },
    { roundOrder: 2, title: "AI Agent Architecture Sprint", type: "CODE_IDE", status: "ACTIVE", isEliminator: true, dateLabel: "Ends in 2d" },
    { roundOrder: 3, title: "Grand Finale & Syndicate Pitch", type: "LIVE_PITCH", status: "UPCOMING", isEliminator: false, dateLabel: "Oct 24" },
  ],
  registrationUrl = `/dashboard/bounties/${id}`,
  onRegisterClick,
}: MultiRoundChallengeCardProps) {
  const [isRegistered, setIsRegistered] = useState(false);

  const handleAction = () => {
    setIsRegistered(!isRegistered);
    if (onRegisterClick) onRegisterClick(id);
  };

  return (
    <div className="group relative rounded-3xl border border-white/[0.08] bg-[#111622] hover:bg-[#161D2B] p-6 backdrop-blur-xl transition-all duration-300 hover:border-amber-500/40 hover:shadow-[0_8px_30px_rgba(248,203,70,0.08)] text-left flex flex-col justify-between gap-5">
      {/* ── Top Badges & Status Row ── */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            {/* Live Status */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/25">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              LIVE • {daysLeft}D Left
            </span>

            {/* PPO / PPI Guarantee Tag */}
            {(hasPpoGuarantee || hasPpiGuarantee) && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                <Briefcase className="h-3 w-3" />
                {hasPpoGuarantee ? "PPO Guarantee ($140k+)" : "PPI Fast-Track"}
              </span>
            )}

            {/* Track Pill */}
            <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#0B0E14] text-muted-foreground border border-white/[0.08]">
              {track.replace("_", " ")}
            </span>
          </div>

          {/* Prize Pool Tag */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/25 shadow-xs">
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-xs font-black tracking-tight">
              ${totalPrizeUsd.toLocaleString()} Pool
            </span>
          </div>
        </div>

        {/* ── Challenge Header ── */}
        <div className="mb-4">
          <h3 className="font-display text-lg sm:text-xl font-black text-foreground tracking-tight group-hover:text-amber-400 transition-colors">
            {title}
          </h3>
          <p className="text-xs font-bold text-muted-foreground mt-1 flex items-center gap-2">
            <span>Hosted by <strong className="text-foreground">{organizationName}</strong></span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 text-orange-400 font-bold">
              <Flame className="h-3.5 w-3.5 text-orange-500" />
              {viewerHeatCount} viewing now
            </span>
          </p>
        </div>

        {/* ── Multi-Round Interactive Stepper (Unstop Pattern) ── */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#0B0E14] p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              Competition Rounds ({rounds.length} Stages)
            </span>
            <span className="text-[10px] font-bold text-amber-400">
              Round 2 Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {rounds.map((round) => (
              <div
                key={round.roundOrder}
                className={cn(
                  "flex items-center gap-2.5 p-2 rounded-xl border text-xs transition-all",
                  round.status === "COMPLETED"
                    ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400"
                    : round.status === "ACTIVE"
                    ? "bg-indigo-500/15 border-indigo-500/40 text-indigo-300 ring-1 ring-indigo-500/30 font-bold"
                    : "bg-[#111622]/60 border-white/[0.04] text-muted-foreground"
                )}
              >
                <div
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-black",
                    round.status === "COMPLETED"
                      ? "bg-emerald-500 text-black font-extrabold"
                      : round.status === "ACTIVE"
                      ? "bg-indigo-600 text-white animate-pulse"
                      : "bg-[#1C2333] text-muted-foreground"
                  )}
                >
                  {round.status === "COMPLETED" ? <CheckCircle2 className="h-3.5 w-3.5" /> : `R${round.roundOrder}`}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-[11px] leading-tight text-foreground">{round.title}</p>
                  <p className="text-[9px] text-muted-foreground font-medium">{round.dateLabel || round.type}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Footer Telemetry & Action Row ── */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.06]">
        <div className="flex items-center gap-3 text-xs text-muted-foreground font-semibold">
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-indigo-400" />
            {registeredCount.toLocaleString()} Registered
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link href={registrationUrl}>
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl border-white/[0.08] bg-[#0B0E14] text-xs font-bold hover:bg-[#1C2333]"
            >
              Details
            </Button>
          </Link>
          <Button
            onClick={handleAction}
            size="sm"
            className={cn(
              "rounded-xl text-xs font-black uppercase tracking-wider transition-all",
              isRegistered
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-black font-extrabold shadow-md shadow-amber-500/20"
            )}
          >
            {isRegistered ? "Registered ✓" : "Register Now"}
            <ArrowRight className="ml-1 h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
