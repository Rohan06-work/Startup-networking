"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/helpers";
import { QUICK_SEARCH_TAGS } from "./connection-utils";

export type TabType = "connections" | "received" | "sent";

interface ConnectionsFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  roleFilter: string;
  onRoleFilterChange: (role: string) => void;
  sortBy: "recent" | "oldest" | "name";
  onSortByChange: (sortBy: "recent" | "oldest" | "name") => void;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  counts: {
    connections: number;
    received: number;
    sent: number;
  };
}

export function ConnectionsFilterBar({
  searchQuery,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  sortBy,
  onSortByChange,
  activeTab,
  onTabChange,
  counts,
}: ConnectionsFilterBarProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 bg-white/40 dark:bg-card/40 p-4 border border-slate-200/50 dark:border-border/60 rounded-2xl backdrop-blur-md">
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        {/* Search */}
        <div className="relative flex-1 group text-left">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Filter by name, role, bio, skills..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 h-10 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100/60 dark:bg-background/80 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
        </div>

        {/* Advanced Pills & Sorting */}
        <div className="flex gap-4 flex-wrap items-center justify-between lg:justify-end">
          {/* Filter by Role Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-black text-muted-foreground dark:text-zinc-550 uppercase tracking-widest mr-1">Filter:</span>
            {(
              [
                { value: "all", label: "All" },
                { value: "founder", label: "Founders" },
                { value: "investor", label: "Investors" },
                { value: "candidate", label: "Candidates" },
              ] as const
            ).map((role) => {
              const isActive = roleFilter === role.value;
              return (
                <button
                  key={role.value}
                  onClick={() => onRoleFilterChange(role.value)}
                  className={cn(
                    "px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer",
                    isActive
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/10 active:scale-95"
                      : "bg-slate-100/50 dark:bg-background/80 text-slate-500 dark:text-zinc-400 border-slate-200/10 dark:border-border/80 hover:bg-slate-200/60 dark:hover:bg-card/80 hover:text-slate-800 dark:hover:text-zinc-200"
                  )}
                >
                  {role.label}
                </button>
              );
            })}
          </div>

          {/* Sort Order */}
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground dark:text-zinc-550 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as "recent" | "oldest" | "name")}
              className="h-10 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100/60 dark:bg-background/80 px-3 text-xs font-bold text-slate-700 dark:text-zinc-300 outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer"
            >
              <option value="recent">Recently connected</option>
              <option value="oldest">Connected longest</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quick Search Tag Suggestions */}
      <div className="flex items-center gap-1.5 flex-wrap border-t border-slate-200/20 dark:border-border/50 pt-2.5 text-left">
        <span className="text-[9px] font-black text-muted-foreground dark:text-zinc-550 uppercase tracking-widest mr-1 flex items-center gap-0.5">
          <Search className="h-2.5 w-2.5" /> Quick Filter:
        </span>
        {QUICK_SEARCH_TAGS.map((tag) => {
          const isMatching = searchQuery.toLowerCase() === tag.toLowerCase();
          return (
            <button
              key={tag}
              onClick={() => onSearchChange(isMatching ? "" : tag)}
              className={cn(
                "text-[9px] font-black uppercase tracking-wider px-2 py-1 rounded-lg border transition-all cursor-pointer",
                isMatching
                  ? "bg-blue-500/10 border-blue-500/35 text-blue-600 dark:text-blue-400"
                  : "bg-slate-500/5 border-slate-200/10 hover:border-slate-350 dark:hover:border-zinc-700 text-slate-500 dark:text-zinc-400"
              )}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {/* Tab Controllers */}
      <div className="flex p-1 bg-slate-100/80 dark:bg-background/80 rounded-xl border border-slate-200/50 dark:border-border/80 w-full sm:w-auto self-start mt-2 md:mt-0 relative overflow-hidden">
        {(
          [
            { id: "connections", label: "Connections", count: counts.connections },
            { id: "received", label: "Received", count: counts.received },
            { id: "sent", label: "Sent Requests", count: counts.sent },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                onTabChange(tab.id);
                onSearchChange("");
              }}
              className={cn(
                "flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all relative cursor-pointer",
                isActive ? "text-blue-600 dark:text-blue-400 font-extrabold" : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabPill"
                  className="absolute inset-0 bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-slate-200/40 dark:border-border/60"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
              <span
                className={cn(
                  "relative z-10 text-[9px] px-1.5 py-0.5 rounded-full font-bold",
                  isActive
                    ? "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300"
                    : "bg-slate-200 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400"
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
