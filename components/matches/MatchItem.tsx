"use client";

import React, { useState, useTransition } from "react";
import { 
  Sparkles, User, Building2, ArrowUpRight, Loader2, Send, X, ShieldCheck, Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { draftAiOutreachMessage, sendAiOutreachMessage, updateMatchStatus } from "@/lib/actions/growth.actions";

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
    } | null;
    target_startup?: {
      id: string;
      name: string;
      logo_url: string | null;
      tagline: string | null;
    } | null;
  };
  onActionComplete: (id: string, newStatus: "accepted" | "dismissed") => void;
}

const MATCH_TYPE_LABELS: Record<string, string> = {
  founder_founder: "Founder Synergy",
  founder_talent: "Talent Match",
  founder_investor: "Investor Pipeline",
  startup_talent: "Team Recruitment",
  startup_advisor: "Advisor Alignment"
};

export function MatchItem({ match, onActionComplete }: MatchItemProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");
  const [isDrafting, startDraftingTransition] = useTransition();
  const [isConnecting, startConnectingTransition] = useTransition();
  const [isDismissing, startDismissingTransition] = useTransition();
  
  const matchPercent = Math.round(match.score);
  const matchLabel = MATCH_TYPE_LABELS[match.match_type] ?? "Ecosystem Alignment";
  const isProfile = !!match.target_profile;
  const image = isProfile ? match.target_profile?.avatar_url : match.target_startup?.logo_url;
  const titleName = isProfile 
    ? match.target_profile?.full_name || `@${match.target_profile?.username}` 
    : match.target_startup?.name || "Suggested Startup";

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

  // Telemetry Visualizer logic
  const circumference = 2 * Math.PI * 24;
  const strokeDashoffset = circumference - (matchPercent / 100) * circumference;

  return (
    <>
      <div className="group premium-glass-card rounded-[2rem] p-6 relative overflow-hidden border border-white/10 dark:border-zinc-800/50 hover:border-indigo-500/30 transition-all duration-500 text-left bg-white/40 dark:bg-zinc-900/40 hover:bg-white/60 dark:hover:bg-zinc-900/60 hover:shadow-2xl hover:shadow-indigo-500/10 backdrop-blur-3xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[60px] rounded-full pointer-events-none group-hover:bg-indigo-500/10 transition-colors duration-500" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-6 flex-1">
            
            {/* Synergy Radar / Telemetry Ring */}
            <div className="relative shrink-0 flex items-center justify-center">
              <svg className="w-[84px] h-[84px] -rotate-90 transform absolute">
                <circle cx="42" cy="42" r="24" className="stroke-slate-200 dark:stroke-zinc-800" strokeWidth="3" fill="none" />
                <circle 
                  cx="42" cy="42" r="24" 
                  className="stroke-indigo-500 transition-all duration-1000 ease-out" 
                  strokeWidth="3" 
                  fill="none" 
                  strokeDasharray={circumference} 
                  strokeDashoffset={strokeDashoffset} 
                  strokeLinecap="round" 
                />
              </svg>
              <div className="relative z-10 w-16 h-16 rounded-full overflow-hidden border-2 border-white dark:border-zinc-900 shadow-md">
                {image ? (
                  <img src={image} className="w-full h-full object-cover" alt="Match Logo" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500">
                    {isProfile ? <User className="h-6 w-6" /> : <Building2 className="h-6 w-6" />}
                  </div>
                )}
              </div>
              <div className="absolute -bottom-1 bg-indigo-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-lg border border-indigo-500/50">
                {matchPercent}%
              </div>
            </div>

            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 text-[9px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider flex items-center gap-1">
                  <Activity className="h-3 w-3" />
                  {matchLabel}
                </span>
                {matchPercent > 90 && (
                  <span className="rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-[9px] font-black uppercase text-amber-600 dark:text-amber-500 tracking-wider flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    High Signal
                  </span>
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
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleDismiss}
              disabled={isDismissing}
              className="h-12 w-12 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center transition-all hover:bg-slate-100 dark:hover:bg-zinc-800 disabled:opacity-50"
            >
              {isDismissing ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-5 w-5" />}
            </button>

            <button
              onClick={handleOpenConnectModal}
              disabled={isConnecting}
              className="h-12 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-all shadow-[0_4px_15px_-3px_rgba(79,70,229,0.4)] hover:shadow-[0_8px_20px_-6px_rgba(79,70,229,0.5)] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 flex items-center gap-2"
            >
              <Sparkles className="h-4 w-4" />
              1-Click Intro
            </button>
            
            {isProfile && match.target_profile?.username && (
              <Link 
                className="h-12 w-12 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 text-slate-700 dark:text-zinc-300 flex items-center justify-center transition-all hover:bg-slate-100 dark:hover:bg-zinc-800" 
                href={`/dashboard/founders/${match.target_profile.username}`}
              >
                <ArrowUpRight className="h-5 w-5" />
              </Link>
            )}
            {!isProfile && match.target_startup?.id && (
              <Link 
                className="h-12 w-12 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 text-slate-700 dark:text-zinc-300 flex items-center justify-center transition-all hover:bg-slate-100 dark:hover:bg-zinc-800" 
                href={`/dashboard/startups/${match.target_startup.id}`}
              >
                <ArrowUpRight className="h-5 w-5" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* ── CONNECTION DRAFT MODAL DIALOG ── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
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
                  <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-black text-slate-900 dark:text-white">AI-Assisted Pitch</h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 font-bold mt-1 uppercase tracking-wider">Target: {titleName}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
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
                    className="w-full rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/50 p-5 text-sm font-medium text-slate-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all disabled:opacity-60 resize-none leading-relaxed"
                    placeholder="Generating highly contextual pitch based on your proof-of-work..."
                  />
                  
                  {isDrafting && (
                    <div className="absolute inset-0 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-sm flex items-center justify-center rounded-2xl">
                      <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 px-4 py-2.5 rounded-xl shadow-lg">
                        <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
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
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl px-6 py-3 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-all active:scale-95"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendOutreach}
                  disabled={isConnecting || isDrafting || !draftMessage.trim()}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 text-sm font-bold shadow-[0_8px_20px_-6px_rgba(79,70,229,0.5)] transition-all hover:-translate-y-0.5 disabled:opacity-50 active:scale-95 disabled:hover:translate-y-0"
                >
                  {isConnecting ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</>
                  ) : (
                    <><Send className="h-4 w-4" /> 1-Click Send</>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
