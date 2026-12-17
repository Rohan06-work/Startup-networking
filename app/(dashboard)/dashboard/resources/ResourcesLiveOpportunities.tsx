"use client";

import React from "react";
import { Rocket, UsersRound, ExternalLink } from "lucide-react";

interface LiveOpportunityData {
  hackathons: Array<{ title: string; url: string; tagline: string; prize: string; date: string }>;
  hnStories: Array<{ title: string; url: string; points: number; author: string; comments: number; date: string }>;
}

interface ResourcesLiveOpportunitiesProps {
  loadingLive: boolean;
  liveData: LiveOpportunityData | null;
}

export function ResourcesLiveOpportunities({
  loadingLive,
  liveData,
}: ResourcesLiveOpportunitiesProps) {
  if (loadingLive) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground font-semibold">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
        <span>Querying active hackathons & startup trends...</span>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Hackathons Column */}
      <div className="rounded-2xl border border-border/80 bg-card/85 p-5 backdrop-blur-xl shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Rocket className="h-5 w-5 text-violet-500" />
          <h3 className="font-display font-black text-slate-800 dark:text-zinc-100 uppercase tracking-wider text-xs">
            Active Global AI Hackathons
          </h3>
        </div>
        <div className="space-y-4 max-h-[600px] overflow-y-auto scrollbar-none pr-1">
          {liveData?.hackathons.map((h, i) => (
            <div
              key={i}
              className="group p-4 rounded-xl border border-border/70 hover:border-violet-500/30 bg-background/50 hover:bg-background/80 transition-all text-left"
            >
              <h4 className="font-bold text-slate-900 dark:text-zinc-100 group-hover:text-violet-500 transition-colors text-sm">
                {h.title}
              </h4>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed font-semibold">
                {h.tagline}
              </p>
              <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-border/40 text-[10px] uppercase font-black tracking-wider text-zinc-500">
                <span className="text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                  🏆 {h.prize}
                </span>
                <span>📅 {h.date}</span>
              </div>
              <a
                href={h.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex items-center justify-center gap-1.5 w-full rounded-lg bg-card/80 dark:bg-zinc-900 text-foreground py-1.5 text-xs font-bold hover:bg-zinc-800 transition-all"
              >
                Register & Build <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Hacker News Column */}
      <div className="rounded-2xl border border-border/80 bg-card/85 p-5 backdrop-blur-xl shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <UsersRound className="h-5 w-5 text-orange-500" />
          <h3 className="font-display font-black text-slate-800 dark:text-zinc-100 uppercase tracking-wider text-xs">
            Trending Startup Discussions
          </h3>
        </div>
        <div className="space-y-4 max-h-[600px] overflow-y-auto scrollbar-none pr-1">
          {liveData?.hnStories.map((s, i) => (
            <div
              key={i}
              className="group p-4 rounded-xl border border-border/70 hover:border-orange-500/30 bg-background/50 hover:bg-background/80 transition-all text-left"
            >
              <a href={s.url} target="_blank" rel="noreferrer">
                <h4 className="font-bold text-slate-900 dark:text-zinc-100 group-hover:text-orange-500 transition-colors text-sm leading-snug">
                  {s.title}
                </h4>
              </a>
              <div className="flex items-center justify-between gap-2 mt-3 text-[10px] font-black uppercase tracking-wider text-zinc-500">
                <span className="flex items-center gap-1">🧡 {s.points} points</span>
                <span className="flex items-center gap-1">💬 {s.comments} comments</span>
              </div>
              <div className="text-[9px] text-zinc-500 mt-2 font-bold flex items-center justify-between">
                <span>By @{s.author}</span>
                <span>{new Date(s.date).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
