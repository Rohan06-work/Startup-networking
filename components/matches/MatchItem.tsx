"use client";

import React, { useState, useTransition } from "react";
import { 
  Sparkles, User, Building2, ArrowUpRight, Loader2, Send, X, Check, Handshake
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { draftAiOutreachMessage, sendAiOutreachMessage } from "@/lib/actions/growth.actions";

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

  // Triggered when opening connection dialog
  const handleOpenConnectModal = () => {
    setIsModalOpen(true);
    setDraftMessage("");
    startDraftingTransition(async () => {
      const res = await draftAiOutreachMessage(match.id);
      if (res.error || !res.data) {
        setDraftMessage(`Hi ${isProfile ? match.target_profile?.full_name?.split(" ")[0] || "there" : "team"}, I saw our fit similarity is ${matchPercent}% and I would love to connect and explore synergies!`);
      } else {
        setDraftMessage(res.data.draft);
      }
    });
  };

  // Submit AI outreach connection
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

  // Skip AI outreach and connect directly
  const handleDirectConnect = () => {
    startConnectingTransition(async () => {
      const fallbackMsg = `Hi! Let's connect on StartupSync.`;
      const res = await sendAiOutreachMessage(match.id, fallbackMsg);
      if (res.error) {
        alert("Failed to connect: " + res.error);
      } else {
        setIsModalOpen(false);
        onActionComplete(match.id, "accepted");
      }
    });
  };

  // Handle dismiss recommendation
  const handleDismiss = (e: React.FormEvent) => {
    e.preventDefault();
    startDismissingTransition(async () => {
      // Inline update database (revalidate is done inside actions, but we hide it in state immediately)
      // Since updateMatchStatus in growth.actions doesn't return value but revalidates path, we trigger callback
      const { updateMatchStatus } = await import("@/lib/actions/growth.actions");
      await updateMatchStatus(match.id, "dismissed");
      onActionComplete(match.id, "dismissed");
    });
  };

  return (
    <>
      <div className="premium-glass-card rounded-2xl p-5 sm:p-6 relative overflow-hidden border border-zinc-200/50 dark:border-white/5 hover:border-blue-500/20 transition-all duration-300 text-left">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div className="flex items-start gap-4 flex-1">
            
            {/* Left Avatar / Logo Image */}
            <div className="shrink-0">
              {image ? (
                <img 
                  src={image} 
                  className={`h-12 w-12 object-cover border border-zinc-200 dark:border-zinc-800 shadow-sm ${
                    isProfile ? "rounded-full" : "rounded-xl"
                  }`} 
                  alt="Match Logo" 
                />
              ) : (
                <div className={`flex h-12 w-12 items-center justify-center border shadow-sm ${
                  isProfile 
                    ? "rounded-full bg-blue-50/10 border-blue-500/20 text-blue-500" 
                    : "rounded-xl bg-emerald-50/10 border-emerald-500/20 text-emerald-500"
                }`}>
                  {isProfile ? <User className="h-5 w-5" /> : <Building2 className="h-5 w-5" />}
                </div>
              )}
            </div>

            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-[9px] font-black uppercase text-blue-600 dark:text-blue-400 tracking-wide">
                  {matchLabel}
                </span>
                <span className="rounded bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[9px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wide animate-pulse">
                  {matchPercent}% Fit
                </span>
              </div>
              
              <h3 className="font-display text-lg font-black text-slate-900 dark:text-white leading-tight truncate">
                {titleName}
              </h3>
              
              {/* Reasons list */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(match.reasons || ["Baseline relevance alignment matches key stacks"]).map((reason, i) => (
                  <span key={i} className="inline-flex items-center gap-1 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 px-2.5 py-1 text-[10.5px] text-zinc-650 dark:text-zinc-400 font-semibold shadow-xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-ping" />
                    {reason}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0 pl-16 md:pl-0">
            <button
              onClick={handleOpenConnectModal}
              disabled={isConnecting}
              className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Connect
            </button>
            
            <form onSubmit={handleDismiss}>
              <button
                type="submit"
                disabled={isDismissing}
                className="h-10 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/40 text-zinc-650 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-slate-900 dark:hover:text-white text-xs font-bold transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {isDismissing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Dismiss"}
              </button>
            </form>

            {isProfile && match.target_profile?.username && (
              <Link 
                className="h-10 px-4 rounded-xl border border-zinc-200 dark:border-white/5 bg-zinc-50 dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-all active:scale-95 flex items-center gap-1 cursor-pointer" 
                href={`/dashboard/founders/${match.target_profile.username}`}
              >
                Profile <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {!isProfile && match.target_startup?.id && (
              <Link 
                className="h-10 px-4 rounded-xl border border-zinc-200 dark:border-white/5 bg-zinc-50 dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-all active:scale-95 flex items-center gap-1 cursor-pointer" 
                href={`/dashboard/startups/${match.target_startup.id}`}
              >
                Startup <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* ── CONNECTION DRAFT MODAL DIALOG ── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Dark glass backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg overflow-hidden rounded-[2rem] border border-blue-500/20 bg-card p-6 shadow-2xl z-10 text-left"
            >
              {/* Header */}
              <div className="flex items-start justify-between border-b pb-4">
                <div className="flex items-center gap-2">
                  <div className="h-9 w-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <Handshake className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-black text-foreground">Connect with {titleName}</h3>
                    <p className="text-[10px] text-muted-foreground font-semibold">Initiate conversation thread with smart outreach drafting.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Message Draft Area */}
              <div className="mt-5 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5 text-blue-500 animate-pulse" />
                      AI Outreach Draft Message
                    </span>
                    {isDrafting && (
                      <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 animate-pulse flex items-center gap-1">
                        <Loader2 className="h-3 w-3 animate-spin" /> Drafting...
                      </span>
                    )}
                  </div>

                  <div className="relative">
                    <textarea
                      value={draftMessage}
                      onChange={(e) => setDraftMessage(e.target.value)}
                      rows={5}
                      disabled={isDrafting || isConnecting}
                      className="w-full rounded-xl border border-border bg-background/55 p-4 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
                      placeholder="Generating personalized outreach message based on your mutual skills..."
                    />
                    
                    {isDrafting && (
                      <div className="absolute inset-0 bg-background/30 flex items-center justify-center rounded-xl">
                        <div className="flex items-center gap-2 bg-card border px-3 py-1.5 rounded-lg shadow-sm">
                          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                          <span className="text-[10px] font-black text-muted-foreground">Reading profiles...</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-blue-500/10 bg-blue-500/[0.01] p-3 text-[10px] text-muted-foreground font-semibold flex items-center gap-2 leading-relaxed">
                  <Sparkles className="h-4 w-4 text-blue-500 shrink-0" />
                  <span>Connecting opens a shared conversation thread and forwards your custom drafted introduction instantly.</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap justify-between gap-3 pt-3 border-t">
                <button
                  onClick={handleDirectConnect}
                  disabled={isConnecting}
                  className="rounded-xl border border-border px-4 py-2.5 text-xs font-bold text-muted-foreground hover:bg-muted hover:text-foreground transition-all disabled:opacity-50 active:scale-95"
                >
                  Connect Direct (No Message)
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border border-border px-4.5 py-2.5 text-xs font-bold text-muted-foreground hover:bg-muted transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSendOutreach}
                    disabled={isConnecting || isDrafting || !draftMessage.trim()}
                    className="flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-xs font-bold shadow-md shadow-blue-500/10 transition-all disabled:opacity-50 active:scale-95"
                  >
                    {isConnecting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5 text-white" />
                        Send & Connect
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
