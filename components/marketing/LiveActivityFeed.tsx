"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Rocket, Briefcase, Coins, Sparkles, ArrowRight, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import type { ActivityFeedItem } from "@/lib/queries/landing-queries";

interface LiveActivityFeedProps {
  items: ActivityFeedItem[];
}

type ActivityFilter = "all" | ActivityFeedItem["type"];

const FILTER_OPTIONS: { id: ActivityFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "startup", label: "Ventures" },
  { id: "job", label: "Roles" },
  { id: "bounty", label: "Bounties" },
  { id: "launch", label: "Launches" },
];

function RelativeTimestamp({ timestamp }: { timestamp: string }) {
  const [formatted, setFormatted] = useState<string>("recently");

  useEffect(() => {
    try {
      setFormatted(formatDistanceToNow(new Date(timestamp), { addSuffix: true }));
    } catch {
      setFormatted("recently");
    }
  }, [timestamp]);

  return (
    <span
      suppressHydrationWarning
      className="text-[10px] text-muted-foreground whitespace-nowrap"
    >
      {formatted}
    </span>
  );
}

export function LiveActivityFeed({ items }: LiveActivityFeedProps) {
  const [filter, setFilter] = useState<ActivityFilter>("all");

  const filteredItems = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((item) => item.type === filter);
  }, [items, filter]);

  if (!items || items.length === 0) {
    return (
      <section className="py-8 bg-slate-50/50 dark:bg-zinc-950/40 border-y border-slate-200/60 dark:border-zinc-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <div className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Ready for new ventures — be the first to</span>
            <Link href="/startups/new" className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
              publish your startup &rarr;
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const getTypeIcon = (type: ActivityFeedItem["type"]) => {
    switch (type) {
      case "startup":
        return <Rocket className="h-3.5 w-3.5 text-blue-500" />;
      case "job":
        return <Briefcase className="h-3.5 w-3.5 text-indigo-500" />;
      case "bounty":
        return <Coins className="h-3.5 w-3.5 text-emerald-500" />;
      case "launch":
        return <Sparkles className="h-3.5 w-3.5 text-amber-500" />;
      default:
        return <CheckCircle className="h-3.5 w-3.5 text-slate-400" />;
    }
  };

  const getTypeBadgeClass = (type: ActivityFeedItem["type"]) => {
    switch (type) {
      case "startup":
        return "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200/60 dark:border-blue-800/40";
      case "job":
        return "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 border-indigo-200/60 dark:border-indigo-800/40";
      case "bounty":
        return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/40";
      case "launch":
        return "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/40";
      default:
        return "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300 border-slate-200 dark:border-zinc-700";
    }
  };

  return (
    <section className="py-6 bg-slate-50/70 dark:bg-zinc-950/50 border-y border-slate-200/60 dark:border-zinc-800/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                Live Network Activity
              </span>
            </div>

            <div className="flex items-center gap-1 flex-wrap" role="group" aria-label="Filter live activity">
              {FILTER_OPTIONS.map((opt) => {
                const active = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilter(opt.id)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors border",
                      active
                        ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-zinc-950 dark:border-white"
                        : "bg-white/70 dark:bg-zinc-900/70 text-muted-foreground border-border/70 hover:text-foreground",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Link
            href="/startups"
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 inline-flex items-center gap-1 group"
          >
            Browse all updates
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 bg-background/50 p-4 text-center text-xs font-semibold text-muted-foreground">
            No recent updates in this category yet.{" "}
            <button type="button" onClick={() => setFilter("all")} className="text-blue-600 dark:text-blue-400 font-bold underline">
              Show all activity
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="group flex flex-col justify-between p-3 rounded-xl border border-slate-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 hover:border-blue-400/50 dark:hover:border-blue-500/40 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${getTypeBadgeClass(
                        item.type,
                      )}`}
                    >
                      {getTypeIcon(item.type)}
                      {item.badge || item.type}
                    </span>
                    <RelativeTimestamp timestamp={item.timestamp} />
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {item.title}
                  </h4>
                </div>

                <p className="text-[11px] text-muted-foreground line-clamp-1 mt-1">
                  {item.subtitle}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
