"use client";

import React, { useState } from "react";
import { MatchItem } from "./MatchItem";
import { MatchSwipeDeck } from "./MatchSwipeDeck";
import { Compass, LayoutList, Layers } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils/helpers";

interface MatchListProps {
  initialMatches: any[];
  currentUserTags: string[];
}

export function MatchList({ initialMatches, currentUserTags }: MatchListProps) {
  const [items, setItems] = useState<any[]>(initialMatches);
  const [viewMode, setViewMode] = useState<"deck" | "list">("deck"); // Default to revolutionary deck!

  const handleActionComplete = (id: string, newStatus: "accepted" | "dismissed") => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* View Switcher Toggle */}
      {items.length > 0 && (
        <div className="flex justify-end">
          <div className="inline-flex p-1 bg-slate-100/80 dark:bg-zinc-900/60 border border-slate-200/50 dark:border-zinc-800/60 rounded-xl backdrop-blur-md shadow-sm">
            <button
              onClick={() => setViewMode("deck")}
              className={cn(
                "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-black tracking-wide uppercase transition-all",
                viewMode === "deck"
                  ? "bg-white dark:bg-zinc-850 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/20"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Layers className="h-3.5 w-3.5" /> Deck View
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-black tracking-wide uppercase transition-all",
                viewMode === "list"
                  ? "bg-white dark:bg-zinc-850 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/20"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutList className="h-3.5 w-3.5" /> List View
            </button>
          </div>
        </div>
      )}

      {/* Conditionally Render Swipe Deck or List */}
      {items.length > 0 ? (
        viewMode === "deck" ? (
          <MatchSwipeDeck
            initialMatches={items}
            currentUserTags={currentUserTags}
            onActionComplete={handleActionComplete}
          />
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {items.map((match) => (
                <motion.div
                  key={match.id}
                  layout
                  initial={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, y: -15, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <MatchItem
                    match={match}
                    currentUserTags={currentUserTags}
                    onActionComplete={handleActionComplete}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )
      ) : (
        <div className="premium-glass-card rounded-[2rem] p-10 text-center bg-white/40 dark:bg-zinc-900/40 border border-border/80 dark:border-white/5">
          <div className="h-10 w-10 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 flex items-center justify-center mx-auto mb-4 animate-glow-breathe">
            <Compass className="h-5 w-5 text-zinc-500" />
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">No active matches generated</p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto leading-relaxed">
            Complete your onboarding tags and build streaking loops to let the Jaccard matching matrices calculate aligned suggestions!
          </p>
        </div>
      )}
    </div>
  );
}
