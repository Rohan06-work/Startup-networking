"use client";

import React, { useState, useTransition } from "react";
import { 
  motion, 
  useMotionValue, 
  useTransform, 
  AnimatePresence 
} from "framer-motion";
import { 
  X, Sparkles, User, Building2, ArrowUpRight, Compass, Undo2, Award, Heart, Loader2, Send, ShieldCheck 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CircularProgress } from "@/components/ui/progress";
import { updateMatchStatus, draftAiOutreachMessage, sendAiOutreachMessage } from "@/lib/actions/growth.actions";
import Link from "next/link";
import { analyzeSkillGap } from "@/src/domain/services/HiringWedgeService";
import { useDialogFocus } from "@/hooks/useDialogFocus";

interface MatchSwipeDeckProps {
  initialMatches: any[];
  currentUserTags: string[];
  onActionComplete: (id: string, newStatus: "accepted" | "dismissed") => void;
}

export function MatchSwipeDeck({
  initialMatches,
  currentUserTags,
  onActionComplete
}: MatchSwipeDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [history, setHistory] = useState<number[]>([]); // track indexes of dismissed matches
  const [isDismissing, startDismissingTransition] = useTransition();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");
  const [isDrafting, startDraftingTransition] = useTransition();
  const [isConnecting, startConnectingTransition] = useTransition();
  
  const currentMatch = initialMatches[currentIndex];
  const hasMatches = currentIndex < initialMatches.length;

  const handleCloseModal = () => setIsModalOpen(false);
  const dialogRef = useDialogFocus<HTMLDivElement>(isModalOpen, handleCloseModal);

  const handleSwipeLeft = (matchId: string) => {
    setHistory([...history, currentIndex]);
    setCurrentIndex((prev) => prev + 1);
    startDismissingTransition(async () => {
      await updateMatchStatus(matchId, "dismissed");
      onActionComplete(matchId, "dismissed");
    });
  };

  const handleSwipeRight = () => {
    if (!currentMatch) return;
    setIsModalOpen(true);
    setDraftMessage("");
    startDraftingTransition(async () => {
      const res = await draftAiOutreachMessage(currentMatch.id);
      if (res.error || !res.data) {
        const isProfile = !!currentMatch.target_profile;
        const name = isProfile ? currentMatch.target_profile?.full_name?.split(" ")[0] || "there" : "team";
        const matchPercent = Math.round(currentMatch.score);
        setDraftMessage(`Hi ${name}, based on our ${matchPercent}% fit score, I think we have strong synergies. Let's connect!`);
      } else {
        setDraftMessage(res.data.draft);
      }
    });
  };

  const handleSendOutreach = () => {
    if (!draftMessage.trim() || !currentMatch) return;
    const matchId = currentMatch.id;
    startConnectingTransition(async () => {
      const res = await sendAiOutreachMessage(matchId, draftMessage);
      if (res.error) {
        alert("Failed to send outreach: " + res.error);
      } else {
        setIsModalOpen(false);
        setCurrentIndex((prev) => prev + 1);
        onActionComplete(matchId, "accepted");
      }
    });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const lastIndex = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setCurrentIndex(lastIndex);
  };

  const isProfile = currentMatch ? !!currentMatch.target_profile : false;
  const titleName = currentMatch 
    ? (isProfile 
      ? currentMatch.target_profile?.full_name || `@${currentMatch.target_profile?.username}` 
      : currentMatch.target_startup?.name || "Suggested Startup")
    : "";

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[500px] w-full max-w-md mx-auto">
      {hasMatches ? (
        <div className="relative w-full h-[520px]">
          <AnimatePresence mode="popLayout">
            {initialMatches
              .slice(currentIndex, currentIndex + 2)
              .reverse()
              .map((match, index, arr) => {
                const isTop = index === arr.length - 1;
                return (
                  <SwipeCard
                    key={match.id}
                    match={match}
                    currentUserTags={currentUserTags}
                    isTop={isTop}
                    onSwipeLeft={() => handleSwipeLeft(match.id)}
                    onSwipeRight={handleSwipeRight}
                  />
                );
              })}
          </AnimatePresence>
        </div>
      ) : (
        <div className="premium-glass-card rounded-[2.5rem] p-10 text-center w-full shadow-sovereign border border-border/80 dark:border-white/5 bg-white/40 dark:bg-zinc-900/40">
          <div className="h-12 w-12 rounded-2xl bg-slate-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 flex items-center justify-center mx-auto mb-4 animate-glow-breathe">
            <Compass className="h-6 w-6 text-zinc-500" />
          </div>
          <h3 className="text-base font-black text-slate-900 dark:text-white">Deck Cleared!</h3>
          <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto leading-relaxed">
            You've swiped through all your smart recommendations. Check back later or regenerate to calculate new high-signal alignments!
          </p>
        </div>
      )}

      {/* Swipe Controls */}
      {hasMatches && (
        <div className="flex items-center justify-center gap-6 mt-6 w-full">
          <Button
            variant="outline"
            size="icon"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="h-12 w-12 rounded-full border border-border/80 bg-white/60 dark:bg-zinc-900/40 text-slate-500 hover:text-slate-800 disabled:opacity-30 shadow-md transition-all"
          >
            <Undo2 className="h-5 w-5" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={() => handleSwipeLeft(currentMatch.id)}
            disabled={isDismissing}
            className="h-16 w-16 rounded-full border-2 border-red-500/20 bg-red-500/5 text-red-500 hover:bg-red-500 hover:text-white shadow-lg hover:shadow-red-500/10 transition-all scale-95 hover:scale-100"
          >
            <X className="h-7 w-7" />
          </Button>

          <Button
            variant="gradient"
            size="icon"
            onClick={handleSwipeRight}
            className="h-16 w-16 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg hover:shadow-emerald-500/10 transition-all scale-95 hover:scale-100 flex items-center justify-center border-0"
          >
            <Heart className="h-7 w-7 fill-current" />
          </Button>
        </div>
      )}

      {/* Outreach Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="swipe-outreach-title"
              tabIndex={-1}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
              onClick={handleCloseModal}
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
                    <h3 id="swipe-outreach-title" className="font-display text-2xl font-black text-slate-900 dark:text-white">AI-Assisted Pitch</h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 font-bold mt-1 uppercase tracking-wider">Target: {titleName}</p>
                  </div>
                </div>
                <button 
                  onClick={handleCloseModal}
                  className="rounded-full p-2 bg-slate-100 dark:bg-zinc-900 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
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
                    className="w-full rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/50 p-5 text-sm font-medium text-slate-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all disabled:opacity-60 resize-none leading-relaxed"
                    placeholder="Generating highly contextual pitch based on your proof-of-work..."
                  />
                  
                  {isDrafting && (
                    <div className="absolute inset-0 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-sm flex items-center justify-center rounded-2xl">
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
                  onClick={handleCloseModal}
                  className="rounded-xl px-6 py-3 text-sm font-bold text-slate-500"
                >
                  Cancel
                </Button>
                <Button
                  variant="gradient"
                  onClick={handleSendOutreach}
                  disabled={isConnecting || isDrafting || !draftMessage.trim()}
                  className="flex items-center gap-2 rounded-xl text-white px-8 py-3 text-sm font-bold shadow-[0_8px_20px_-6px_rgba(37,99,235,0.5)]"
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
    </div>
  );
}

function SwipeCard({
  match,
  currentUserTags,
  isTop,
  onSwipeLeft,
  onSwipeRight
}: {
  match: any;
  currentUserTags: string[];
  isTop: boolean;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-150, 150], [-15, 15]);
  const opacity = useTransform(x, [-150, 0, 150], [0.5, 1, 0.5]);

  const matchPercent = Math.round(match.score);
  const isProfile = !!match.target_profile;
  const image = isProfile ? match.target_profile?.avatar_url : match.target_startup?.logo_url;
  const titleName = isProfile 
    ? match.target_profile?.full_name || `@${match.target_profile?.username}` 
    : match.target_startup?.name || "Suggested Startup";

  const targetTags = isProfile 
    ? match.target_profile?.tags?.map((t: any) => t.tag?.name).filter(Boolean) || []
    : match.target_startup?.tags?.map((t: any) => t.tag?.name).filter(Boolean) || [];

  const skillGap = analyzeSkillGap(currentUserTags, targetTags);

  const handleDragEnd = (event: any, info: any) => {
    if (info.offset.x < -100) {
      onSwipeLeft();
    } else if (info.offset.x > 100) {
      onSwipeRight();
    }
  };

  return (
    <motion.div
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      style={isTop ? { x, rotate, opacity } : {}}
      className={`absolute inset-0 w-full h-full rounded-[2.5rem] p-6 text-left premium-glass-card shadow-sovereign border border-white/10 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-2xl flex flex-col justify-between cursor-grab active:cursor-grabbing transition-all duration-300 ${
        isTop ? "z-20" : "z-10 scale-[0.95] translate-y-3 blur-[1px] opacity-70 pointer-events-none"
      }`}
    >
      <div className="space-y-4">
        {/* Top telemetry boundary */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="gradient" size="sm">
              {isProfile ? "FOUNDER" : "STARTUP"}
            </Badge>
            {matchPercent > 90 && (
              <Badge variant="outline" size="sm" dot className="border-amber-500/20 text-amber-600 dark:text-amber-500">
                <Sparkles className="h-3 w-3 mr-1" /> High Signal
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-1 text-xs font-black text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-900/60 px-3 py-1.5 rounded-full border border-slate-100 dark:border-zinc-800">
            <Award className="h-4.5 w-4.5 text-blue-500" />
            {matchPercent}% Align
          </div>
        </div>

        {/* Profile Card Header */}
        <div className="flex items-start gap-4">
          <div className="relative shrink-0">
            <CircularProgress value={matchPercent} variant="gradient" size={68} strokeWidth={4} showLabel={false} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-13 h-13 rounded-full overflow-hidden border border-border bg-white dark:bg-zinc-900">
              {image ? (
                <img src={image} className="w-full h-full object-cover" alt={titleName} />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-blue-50 dark:bg-blue-900/20 text-blue-500">
                  {isProfile ? <User className="h-5 w-5" /> : <Building2 className="h-5 w-5" />}
                </div>
              )}
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-lg font-black text-slate-900 dark:text-white leading-tight truncate">
              {titleName}
            </h3>
            {isProfile && match.target_profile?.username && (
              <Link 
                href={`/dashboard/founders/${match.target_profile.username}`}
                className="inline-flex items-center text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline mt-1"
              >
                View Full Card <ArrowUpRight className="h-3 w-3 ml-0.5" />
              </Link>
            )}
            {!isProfile && match.target_startup?.id && (
              <Link 
                href={`/dashboard/startups/${match.target_startup.id}`}
                className="inline-flex items-center text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline mt-1"
              >
                View Startup <ArrowUpRight className="h-3 w-3 ml-0.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Bio / Tagline */}
        <div className="text-xs text-slate-700 dark:text-zinc-300 leading-relaxed font-semibold line-clamp-3 bg-slate-50/50 dark:bg-zinc-900/40 p-3.5 rounded-2xl border border-slate-100/50 dark:border-zinc-800/40">
          {isProfile ? match.target_profile?.bio : match.target_startup?.tagline || "Suggested platform venture."}
        </div>

        {/* Reasons */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">Matching Signals</p>
          <div className="flex flex-wrap gap-1.5">
            {(match.reasons || ["Complementary skill matching"]).map((reason: string, i: number) => (
              <span key={i} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 dark:border-emerald-500/20 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                ● {reason}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Skill Gaps */}
      {targetTags.length > 0 && (
        <div className="border-t border-border/40 pt-4 mt-auto">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-2">Skill Gap Analysis</p>
          <div className="flex flex-wrap gap-1">
            {skillGap.matched.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="success" size="sm" className="text-[9px] py-0.5 px-1.5">
                ✓ {tag}
              </Badge>
            ))}
            {skillGap.missing.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="destructive" size="sm" className="text-[9px] py-0.5 px-1.5">
                - {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
