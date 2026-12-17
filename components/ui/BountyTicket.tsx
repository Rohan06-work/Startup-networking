'use client';

import React from 'react';
import { Sparkles, Clock, Coins, Flame } from 'lucide-react';
import { SynapseButton } from './SynapseButton';
import { BountyCrucible } from './SynapseGlyphs';

interface BountyTicketProps {
  title: string;
  sponsor: string;
  rewardUsd: number;
  xp: number;
  timeRemaining: string;
  difficulty: 'Junior' | 'Senior' | '10x Architect';
  tags?: string[];
  onClaim?: () => void;
}

export function BountyTicket({
  title,
  sponsor,
  rewardUsd,
  xp,
  timeRemaining,
  difficulty,
  tags = ['Rust', 'AI', 'Next.js'],
  onClaim,
}: BountyTicketProps) {
  const getDifficultyBadge = () => {
    switch (difficulty) {
      case '10x Architect':
        return 'border-purple-500/40 bg-purple-500/10 text-purple-400';
      case 'Senior':
        return 'border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400';
      default:
        return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
    }
  };

  return (
    <div className="relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-muted/60 dark:bg-card/90 p-6 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-amber-500/30 hover:shadow-amber-500/10">
      {/* Decorative Perforation Notches */}
      <div className="absolute -left-3.5 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full bg-card dark:bg-slate-950 border-r border-border/80" />
      <div className="absolute -right-3.5 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full bg-card dark:bg-slate-950 border-l border-border/80" />

      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BountyCrucible className="w-5 h-5" />
            <span className={`rounded-md border px-2.5 py-0.5 text-xs font-bold ${getDifficultyBadge()}`}>
              {difficulty}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
            <Clock className="h-3.5 w-3.5" />
            <span>{timeRemaining}</span>
          </div>
        </div>

        <h3 className="mt-4 text-lg font-black tracking-tight text-foreground line-clamp-1">{title}</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Sponsored by <span className="font-semibold text-muted-foreground">{sponsor}</span>
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <span key={t} className="rounded-md bg-muted dark:bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              #{t}
            </span>
          ))}
        </div>
      </div>

      <div className="my-4 border-t border-dashed border-border/80" />

      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-lg font-black text-amber-600 dark:text-amber-400">
            <Coins className="h-5 w-5" />
            <span>${rewardUsd.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-purple-400 font-semibold mt-0.5">
            <Sparkles className="h-3.5 w-3.5" />
            <span>+{xp} Ecosystem XP</span>
          </div>
        </div>
        <SynapseButton variant="accent" onClick={onClaim} className="!px-4 !py-2 !text-xs">
          <Flame className="w-3.5 h-3.5" />
          <span>Claim Quest</span>
        </SynapseButton>
      </div>
    </div>
  );
}
