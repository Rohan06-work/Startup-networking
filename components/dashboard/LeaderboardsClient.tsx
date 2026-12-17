"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Trophy, Flame, Rocket, Star, ArrowUpRight, 
  Crown, Award, Medal, Search, User, Zap 
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils/helpers";
import { Avatar } from "@/components/shared/Avatar";

interface ProfileNode {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
}

interface FounderScoreItem {
  score: number;
  launches_count: number;
  build_streak_days: number;
  github_commits_count?: number;
  linear_tickets_completed?: number;
  stripe_revenue_usd?: number;
  profile: ProfileNode;
}

interface LaunchItem {
  id: string;
  title: string;
  votes_count: number;
  created_at: string;
  startup: {
    name: string;
    logo_url: string | null;
  } | null;
  founder: ProfileNode;
}

interface StreakItem {
  build_streak_days: number;
  github_commits_count?: number;
  linear_tickets_completed?: number;
  profile: ProfileNode;
}

interface LeaderboardListItem {
  id: string;
  name: string;
  sub: string;
  avatar: string | null;
  metric: number;
  metricLabel: string;
  githubCommits?: number;
  linearTickets?: number;
  stripeRevenue?: number;
  link: string;
  isFounder?: boolean;
  isLaunch?: boolean;
  isStreak?: boolean;
}

interface Props {
  boards: {
    founders: FounderScoreItem[];
    launches: LaunchItem[];
    streaks: StreakItem[];
  };
}

type TabType = "founders" | "launches" | "streaks";

