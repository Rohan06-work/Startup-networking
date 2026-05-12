"use client";

import { TrendingUp, Award, Rocket, Zap } from "lucide-react";
import { MomentumScore } from "@/src/domain/services/MomentumService";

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
  return (
    <div className="rounded-3xl border bg-card/50 glass-dark overflow-hidden">
      <div className="p-6 border-b flex items-center justify-between">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Momentum Leaderboard
        </h3>
        <Zap className="h-4 w-4 text-yellow-500 animate-pulse" />
      </div>
      <div className="divide-y">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors group"
          >
            <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
              {idx + 1}
            </div>
            <div className="h-10 w-10 rounded-xl bg-muted overflow-hidden">
              {item.logo_url ? (
                <img src={item.logo_url} alt={item.name} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <Rocket className="h-5 w-5 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm truncate">{item.name}</p>
              <div className="flex items-center gap-2">
                <div className="h-1.5 flex-1 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-1000" 
                    style={{ width: `${Math.min(item.score, 100)}%` }} 
                  />
                </div>
                <span className="text-[10px] font-mono font-bold text-primary">
                  {item.score.toFixed(1)}
                </span>
              </div>
            </div>
            {idx === 0 && <Award className="h-5 w-5 text-yellow-500" />}
          </div>
        ))}
      </div>
      <div className="p-4 bg-muted/30 text-center">
        <button className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors">
          View Global Rankings
        </button>
      </div>
    </div>
  );
}
