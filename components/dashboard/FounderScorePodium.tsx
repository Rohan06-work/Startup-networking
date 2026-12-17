'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Flame, Zap, Award, ArrowUpRight } from 'lucide-react';
import { SynapseButton } from '@/components/ui/SynapseButton';

interface FounderScorePodiumProps {
  score: number;
  rank: number;
  streakDays: number;
  completionScore: number;
}

export function FounderScorePodium({
  score = 1450,
  rank = 42,
  streakDays = 12,
  completionScore = 85,
}: FounderScorePodiumProps) {
  return (
    <div className="relative w-full overflow-hidden rounded-synapse border border-border/80 bg-muted/60 dark:bg-card/90 p-6 shadow-2xl backdrop-blur-2xl">
      {/* Background ambient glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* XP & Ranking Info */}
        <div className="flex items-center gap-5">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 shadow-xl">
            <Trophy className="h-8 w-8" />
            <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-[10px] font-black text-slate-950">
              #{rank}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-foreground">{score.toLocaleString()} XP</span>
              <span className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                <ArrowUpRight className="w-3.5 h-3.5" />
                +14% this week
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1 font-semibold">
              <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                <Flame className="w-3.5 h-3.5" />
                {streakDays} Day Streak
              </span>
              <span>•</span>
              <span className="text-blue-600 dark:text-blue-400 font-bold">{completionScore}% Profile Quest</span>
            </div>
          </div>
        </div>

        {/* Progress Bar & Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="w-full sm:w-48 space-y-1.5">
            <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <span>Level 4 Founder</span>
              <span className="text-amber-600 dark:text-amber-400">2,000 XP Goal</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted dark:bg-slate-800">
              <motion.div
                className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-300 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(score / 2000) * 100}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              />
            </div>
          </div>

          <SynapseButton variant="accent" className="!px-4 !py-2.5 !text-xs w-full sm:w-auto whitespace-nowrap">
            <Zap className="w-3.5 h-3.5" />
            <span>Earn XP Quests</span>
          </SynapseButton>
        </div>
      </div>
    </div>
  );
}
