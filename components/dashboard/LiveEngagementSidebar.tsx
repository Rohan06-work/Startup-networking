"use client";

import React from "react";
import Link from "next/link";
import { 
  Calendar, Clock, Video, Sparkles, ExternalLink, 
  Flame, Bell, ArrowUpRight, Zap 
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";

export interface EngagementRadarItem {
  id: string;
  title: string;
  type: string;
  time: string;
  badge: string;
  actionLabel: string;
  href: string;
}

export function LiveEngagementSidebar({
  items = [],
}: {
  items?: EngagementRadarItem[];
}) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm text-left relative overflow-hidden">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-border/60">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <h4 className="font-display font-bold text-base text-foreground">
            Live Engagement Radar
          </h4>
        </div>
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
          LIVE DB
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {items.length === 0 ? (
          <div className="p-5 rounded-2xl border border-dashed border-border/70 bg-muted/20 text-center space-y-2">
            <p className="text-xs font-bold text-foreground">No upcoming community events or new drops yet.</p>
            <p className="text-[11px] text-muted-foreground">
              Real published startups, open roles, and community events will appear here.
            </p>
            <Link
              href="/dashboard/startups/new"
              className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              List a Startup <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        ) : (
          items.map((ev, index) => (
            <div
              key={ev.id}
              className="group p-3.5 rounded-xl border border-border/70 bg-background/60 hover:bg-muted/40 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border",
                      index === 0
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                        : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
                    )}
                  >
                    {ev.badge}
                  </span>
                  <span className="text-[10px] font-bold text-muted-foreground">{ev.type}</span>
                </div>
                <h5 className="font-bold text-xs text-foreground leading-snug group-hover:text-amber-600 dark:text-amber-400 transition-colors">
                  {ev.title}
                </h5>
                <p className="text-[11px] font-medium text-muted-foreground flex items-center gap-1 mt-1">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  {ev.time}
                </p>
              </div>

              <Link
                href={ev.href}
                className="inline-flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-300 pt-2 border-t border-border/40 dark:border-white/[0.04] transition-colors"
              >
                <span>{ev.actionLabel}</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
