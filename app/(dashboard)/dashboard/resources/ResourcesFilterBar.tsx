"use client";

import React from "react";
import { Search, Heart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/helpers";
import { filters, ResourceType } from "./resources-data";

interface ResourcesFilterBarProps {
  query: string;
  setQuery: (q: string) => void;
  sortBy: "fit" | "title" | "type";
  setSortBy: (sort: "fit" | "title" | "type") => void;
  showSavedOnly: boolean;
  setShowSavedOnly: (val: boolean) => void;
  bookmarkedCount: number;
  activeType: (typeof filters)[number];
  setActiveType: (t: (typeof filters)[number]) => void;
  typeCounts: Array<{ label: (typeof filters)[number]; count: number }>;
}

export function ResourcesFilterBar({
  query,
  setQuery,
  sortBy,
  setSortBy,
  showSavedOnly,
  setShowSavedOnly,
  bookmarkedCount,
  activeType,
  setActiveType,
  typeCounts,
}: ResourcesFilterBarProps) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card/75 p-4 backdrop-blur-xl shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search grants, templates, hiring, DPIIT, cloud credits..."
            className="pl-9 rounded-xl"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-border bg-background/55 p-1">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "fit" | "title" | "type")}
              className="bg-transparent text-xs font-black uppercase tracking-wider text-muted-foreground focus:outline-none px-2 py-1.5"
            >
              <option value="fit">Sort by Fit Score</option>
              <option value="title">Sort: A-Z</option>
              <option value="type">Sort by Type</option>
            </select>
          </div>

          <button
            onClick={() => setShowSavedOnly(!showSavedOnly)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-black uppercase tracking-wider transition-colors",
              showSavedOnly
                ? "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
                : "border-border bg-background/55 text-muted-foreground hover:bg-muted/70"
            )}
          >
            <Heart className={cn("h-3.5 w-3.5", showSavedOnly && "fill-red-500 text-red-500")} />
            Saved ({bookmarkedCount})
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
        {typeCounts.map((filter) => (
          <button
            key={filter.label}
            onClick={() => setActiveType(filter.label)}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[10px] font-black uppercase tracking-wider transition-all",
              activeType === filter.label
                ? "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300"
                : "border-border/80 bg-background/55 text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            )}
          >
            {filter.label}
            <span className="rounded-full bg-background/80 border border-border/40 px-1.5 py-0.5 text-[9px]">
              {filter.count}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
