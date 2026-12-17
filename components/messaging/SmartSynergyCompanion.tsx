"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronDown, ChevronUp, Check, MessageSquarePlus } from "lucide-react";
import { platformIntelligenceService } from "@/src/config/dependencies";
import type { Profile } from "@/types/app.types";

interface SmartSynergyCompanionProps {
  currentUser: Profile & { tags?: string[] };
  otherUser: Profile & { tags?: string[] };
  onSelectIcebreaker: (text: string) => void;
}

export function SmartSynergyCompanion({
  currentUser,
  otherUser,
  onSelectIcebreaker,
}: SmartSynergyCompanionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Parse profiles to ProfileSignal shape
  const userSignal = {
    id: currentUser.id,
    role: (currentUser.role as any) || "candidate",
    bio: currentUser.bio,
    location: currentUser.location,
    open_to_connect: currentUser.open_to_connect ?? true,
    full_name: currentUser.full_name,
    tags: currentUser.tags || [],
  };

  const otherSignal = {
    id: otherUser.id,
    role: (otherUser.role as any) || "candidate",
    bio: otherUser.bio,
    location: otherUser.location,
    open_to_connect: otherUser.open_to_connect ?? true,
    full_name: otherUser.full_name,
    tags: otherUser.tags || [],
  };

  // Run intelligence service scoring & icebreakers
  const matchResult = platformIntelligenceService.scoreFounderMatch(userSignal, otherSignal);
  const icebreakers = platformIntelligenceService.generateIcebreakers(userSignal, otherSignal);
  const matchPercent = Math.round(matchResult.score * 100);

  const handleIcebreakerClick = (text: string, index: number) => {
    onSelectIcebreaker(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="mx-6 my-4 rounded-2xl border border-blue-500/15 dark:border-blue-500/20 bg-gradient-to-br from-blue-500/[0.02] to-cyan-500/[0.02] dark:from-blue-950/[0.05] dark:to-cyan-950/[0.03] overflow-hidden shadow-sm backdrop-blur-md">
      {/* Header (always visible) */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-5 py-3 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400">
            <Sparkles className="h-4 w-4 animate-pulse" />
          </div>
          <div className="text-left">
            <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Smart Synergy Companion
            </span>
            <p className="text-[10px] font-bold text-muted-foreground">
              AI matching compatibility score & icebreaker helper
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-1 border border-blue-500/20">
            <span className="text-xs font-black text-blue-600 dark:text-blue-400">
              {matchPercent}% Synergy
            </span>
          </div>
          {isOpen ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </button>

      {/* Collapsible Content */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="border-t border-white/5 dark:border-zinc-900/60 px-5 py-4 space-y-4">
              {/* Match Reasons */}
              <div className="text-left">
                <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground dark:text-zinc-500">
                  Why you match
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {matchResult.reasons.map((reason, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center rounded-lg bg-white/5 dark:bg-background/80 border border-white/5 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-zinc-300"
                    >
                      💡 {reason}
                    </span>
                  ))}
                </div>
              </div>

              {/* Icebreakers list */}
              <div className="text-left">
                <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground dark:text-zinc-500">
                  Suggest conversation starters (Click to insert)
                </span>
                <div className="mt-2 grid gap-2 sm:grid-cols-1">
                  {icebreakers.map((starter, index) => (
                    <button
                      key={index}
                      onClick={() => handleIcebreakerClick(starter, index)}
                      className="group flex w-full items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] dark:bg-background/80 px-4 py-2.5 hover:bg-blue-500/[0.04] hover:border-blue-500/25 transition-all text-left text-xs text-slate-800 dark:text-zinc-300"
                    >
                      <div className="shrink-0 mt-0.5 text-blue-500 group-hover:scale-110 transition-transform">
                        {copiedIndex === index ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <MessageSquarePlus className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <span className="flex-1 font-medium">{starter}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
