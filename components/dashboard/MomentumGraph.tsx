"use client";

import { useMemo } from "react";
import { Sparkles, Zap, Flame, Award, Calendar } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface MomentumGraphProps {
  dates: string[];
}

export function MomentumGraph({ dates }: MomentumGraphProps) {
  const today = new Date();

  // Create dateMap and calculate statistics
  const { days, dateMap, currentStreak, maxStreak, totalContributions } = useMemo(() => {
    const map: Record<string, number> = {};
    dates.forEach((d) => {
      const formatted = new Date(d).toISOString().split("T")[0];
      map[formatted] = (map[formatted] || 0) + 1;
    });

    // 53 weeks * 7 days = 371 grid cells
    const gridDays = [];
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 364); // 52 weeks ago
    const dayOfWeek = startDate.getDay();
    // Roll back to the preceding Sunday
    startDate.setDate(startDate.getDate() - dayOfWeek);

    for (let i = 0; i < 371; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      const formatted = currentDate.toISOString().split("T")[0];
      const count = map[formatted] || 0;
      const isFuture = currentDate > today;

      gridDays.push({
        date: currentDate,
        formatted,
        count,
        isFuture,
      });
    }

    // Streaks calculation
    let currStreak = 0;
    let maxStr = 0;
    let tempStr = 0;

    const todayStr = today.toISOString().split("T")[0];
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    // Current Streak
    let checkDate = new Date(today);
    if ((map[todayStr] || 0) === 0) {
      if ((map[yesterdayStr] || 0) > 0) {
        checkDate = yesterday;
      } else {
        checkDate.setDate(today.getDate() + 1); // skip loop
      }
    }

    while (currStreak < 365) {
      const formatted = checkDate.toISOString().split("T")[0];
      if ((map[formatted] || 0) > 0) {
        currStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    // Max Streak
    const scanDate = new Date(today);
    scanDate.setDate(today.getDate() - 365);
    for (let i = 0; i <= 365; i++) {
      const formatted = scanDate.toISOString().split("T")[0];
      if ((map[formatted] || 0) > 0) {
        tempStr++;
        if (tempStr > maxStr) maxStr = tempStr;
      } else {
        tempStr = 0;
      }
      scanDate.setDate(scanDate.getDate() + 1);
    }

    const total = Object.values(map).reduce((sum, count) => sum + count, 0);

    return {
      days: gridDays,
      dateMap: map,
      currentStreak: currStreak,
      maxStreak: maxStr,
      totalContributions: total,
    };
  }, [dates]);

  // Color mappings based on contribution count
  const getContributionColor = (count: number, isFuture: boolean) => {
    if (isFuture) return "bg-zinc-100/30 dark:bg-zinc-800/10 cursor-not-allowed";
    if (count === 0) return "bg-zinc-200/60 hover:bg-zinc-300/80 dark:bg-card/50 dark:hover:bg-zinc-800/80";
    if (count === 1) return "bg-emerald-500/25 border border-emerald-500/20 hover:bg-emerald-500/35";
    if (count <= 3) return "bg-emerald-500/55 border border-emerald-500/40 hover:bg-emerald-500/70";
    return "bg-emerald-400 dark:bg-emerald-500 border border-emerald-400/80 hover:bg-emerald-300 dark:hover:bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.4)] animate-momentum-pulse";
  };

  const monthLabels = useMemo(() => {
    const labels: Array<{ text: string; index: number }> = [];
    let lastMonth = -1;
    days.forEach((day, index) => {
      // We only check Sunday cells to align labels with columns
      if (index % 7 === 0) {
        const month = day.date.getMonth();
        if (month !== lastMonth) {
          const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
          labels.push({
            text: MONTHS[month],
            index: Math.floor(index / 7),
          });
          lastMonth = month;
        }
      }
    });
    return labels;
  }, [days]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      className="glow-card-container rounded-3xl border border-border/80 bg-card/75 p-6 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.28)] backdrop-blur-xl text-left"
    >
      <div className="glow-card-bg" />
      <div className="relative z-10">
        <div className="flex flex-col md:flex-row gap-6 md:items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            <Flame className="h-5.5 w-5.5 text-emerald-500 signal-pulse" />
            Founder Momentum Tracker
          </h2>
          <p className="text-xs text-muted-foreground font-semibold">
            Your daily execution record: posts, build updates, and community commits.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-black uppercase tracking-wider text-slate-800 dark:text-zinc-300">
          <div className="flex items-center gap-2 rounded-xl border border-border bg-white/50 px-3 py-2 dark:bg-card/50">
            <Flame className="h-4 w-4 text-orange-500" />
            <span>Streak: {currentStreak} days</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-white/50 px-3 py-2 dark:bg-card/50">
            <Award className="h-4 w-4 text-yellow-500" />
            <span>Max Streak: {maxStreak} days</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-white/50 px-3 py-2 dark:bg-card/50">
            <Calendar className="h-4 w-4 text-blue-500" />
            <span>Total: {totalContributions} updates</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col overflow-x-auto select-none pb-2 custom-scrollbar">
        {/* Month labels row */}
        <div className="flex text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5 pl-6 relative h-4">
          {monthLabels.map((lbl, idx) => (
            <span
              key={idx}
              className="absolute"
              style={{ left: `${lbl.index * 13.5 + 24}px` }}
            >
              {lbl.text}
            </span>
          ))}
        </div>

        <div className="flex gap-1.5 items-start">
          {/* Day of week labels */}
          <div className="flex flex-col gap-[3px] text-[8px] font-black text-muted-foreground uppercase tracking-widest pr-2 pt-1.5">
            <span>Sun</span>
            <span className="invisible">Mon</span>
            <span>Tue</span>
            <span className="invisible">Wed</span>
            <span>Thu</span>
            <span className="invisible">Fri</span>
            <span>Sat</span>
          </div>

          {/* Grid columns */}
          <div className="grid grid-flow-col grid-rows-7 gap-[3px] py-1">
            {days.map((day) => (
              <div
                key={day.formatted}
                className={cn(
                  "h-2.5 w-2.5 rounded-sm transition-all duration-200 relative group cursor-pointer",
                  getContributionColor(day.count, day.isFuture)
                )}
              >
                {/* Custom Tooltip */}
                {!day.isFuture && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-30 pointer-events-none">
                    <div className="bg-muted/60 dark:bg-slate-900 text-foreground text-[10px] font-bold rounded-lg py-1.5 px-2.5 whitespace-nowrap shadow-lg border border-white/10 relative">
                      {day.count === 0 ? "No" : day.count} {day.count === 1 ? "update" : "updates"} on {day.date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-end gap-1.5 text-[10px] font-black text-muted-foreground uppercase tracking-widest select-none">
        <span>Less</span>
        <div className="h-2.5 w-2.5 rounded-sm bg-zinc-200 dark:bg-card/50" />
        <div className="h-2.5 w-2.5 rounded-sm bg-emerald-500/25 border border-emerald-500/20" />
        <div className="h-2.5 w-2.5 rounded-sm bg-emerald-500/55 border border-emerald-500/40" />
        <div className="h-2.5 w-2.5 rounded-sm bg-emerald-400 dark:bg-emerald-500" />
        <span>More</span>
      </div>
      </div>
    </section>
  );
}