export function LeaderboardsClient({ boards }: Props) {
  const [activeTab, setActiveTab] = useState<TabType>("founders");
  const [searchQuery, setSearchQuery] = useState("");

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setSearchQuery("");
  };

  // Extract the list based on selected tab
  const rawList: LeaderboardListItem[] = (() => {
    if (activeTab === "founders") {
      return boards.founders.map((item) => ({
        id: item.profile.id,
        name: item.profile.full_name || item.profile.username || "Anonymous Founder",
        sub: `@${item.profile.username}`,
        avatar: item.profile.avatar_url,
        metric: item.score,
        metricLabel: "Score",
        githubCommits: item.github_commits_count || undefined,
        linearTickets: item.linear_tickets_completed || undefined,
        stripeRevenue: item.stripe_revenue_usd || undefined,
        link: `/dashboard/founders/${item.profile.username}`,
        isFounder: true,
      }));
    } else if (activeTab === "launches") {
      return boards.launches.map((item) => ({
        id: item.id,
        name: item.title,
        sub: item.startup?.name || "Independent Launch",
        avatar: item.startup?.logo_url || item.founder?.avatar_url,
        metric: item.votes_count,
        metricLabel: "votes",
        link: `/dashboard/launches`,
        isLaunch: true,
      }));
    } else {
      return boards.streaks.map((item) => ({
        id: item.profile.id,
        name: item.profile.full_name || item.profile.username || "Anonymous Builder",
        sub: `@${item.profile.username}`,
        avatar: item.profile.avatar_url,
        metric: item.build_streak_days,
        metricLabel: "days active",
        githubCommits: item.github_commits_count || undefined,
        linearTickets: item.linear_tickets_completed || undefined,
        link: `/dashboard/founders/${item.profile.username}`,
        isStreak: true,
      }));
    }
  })();

  // Filter list by search query
  const filteredList = rawList.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.sub.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Split into podium (top 3) and remaining list (ranks 4+)
  const topThree = filteredList.slice(0, 3);
  const remaining = filteredList.slice(3);

  // Maximum metric value for progress bars calculations
  const maxMetricValue = filteredList[0]?.metric || 100;

  // Podium layout ordering: 2nd place on left, 1st place in center, 3rd place on right
  const podiumItems = (() => {
    if (topThree.length === 0) return [];
    const ordered = [];
    if (topThree[1]) ordered.push({ item: topThree[1], rank: 2 }); // 2nd place
    if (topThree[0]) ordered.push({ item: topThree[0], rank: 1 }); // 1st place
    if (topThree[2]) ordered.push({ item: topThree[2], rank: 3 }); // 3rd place
    return ordered;
  })();

  return (
    <div className="space-y-8">
      {/* Search and Tabs controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6">
        {/* Modern navigation tabs */}
        <div className="flex gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-zinc-900 border border-border/80 w-fit">
          {[
            { id: "founders", label: "Top Founders", icon: Trophy },
            { id: "launches", label: "Launches", icon: Rocket },
            { id: "streaks", label: "Build Streaks", icon: Flame },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id as TabType)}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-all",
                  isActive 
                    ? "bg-white dark:bg-zinc-800 text-foreground shadow-sm border border-border/40"
                    : "text-muted-foreground hover:text-foreground border border-transparent"
                )}
              >
                <Icon className={cn("h-4 w-4", isActive && (tab.id === "streaks" ? "text-orange-500" : "text-blue-500"))} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search leaderboard..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs h-10 pl-9 pr-4 rounded-xl border border-border/80 bg-white/50 dark:bg-card/50 outline-none focus:border-blue-500/55 focus:ring-2 focus:ring-blue-500/5 font-semibold transition-all text-slate-800 dark:text-zinc-200"
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab + searchQuery}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="space-y-10 text-left"
        >
          {filteredList.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-border/80 bg-card/45 p-12 text-center">
              <Trophy className="h-10 w-10 text-muted-foreground dark:text-zinc-700 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-700 dark:text-zinc-300">No ranks matching search query</p>
              <p className="mt-1 text-xs text-muted-foreground font-semibold">Try typing another builder name or project title.</p>
            </div>
          ) : (
            <>
              {/* 🏆 Podium section for Top 3 */}
              {podiumItems.length > 0 && (
                <div className="flex flex-col items-center justify-center pt-8 sm:flex-row sm:items-end sm:gap-6 md:gap-10">
                  {podiumItems.map(({ item, rank }) => {
                    const isFirst = rank === 1;
                    const isSecond = rank === 2;
                    const isThird = rank === 3;

                    return (
                      <div
                        key={item.id}
                        className={cn(
                          "flex flex-col items-center text-center transition-transform duration-300 hover:scale-[1.03] w-full max-w-[210px] sm:w-48 mb-8 sm:mb-0",
                          isFirst ? "order-1 sm:order-2 z-10" : isSecond ? "order-2 sm:order-1" : "order-3"
                        )}
                      >
                        {/* Avatar & Rank badge container */}
                        <div className="relative mb-4">
                          <div className={cn(
                            "rounded-full p-1 relative flex items-center justify-center",
                            isFirst 
                              ? "bg-gradient-to-br from-yellow-400 to-amber-500 shadow-[0_0_24px_rgba(245,158,11,0.25)]" 
                              : isSecond 
                              ? "bg-gradient-to-br from-slate-300 to-slate-400 shadow-[0_0_18px_rgba(203,213,225,0.2)]" 
                              : "bg-gradient-to-br from-orange-400 to-amber-700 shadow-[0_0_14px_rgba(194,65,12,0.15)]"
                          )}>
                            <div className="rounded-full bg-card p-1">
                              <Avatar
                                src={item.avatar}
                                name={item.name}
                                size={isFirst ? "lg" : "md"}
                                className={cn(
                                  "border-0 shadow-inner",
                                  isFirst ? "h-20 w-20" : isSecond ? "h-16 w-16" : "h-14 w-14"
                                )}
                              />
                            </div>
                          </div>

                          {/* Dynamic crown or medal indicator */}
                          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                            {isFirst ? (
                              <div className="rounded-full bg-gradient-to-r from-yellow-400 to-amber-500 p-1.5 shadow-md flex items-center justify-center text-amber-950">
                                <Crown className="h-4 w-4" />
                              </div>
                            ) : isSecond ? (
                              <div className="rounded-full bg-gradient-to-r from-slate-300 to-slate-400 p-1.5 shadow-md flex items-center justify-center text-slate-800">
                                <Award className="h-3.5 w-3.5 text-slate-800" />
                              </div>
                            ) : (
                              <div className="rounded-full bg-gradient-to-r from-orange-400 to-amber-700 p-1.5 shadow-md flex items-center justify-center text-white">
                                <Medal className="h-3 w-3 text-amber-100" />
                              </div>
                            )}
                          </div>
                          
                          {/* Circle Rank Value */}
                          <span className={cn(
                            "absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center justify-center rounded-full h-5 w-5 text-[9px] font-black uppercase text-white shadow-sm border border-white dark:border-zinc-950",
                            isFirst ? "bg-amber-500" : isSecond ? "bg-slate-400" : "bg-orange-600"
                          )}>
                            {rank}
                          </span>
                        </div>

                        {/* Text detail */}
                        <div className="space-y-1">
                          <h4 className="text-sm font-black text-slate-900 dark:text-white truncate max-w-[180px]">
                            {item.link ? (
                              <Link href={item.link} className="hover:text-blue-500 dark:hover:text-blue-600 dark:text-blue-400 transition-colors">
                                {item.name}
                              </Link>
                            ) : (
                              item.name
                            )}
                          </h4>
                          <p className="text-[10px] font-bold text-muted-foreground truncate max-w-[160px] uppercase tracking-wider">{item.sub}</p>
                          
                          <div className={cn(
                            "mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border shadow-sm",
                            isFirst 
                              ? "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
                              : isSecond
                              ? "bg-slate-500/10 border-slate-500/20 text-slate-700 dark:text-slate-400"
                              : "bg-orange-500/10 border-orange-500/20 text-orange-700 dark:text-orange-400"
                          )}>
                            {item.isStreak && <Flame className="h-3.5 w-3.5 text-orange-500 animate-pulse" />}
                            {item.isLaunch && <Rocket className="h-3.5 w-3.5 text-blue-500" />}
                            {item.metric.toFixed(item.isFounder ? 1 : 0)} {item.metricLabel}
                          </div>

                          {(item.githubCommits || item.linearTickets) && (
                            <div className="flex items-center justify-center gap-2 pt-1.5 text-[9.5px] font-mono text-muted-foreground">
                              {item.githubCommits && <span>⚡ {item.githubCommits} commits</span>}
                              {item.linearTickets && <span>✓ {item.linearTickets} shipped</span>}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 📜 Remaining rankings (4+) table list */}
              {remaining.length > 0 && (
                <div className="rounded-[2rem] border border-border bg-card/65 shadow-xl backdrop-blur-2xl overflow-hidden mt-8">
                  <div className="p-5 border-b bg-slate-50/50 dark:bg-card/30 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Ecosystem Standings</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Velocity Index</span>
                  </div>
                  <div className="divide-y divide-border/60">
                    {remaining.map((item, index) => {
                      const rank = index + 4;
                      const percentage = Math.round((item.metric / maxMetricValue) * 100);

                      return (
                        <div
                          key={item.id}
                          className="p-4.5 flex items-center gap-4 hover:bg-slate-50/40 dark:hover:bg-card/80 dark:bg-card/80 transition-all group relative overflow-hidden"
                        >
                          {/* Left visual glow indicator for top streaks */}
                          {item.isStreak && item.metric >= 10 && (
                            <div className="absolute left-0 inset-y-0 w-1 bg-gradient-to-b from-orange-500 to-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.6)]" />
                          )}

                          {/* Rank column */}
                          <span className="w-6 font-mono font-black text-xs text-muted-foreground/75 text-center">{rank}</span>

                          {/* Avatar column */}
                          <Avatar
                            src={item.avatar}
                            name={item.name}
                            size="sm"
                            className="h-9 w-9 rounded-xl border border-border/80 shadow-inner group-hover:scale-105 transition-transform"
                          />

                          {/* Name + Subtitle column */}
                          <div className="flex-1 min-w-0 pr-4">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h5 className="text-xs font-black text-slate-900 dark:text-zinc-200 group-hover:text-blue-600 dark:group-hover:text-blue-600 dark:text-blue-400 transition-colors truncate">
                                {item.link ? (
                                  <Link href={item.link}>{item.name}</Link>
                                ) : (
                                  item.name
                                )}
                              </h5>
                              {item.isStreak && item.metric >= 7 && (
                                <span className="inline-flex items-center gap-0.5 rounded bg-orange-500/10 border border-orange-500/25 px-1 py-0.5 text-[8.5px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wide">
                                  🔥 On Streak
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 mt-0.5">
                              <p className="text-[10px] text-muted-foreground truncate uppercase tracking-wider font-semibold">{item.sub}</p>
                              {item.githubCommits && (
                                <span className="text-[9px] font-mono text-blue-600 dark:text-blue-400 font-bold bg-blue-500/10 px-1.5 py-0.5 rounded">
                                  {item.githubCommits} commits
                                </span>
                              )}
                              {item.linearTickets && (
                                <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">
                                  {item.linearTickets} shipped
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Custom Progress bar / Relative indicator */}
                          <div className="hidden md:block w-48 mr-6">
                            <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-900 border border-border/50 rounded-full overflow-hidden">
                              <div
                                className={cn(
                                  "h-full rounded-full transition-all duration-1000",
                                  item.isStreak ? "bg-gradient-to-r from-orange-500 to-amber-500" : "bg-gradient-to-r from-blue-500 to-indigo-500"
                                )}
                                style={{ width: `${Math.max(5, percentage)}%` }}
                              />
                            </div>
                          </div>

                          {/* Metric index value column */}
                          <div className="text-right shrink-0 flex flex-col items-end">
                            <span className={cn(
                              "text-xs font-black flex items-center gap-1",
                              item.isStreak ? "text-orange-600 dark:text-orange-400" : "text-blue-600 dark:text-blue-400"
                            )}>
                              {item.isStreak && <Flame className="h-3.5 w-3.5 text-orange-500" />}
                              {item.metric.toFixed(item.isFounder ? 1 : 0)}
                            </span>
                            <span className="text-[8px] font-black uppercase text-muted-foreground/80 tracking-widest mt-0.5">{item.metricLabel}</span>
                          </div>

                          {/* External link hover action */}
                          {item.link && (
                            <Link href={item.link} className="p-1 rounded-lg border border-transparent hover:border-border hover:bg-background/80 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-all ml-2 shrink-0">
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
