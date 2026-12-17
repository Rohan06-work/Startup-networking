"use client";

import React, { useState, useTransition } from "react";
import { 
  Sparkles, User, Building2, ArrowUpRight, Loader2, Send, X, ShieldCheck, Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { draftAiOutreachMessage, sendAiOutreachMessage, updateMatchStatus } from "@/lib/actions/growth.actions";
import { CircularProgress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { analyzeSkillGap } from "@/src/domain/services/HiringWedgeService";
import { scoreDirection, scoreReciprocal } from "@/lib/matching/reciprocal";
import { useDialogFocus } from "@/hooks/useDialogFocus";
import { useCallback } from "react";

interface MatchItemProps {
  match: {
    id: string;
    score: number;
    match_type: string;
    reasons: string[];
    target_profile?: {
      username: string;
      full_name: string | null;
      avatar_url: string | null;
      bio: string | null;
      founder_score?: {
        github_commits_count?: number;
        linear_tickets_completed?: number;
        stripe_revenue_usd?: number;
        revenue_growth_rate?: number;
        score?: number;
      } | null;
      tags?: Array<{ tag: { name: string } }>;
    } | null;
    target_startup?: {
      id: string;
      name: string;
      logo_url: string | null;
      tagline: string | null;
      tags?: Array<{ tag: { name: string } }>;
    } | null;
  };
  currentUserTags?: string[];
  onActionComplete: (id: string, newStatus: "accepted" | "dismissed") => void;
}

const MATCH_TYPE_LABELS: Record<string, string> = {
  founder_founder: "Founder Synergy",
  founder_talent: "Talent Match",
  founder_investor: "Investor Pipeline",
  startup_talent: "Team Recruitment",
  startup_advisor: "Advisor Alignment"
};

export function MatchItem({ match, currentUserTags = [], onActionComplete }: MatchItemProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");
  const [isDrafting, startDraftingTransition] = useTransition();
  const [isConnecting, startConnectingTransition] = useTransition();
  const [isDismissing, startDismissingTransition] = useTransition();
  const closeModal = useCallback(() => setIsModalOpen(false), [setIsModalOpen]);
  const dialogRef = useDialogFocus<HTMLDivElement>(isModalOpen, closeModal);
  
  const matchPercent = Math.round(match.score);
  const matchLabel = MATCH_TYPE_LABELS[match.match_type] ?? "Ecosystem Alignment";
  const isProfile = !!match.target_profile;
  const image = isProfile ? match.target_profile?.avatar_url : match.target_startup?.logo_url;
  const titleName = isProfile 
    ? match.target_profile?.full_name || `@${match.target_profile?.username}` 
    : match.target_startup?.name || "Suggested Startup";

  // Skill gap analysis
  const targetTags = isProfile 
    ? match.target_profile?.tags?.map((t: any) => t.tag?.name).filter(Boolean) || []
    : match.target_startup?.tags?.map((t: any) => t.tag?.name).filter(Boolean) || [];

  const skillGap = analyzeSkillGap(currentUserTags, targetTags);
  const aToB = scoreDirection([
    {
      key: "skills",
      weight: 50,
      score: currentUserTags.length && targetTags.length ? Math.min(1, skillGap.matched.length / Math.max(1, Math.min(currentUserTags.length, targetTags.length)) + 0.35) : null,
      reason: skillGap.matched.length > 0 ? `${skillGap.matched.length} shared core skills` : undefined,
    },
    {
      key: "complementarity",
      weight: 50,
      score: targetTags.length > 0 ? Math.min(1, 0.5 + skillGap.bonus.length * 0.15) : null,
      reason: skillGap.bonus.length > 0 ? `${skillGap.bonus.length} complementary skills` : undefined,
    },
  ]);
  const bToA = scoreDirection([
    {
      key: "target_signal",
      weight: 60,
      score: matchPercent > 0 ? Math.min(1, matchPercent / 100) : null,
      reason: "Algorithmic profile alignment",
    },
    {
      key: "proof_of_work",
      weight: 40,
      score:
        isProfile && match.target_profile?.founder_score
          ? Math.min(1, ((match.target_profile.founder_score.score ?? 50) as number) / 100)
          : targetTags.length > 0
          ? 0.7
          : null,
      reason: match.target_profile?.founder_score ? "Proof-of-execution telemetry present" : undefined,
    },
  ]);
  const reciprocal = scoreReciprocal({ aOpen: true, bOpen: true, notBlocked: true }, aToB, bToA);

  const handleOpenConnectModal = () => {
    setIsModalOpen(true);
    setDraftMessage("");
    startDraftingTransition(async () => {
      const res = await draftAiOutreachMessage(match.id);
      if (res.error || !res.data) {
        setDraftMessage(`Hi ${isProfile ? match.target_profile?.full_name?.split(" ")[0] || "there" : "team"}, based on our ${matchPercent}% fit score, I think we have strong synergies. Let's connect!`);
      } else {
        setDraftMessage(res.data.draft);
      }
    });
  };

  const handleSendOutreach = () => {
    if (!draftMessage.trim()) return;
    startConnectingTransition(async () => {
      const res = await sendAiOutreachMessage(match.id, draftMessage);
      if (res.error) {
        alert("Failed to send outreach: " + res.error);
      } else {
        setIsModalOpen(false);
        onActionComplete(match.id, "accepted");
      }
    });
  };

  const handleDismiss = (e: React.FormEvent) => {
    e.preventDefault();
    startDismissingTransition(async () => {
      await updateMatchStatus(match.id, "dismissed");
      onActionComplete(match.id, "dismissed");
    });
  };

  return (
    <>
      <div className="group premium-glass-card rounded-[2rem] p-6 relative overflow-hidden border border-white/10 dark:border-border/50 hover:border-blue-500/30 transition-all duration-500 text-left bg-white/40 dark:bg-card/40 hover:bg-white/60 dark:hover:bg-card/80 dark:bg-card/60 hover:shadow-2xl hover:shadow-blue-500/10 backdrop-blur-3xl animate-card-in">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[60px] rounded-full pointer-events-none group-hover:bg-blue-500/10 transition-colors duration-500" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-6 flex-1">
            
            {/* Synergy Radar / Telemetry Ring (Uses CircularProgress component) */}
            <div className="relative shrink-0 flex items-center justify-center">
              <CircularProgress value={matchPercent} variant="gradient" size={84} strokeWidth={4.5} showLabel={false} />
              
              <div className="absolute w-16 h-16 rounded-full overflow-hidden border-2 border-white dark:border-zinc-900 shadow-md">
                {image ? (
                  <img src={image} className="w-full h-full object-cover" alt="Match Logo" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-blue-50 dark:bg-blue-900/20 text-blue-500">
                    {isProfile ? <User className="h-6 w-6" /> : <Building2 className="h-6 w-6" />}
                  </div>
                )}
              </div>
              <div className="absolute -bottom-1 bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-lg border border-blue-500/50">
                {matchPercent}%
              </div>
            </div>

            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="gradient" size="sm">
                  <Activity className="h-3 w-3 mr-1" />
                  {matchLabel}
                </Badge>
                {matchPercent > 90 && (
                  <Badge variant="outline" size="sm" dot className="border-amber-500/20 text-amber-600 dark:text-amber-500">
                    <Sparkles className="h-3 w-3 mr-1" />
                    High Signal
                  </Badge>
                )}
              </div>
              
              <h3 className="font-display text-xl font-black text-slate-900 dark:text-white leading-tight truncate">
                {titleName}
              </h3>
              
              <div className="flex flex-wrap gap-2 pt-1">
                {(match.reasons || ["Baseline relevance alignment matches key stacks"]).map((reason, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 px-2.5 py-1 text-[10px] text-slate-600 dark:text-zinc-400 font-bold shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {reason}
                  </span>
                ))}
              </div>

              {/* Verified Telemetry Proof Strip (real DB signals only) */}
              {isProfile && match.target_profile?.founder_score && (
                (match.target_profile.founder_score.github_commits_count || 0) > 0 ||
                (match.target_profile.founder_score.linear_tickets_completed || 0) > 0 ||
                (match.target_profile.founder_score.stripe_revenue_usd || 0) > 0
              ) && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {(match.target_profile.founder_score.github_commits_count || 0) > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-md">
                      <span className="font-extrabold">PoE GitHub:</span> {match.target_profile.founder_score.github_commits_count} commits/mo
                    </span>
                  )}
                  {(match.target_profile.founder_score.linear_tickets_completed || 0) > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                      <span className="font-extrabold">PoE Linear:</span> {match.target_profile.founder_score.linear_tickets_completed} shipped
                    </span>
                  )}
                  {(match.target_profile.founder_score.stripe_revenue_usd || 0) > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md">
                      <span className="font-extrabold">Verified MRR:</span> ${(match.target_profile.founder_score.stripe_revenue_usd! / 1000).toFixed(1)}k
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Action buttons using upgraded Button variants */}
          <div className="flex items-center gap-3 shrink-0">
            <Button
              variant="outline"
              size="icon"
              onClick={handleDismiss}
              loading={isDismissing}
              className="h-12 w-12 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </Button>

            <Button
              variant="gradient"
              onClick={handleOpenConnectModal}
              loading={isConnecting}
              pulse={matchPercent >= 90}
              className="h-12 px-6 rounded-xl font-bold shadow-[0_4px_15px_-3px_rgba(37,99,235,0.4)]"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              1-Click Intro
            </Button>
            {isProfile && (
              <Link href="/dashboard/sandbox">
                <Button variant="outline" className="h-12 px-4 rounded-xl text-xs font-bold text-indigo-600 dark:text-indigo-400 border-indigo-500/25 hover:bg-indigo-500/10">
                  Trial Sandbox
                </Button>
              </Link>
            )}
            
            {isProfile && match.target_profile?.username && (
              <Link href={`/dashboard/founders/${match.target_profile.username}`}>
                <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl text-slate-700 dark:text-zinc-300">
                  <ArrowUpRight className="h-5 w-5" />
                </Button>
              </Link>
            )}
            {!isProfile && match.target_startup?.id && (
              <Link href={`/dashboard/startups/${match.target_startup.id}`}>
                <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl text-slate-700 dark:text-zinc-300">
                  <ArrowUpRight className="h-5 w-5" />
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Why You Match & Skill Gap Breakdown */}
        {(targetTags.length > 0 || (match.reasons && match.reasons.length > 0)) && (
          <div className="mt-5 pt-4 border-t border-border/40">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                Reciprocal Compatibility • Shared &amp; Complementary Signals
              </p>
              <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                {reciprocal.score !== null ? `Mutual fit ${reciprocal.score}% · ` : `Coverage ${Math.round(Math.min(reciprocal.aToB.coverage, reciprocal.bToA.coverage) * 100)}% · `}
                {skillGap.matched.length} shared · {skillGap.bonus.length} complementary
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {skillGap.matched.map((tag) => (
                <Badge key={tag} variant="success" size="sm">
                  ✓ {tag} (Shared)
                </Badge>
              ))}
              {skillGap.bonus.slice(0, 4).map((tag) => (
                <Badge key={tag} variant="secondary" size="sm">
                  + {tag} (Complementary)
                </Badge>
              ))}
              {skillGap.missing.slice(0, 4).map((tag) => (
                <Badge key={tag} variant="outline" size="sm">
                  • {tag} (Their Focus)
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── CONNECTION DRAFT MODAL DIALOG ── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`match-dialog-${match.id}`}
              tabIndex={-1}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-muted/60 dark:bg-card/80 backdrop-blur-md"
              onClick={() => setIsModalOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-xl overflow-hidden rounded-[2rem] border border-white/10 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-2xl z-10 text-left"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 id={`match-dialog-${match.id}`} className="font-display text-2xl font-black text-slate-900 dark:text-white">AI-Assisted Pitch</h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 font-bold mt-1 uppercase tracking-wider">Target: {titleName}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-full p-2 bg-slate-100 dark:bg-zinc-900 text-slate-500 hover:text-slate-900 dark:hover:text-foreground transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <textarea
                    value={draftMessage}
                    onChange={(e) => setDraftMessage(e.target.value)}
                    rows={6}
                    disabled={isDrafting || isConnecting}
                    className="w-full rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-card/50 p-5 text-sm font-medium text-slate-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all disabled:opacity-60 resize-none leading-relaxed"
                    placeholder="Generating highly contextual pitch based on your proof-of-work..."
                  />
                  
                  {isDrafting && (
                    <div className="absolute inset-0 bg-white/50 dark:bg-background/80 backdrop-blur-sm flex items-center justify-center rounded-2xl">
                      <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 px-4 py-2.5 rounded-xl shadow-lg">
                        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                        <span className="text-xs font-black text-slate-700 dark:text-zinc-300 tracking-wide uppercase">Analyzing Synergy...</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-emerald-800 dark:text-emerald-300 font-bold leading-relaxed">
                    This pitch highlights your specific proof-of-work alignment with {titleName}. You can edit the text above before sending the introduction.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <Button
                  variant="ghost"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl px-6 py-3 text-sm font-bold text-slate-500"
                >
                  Cancel
                </Button>
                <Button
                  variant="gradient"
                  onClick={handleSendOutreach}
                  disabled={isConnecting || isDrafting || !draftMessage.trim()}
                  className="flex items-center gap-2 rounded-xl text-foreground px-8 py-3 text-sm font-bold shadow-[0_8px_20px_-6px_rgba(37,99,235,0.5)]"
                >
                  {isConnecting ? (
                    <>Sending...</>
                  ) : (
                    <><Send className="h-4 w-4 mr-2" /> 1-Click Send</>
                  )}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
