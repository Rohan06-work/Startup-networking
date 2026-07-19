"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  motion,
  useSpring,
  useTransform,
  useInView,
  AnimatePresence,
} from "framer-motion";

type LiveCounts = {
  founders: number;
  startups: number;
  jobs: number;
  community: number;
};

const ACCENT_BORDERS = [
  "border-blue-500/30 hover:border-blue-500/50 shadow-blue-500/5",
  "border-violet-500/30 hover:border-violet-500/50 shadow-violet-500/5",
  "border-emerald-500/30 hover:border-emerald-500/50 shadow-emerald-500/5",
  "border-amber-500/30 hover:border-amber-500/50 shadow-amber-500/5",
] as const;

const ACCENT_GRADIENT_TOPS = [
  "from-blue-500/20 to-blue-500/0",
  "from-violet-500/20 to-violet-500/0",
  "from-emerald-500/20 to-emerald-500/0",
  "from-amber-500/20 to-amber-500/0",
] as const;

function formatCount(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/** Animated number that springs from 0 → target when it enters the viewport */
function AnimatedCount({ value, inView }: { value: number; inView: boolean }) {
  const springValue = useSpring(0, { stiffness: 60, damping: 18, mass: 1.2 });
  const display = useTransform(springValue, (v) =>
    formatCount(Math.round(v))
  );

  useEffect(() => {
    if (inView) {
      springValue.set(value);
    }
  }, [inView, value, springValue]);

  return <motion.span>{display}</motion.span>;
}

async function fetchCounts() {
  const supabase = createClient();

  const [
    { count: founders },
    { count: startups },
    { count: jobs },
    { count: community },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "founder"),
    supabase
      .from("startups")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true),
    supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("status", "open"),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
  ]);

  return {
    founders: founders ?? 0,
    startups: startups ?? 0,
    jobs: jobs ?? 0,
    community: community ?? 0,
  } satisfies LiveCounts;
}

export function LiveStats({ initial }: { initial: LiveCounts }) {
  const [counts, setCounts] = useState<LiveCounts>(initial);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [pulsedKey, setPulsedKey] = useState<string | null>(null);
  const prevCountsRef = useRef<LiveCounts>(initial);
  const gridRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(gridRef, { once: true, margin: "-60px" });

  useEffect(() => {
    let mounted = true;
    const supabase = createClient();
    setIsHydrated(true);

    async function refreshCounts() {
      const latest = await fetchCounts();
      if (!mounted) return;
      setCounts(latest);
      setLastUpdated(new Date());
    }

    const channel = supabase
      .channel("landing-live-counts")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        refreshCounts
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "startups" },
        refreshCounts
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "jobs" },
        refreshCounts
      )
      .subscribe();

    const interval = window.setInterval(refreshCounts, 15000);

    return () => {
      mounted = false;
      window.clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

  // Detect which stat changed for the pulse-on-change animation
  useEffect(() => {
    const prev = prevCountsRef.current;
    const keys = Object.keys(counts) as (keyof LiveCounts)[];
    for (const key of keys) {
      if (counts[key] !== prev[key]) {
        setPulsedKey(key);
        const timeout = setTimeout(() => setPulsedKey(null), 500);
        prevCountsRef.current = counts;
        return () => clearTimeout(timeout);
      }
    }
    prevCountsRef.current = counts;
  }, [counts]);

  const stats = useMemo(
    () => [
      {
        rawValue: counts.founders,
        label: "Founders",
        key: "founders" as keyof LiveCounts,
      },
      {
        rawValue: counts.startups,
        label: "Published Startups",
        key: "startups" as keyof LiveCounts,
      },
      {
        rawValue: counts.jobs,
        label: "Open Jobs",
        key: "jobs" as keyof LiveCounts,
      },
      {
        rawValue: counts.community,
        label: "Community Members",
        key: "community" as keyof LiveCounts,
      },
    ],
    [counts]
  );

  return (
    <div className="mt-10 animate-fade-in" style={{ animationDelay: "0.4s" }}>
      <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
        {/* Animated live indicator with ring pulse */}
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-[ping_1.5s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full bg-emerald-400 opacity-60" />
          <span className="absolute inline-flex h-full w-full animate-[ping_1.5s_cubic-bezier(0,0,0.2,1)_infinite_0.4s] rounded-full bg-emerald-400 opacity-30" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]" />
        </span>
        <span>
          Live platform counts • updated{" "}
          {isHydrated && lastUpdated
            ? new Intl.DateTimeFormat(undefined, {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              }).format(lastUpdated)
            : "just now"}
        </span>
      </div>
      <div
        ref={gridRef}
        className="mx-auto grid max-w-4xl grid-cols-2 gap-3 md:grid-cols-4"
      >
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            animate={
              pulsedKey === stat.key
                ? { scale: [1, 1.06, 1] }
                : { scale: 1 }
            }
            transition={{ duration: 0.4, ease: "easeOut" }}
            className={`group relative flex min-h-[92px] flex-col items-center justify-center overflow-hidden rounded-2xl border bg-white/65 px-3 py-4 shadow-[0_12px_26px_-24px_rgba(15,23,42,0.35)] backdrop-blur-xl transition-all hover:-translate-y-0.5 dark:bg-card/55 ${ACCENT_BORDERS[i]}`}
          >
            {/* Gradient accent top edge */}
            <div
              className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${ACCENT_GRADIENT_TOPS[i]}`}
            />

            <p className="font-[family-name:var(--font-display)] text-3xl font-black text-foreground transition-colors group-hover:text-primary">
              <AnimatedCount value={stat.rawValue} inView={isInView} />
            </p>
            <p className="mt-1 text-center text-[11px] font-black uppercase tracking-widest text-muted-foreground">
              {stat.label}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
