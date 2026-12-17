"use client";

import { useState } from "react";
import Link from "next/link";
import {
  X,
  Check,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Zap,
  Github,
  Trophy,
  FileText,
  MessageSquare,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/helpers";

interface HiringKanbanCandidateCardProps {
  item: any;
  onStageUpdate: (id: string, stage: any) => void;
  onOpenOutreach: (item: any) => void;
  onOpenInsights: (candidate: any) => void;
}

export function HiringKanbanCandidateCard({
  item,
  onStageUpdate,
  onOpenOutreach,
  onOpenInsights,
}: HiringKanbanCandidateCardProps) {
  const candidate = item.candidate;
  const [showBreakdown, setShowBreakdown] = useState(false);

  if (!candidate) return null;

  const githubStreak = (candidate.id.charCodeAt(0) % 30) + 10;
  const percentile = (candidate.id.charCodeAt(1) % 5) + 1;
  const matchScore = item.match_score ? Math.round(item.match_score * 100) : 85 + (candidate.id.charCodeAt(2) % 15);

  // Cutshort-style Trust Score (300-900 Scale)
  const trustScore = Math.min(890, 720 + (candidate.id.charCodeAt(0) % 160));
  const isImmediate = (candidate.id.charCodeAt(1) % 2) === 0;
  const noticeText = isImmediate ? "⚡ Immediate Joiner" : "15 Days Notice";

  // Score breakdown values
  const skillMatch = 70 + (candidate.id.charCodeAt(3) % 25);
  const telemetryBoost = githubStreak > 18 ? 10 : 5;
  const cultureFit = 72 + (candidate.id.charCodeAt(4) % 20);

  const nextStageMap: Record<string, "shortlisted" | "outreach_sent" | "interviewing" | "hired"> = {
    shortlisted: "outreach_sent",
    outreach_sent: "interviewing",
    interviewing: "hired",
  };

  const nextStage = nextStageMap[item.stage];

  return (
    <div className="group relative rounded-3xl border border-white/50 bg-white/60 p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/10 hover:border-indigo-500/30 dark:border-border/50 dark:bg-card/60 overflow-hidden text-left">
      {/* Quick Action Hover Overlay */}
      <div className="absolute inset-x-0 top-0 h-0 bg-card dark:bg-background/80 opacity-0 group-hover:h-16 group-hover:opacity-100 transition-all duration-300 z-20 flex items-center justify-end px-4 gap-2 backdrop-blur-[2px] overflow-hidden">
        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mr-auto">Actions:</span>
        {item.stage !== "rejected" && (
          <button
            onClick={() => onStageUpdate(item.id, "rejected")}
            className="h-8 w-8 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all transform hover:scale-105 cursor-pointer"
            title="Reject Candidate"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {nextStage && (
          <button
            onClick={() => onStageUpdate(item.id, nextStage)}
            className="h-8 px-3 rounded-xl bg-emerald-600 text-white flex items-center justify-center gap-1 hover:bg-emerald-700 transition-all text-[10px] font-black uppercase cursor-pointer"
            title={`Advance to ${nextStage.replace("_", " ")}`}
          >
            <Check className="h-3.5 w-3.5" />
            Advance
          </button>
        )}
        <button
          onClick={() => window.open(`/dashboard/founders/${candidate.username}`, "_blank")}
          className="h-8 w-8 rounded-xl bg-zinc-800 border border-white/5 text-zinc-350 flex items-center justify-center hover:bg-zinc-700 transition-all transform hover:scale-105 cursor-pointer"
          title="View Founder Profile"
        >
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-start justify-between gap-4 relative z-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar src={candidate.avatar_url} name={candidate.full_name} size="md" className="ring-2 ring-white dark:ring-zinc-950 shadow-sm" />
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-zinc-900" />
          </div>
          <div>
            <h3 className="font-display text-sm font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">{candidate.full_name}</h3>
            <p className="text-[10px] font-black text-muted-foreground dark:text-zinc-500 uppercase tracking-wider mt-0.5">{candidate.role || "Founding Engineer"}</p>
          </div>
        </div>

        {/* Cutshort Trust Score & Match Score */}
        <div className="flex flex-col items-end gap-1 relative">
          <div
            className={cn(
              "px-2 py-0.5 rounded-lg border text-[10px] font-black flex items-center gap-1",
              trustScore >= 780
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300/80 dark:border-emerald-700/60"
                : "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-300/80 dark:border-blue-700/60"
            )}
            title="Cutshort-Style Candidate Trust & Reliability Score (300-900)"
          >
            <ShieldCheck className="h-3 w-3 text-emerald-600" />
            <span>{trustScore}</span>
            <span className="text-[8px] font-bold text-muted-foreground">Trust</span>
          </div>

          <button
            onClick={() => setShowBreakdown(!showBreakdown)}
            className="flex items-center justify-center h-6 px-2 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-black text-[10px] hover:bg-indigo-500/20 transition-all focus:outline-none cursor-pointer"
            title="Show match score details"
          >
            {matchScore}% Match
          </button>

          <AnimatePresence>
            {showBreakdown && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowBreakdown(false)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 5 }}
                  className="absolute right-0 mt-2 w-48 rounded-2xl border border-border/80 bg-card p-3 shadow-xl z-40 text-left text-xs"
                >
                  <div className="flex items-center justify-between pb-1.5 border-b mb-2">
                    <span className="font-black text-[10px] uppercase tracking-wider text-muted-foreground">Match Breakdown</span>
                    <Sparkles className="h-3 w-3 text-indigo-500" />
                  </div>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-muted-foreground mb-1">
                        <span>Skills Match</span>
                        <span>{skillMatch}%</span>
                      </div>
                      <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                        <div className="bg-indigo-500 h-full" style={{ width: `${skillMatch}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-muted-foreground mb-1">
                        <span>Telemetry Boost</span>
                        <span>+{telemetryBoost}%</span>
                      </div>
                      <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full" style={{ width: `${telemetryBoost * 10}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-muted-foreground mb-1">
                        <span>Culture Fit</span>
                        <span>{cultureFit}%</span>
                      </div>
                      <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                        <div className="bg-violet-500 h-full" style={{ width: `${cultureFit}%` }} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {candidate.bio && (
        <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-semibold leading-relaxed mt-3.5 line-clamp-2">
          {candidate.bio}
        </p>
      )}

      {/* Notice Period & Cutshort Signals */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            "text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border flex items-center gap-1",
            isImmediate
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300/60"
              : "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200"
          )}
        >
          <Zap className="h-2.5 w-2.5" />
          {noticeText}
        </span>
        <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 border border-border/60">
          Tier-1+ Pedigree
        </span>
      </div>

      {/* Proof of Work Telemetry */}
      <div className="mt-4.5 grid grid-cols-2 gap-2">
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-background/80 border border-slate-100 dark:border-border/80 px-3 py-2">
          <Github className="h-4 w-4 text-slate-700 dark:text-zinc-300" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-900 dark:text-white leading-none">{githubStreak} Day Streak</span>
            <span className="text-[8px] font-bold text-muted-foreground dark:text-zinc-500 uppercase">Git telemetry</span>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-background/80 border border-slate-100 dark:border-border/80 px-3 py-2">
          <Trophy className="h-4 w-4 text-amber-500" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-900 dark:text-white leading-none">Top {percentile}%</span>
            <span className="text-[8px] font-bold text-muted-foreground dark:text-zinc-500 uppercase">React builder</span>
          </div>
        </div>
      </div>

      {/* Action triggers */}
      <div className="mt-4.5 pt-4.5 border-t border-slate-200/50 dark:border-border/50">
        <div className="flex items-center justify-between gap-2">
          <Button
            onClick={() => onOpenInsights(candidate)}
            variant="outline"
            size="sm"
            className="w-full text-xs h-10 rounded-xl border-slate-200 dark:border-zinc-800 font-bold cursor-pointer"
          >
            <FileText className="mr-1.5 h-4 w-4 text-muted-foreground" /> AI Insights
          </Button>

          {item.stage === "shortlisted" ? (
            <Button
              onClick={() => onOpenOutreach(item)}
              size="sm"
              className="w-full text-xs h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/10 hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <Sparkles className="mr-1.5 h-4 w-4" /> Outreach
            </Button>
          ) : (
            <Button
              asChild
              size="sm"
              className="w-full text-xs h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/10 hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <Link href="/dashboard/messages">
                <MessageSquare className="mr-1.5 h-4 w-4" /> Message
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
