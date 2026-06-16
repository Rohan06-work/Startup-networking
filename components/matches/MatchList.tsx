"use client";

import React, { useState } from "react";
import { MatchItem } from "./MatchItem";
import { Compass } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface MatchListProps {
  initialMatches: any[];
  currentUserTags: string[];
}

export function MatchList({ initialMatches, currentUserTags }: MatchListProps) {
  const [items, setItems] = useState<any[]>(initialMatches);

  const handleActionComplete = (id: string, newStatus: "accepted" | "dismissed") => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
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
            <MatchItem match={match} currentUserTags={currentUserTags} onActionComplete={handleActionComplete} />
          </motion.div>
        ))}
      </AnimatePresence>

      {items.length === 0 && (
        <div className="premium-glass-card rounded-[2rem] p-10 text-center">
          <div className="h-10 w-10 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 flex items-center justify-center mx-auto mb-4">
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
