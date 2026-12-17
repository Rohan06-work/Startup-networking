"use client";

import { TrendingUp, Award, Rocket, Zap, ChevronUp, ChevronDown, Minus } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils/helpers";

interface Props {
  items: {
    id: string;
    name: string;
    logo_url: string | null;
    score: number;
    trend: "up" | "down" | "stable";
  }[];
}

export function Leaderboard({ items }: Props) {
  const maxScore = items[0]?.score || 100;

  return (
    <div className="rounded-[2rem] border border-border/80 bg-white/40 dark:bg-card/40 backdrop-blur-2xl shadow-xl overflow-hidden text-left relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.02] to-transparent pointer-events-none" />
      
      <div className="p-5 border-b border-border/60 flex items-center justify-between relative z-10">
        <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 text-slate-800 dark:text-zinc-200">
          <TrendingUp className="h-4 w-4 text-blue-500" />
          Momentum Index
        </h3>
        <Zap className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
      </div>

      <div className="divide-y divide-border/50 relative z-10">
        {items.map((item, idx) => {
          const percentage = Math.round((item.score / maxScore) * 100);
          return (
            <div
              key={item.id}
              className="p-4 flex items-center gap-3.5 hover:bg-slate-50/50 dark:hover:bg-card dark:bg-background/80 transition-all group/item"
            >
              {/* Rank visual tag */}
              <div className={cn(
                "flex items-center justify-center h-6 w-6 rounded-lg text-[10px] font-black leading-none shrink-0 shadow-sm border",
                idx === 0 
                  ? "bg-amber-500/15 border-amber-500/25 text-amber-600 dark:text-amber-400"
                  : idx === 1
                  ? "bg-slate-300/15 border-slate-300/25 text-slate-700 dark:text-slate-400"
                  : idx === 2
                  ? "bg-orange-500/15 border-orange-500/25 text-orange-700 dark:text-orange-400"
                  : "bg-slate-100 dark:bg-zinc-800 border-border text-slate-500 dark:text-zinc-500"
              )}>
                {idx + 1}
              </div>

              {/* Avatar picture */}
              <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-border overflow-hidden shrink-0 group-hover/item:scale-105 transition-transform">
                {item.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.logo_url} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Rocket className="h-4.5 w-4.5 text-muted-foreground/80" />
                  </div>
                )}
              </div>

              {/* Progress bar and titles */}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-xs text-slate-900 dark:text-zinc-200 truncate leading-none mb-1.5">{item.name}</p>
                <div className="flex items-center gap-2">
                  <div className="h-1 flex-1 bg-slate-100 dark:bg-zinc-950 border border-border/30 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-1000" 
                      style={{ width: `${Math.max(5, percentage)}%` }} 
                    />
                  </div>
                  <span className="text-[9px] font-mono font-black text-blue-600 dark:text-blue-400 shrink-0">
                    {item.score.toFixed(1)}
                  </span>
                </div>
              </div>

              {/* Trend Icon indicators */}
              <div className="shrink-0 flex items-center justify-center w-5">
                {item.trend === "up" ? (
                  <ChevronUp className="h-4 w-4 text-emerald-500 drop-shadow-sm" />
                ) : item.trend === "down" ? (
                  <ChevronDown className="h-4 w-4 text-rose-500 drop-shadow-sm" />
                ) : (
                  <Minus className="h-3.5 w-3.5 text-slate-350 dark:text-zinc-650" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 bg-slate-50/50 dark:bg-card/30 text-center border-t border-border/50 relative z-10">
        <Link href="/dashboard/leaderboards">
          <button className="text-[10px] font-black uppercase tracking-wider text-blue-600 hover:text-blue-700 dark:text-blue-400 transition-colors">
            View Global Rankings &rarr;
          </button>
        </Link>
      </div>
    </div>
  );
}
