"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useOptionalLandingCoordinator } from "@/components/marketing/LandingCoordinator";
import {
  motion,
  useSpring,
  useTransform,
  useInView,
} from "framer-motion";

type LiveCounts = {
  founders: number;
  startups: number;
  jobs: number;
  community: number;
};

function formatCount(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/** Animated number that renders real SSR count immediately and springs smoothly on live updates */
function AnimatedCount({ value, inView }: { value: number; inView: boolean }) {
  const springValue = useSpring(value, { stiffness: 70, damping: 20, mass: 1 });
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
  const coordinator = useOptionalLandingCoordinator();
  const setCoordinatorCounts = coordinator?.setLiveCounts;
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
      setCoordinatorCounts?.(latest);
      setLastUpdated(new Date());
    }

    refreshCounts();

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
  }, [setCoordinatorCounts]);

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
    <div>
      <div className="mb-3 flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        <span>
          Live platform counts · updated{" "}
          {isHydrated && lastUpdated
            ? new Intl.DateTimeFormat(undefined, {
                hour: "2-digit",
                minute: "2-digit",
              }).format(lastUpdated)
            : "just now"}
        </span>
      </div>
      <div
        ref={gridRef}
        className="grid grid-cols-2 gap-3 md:grid-cols-4"
      >
        {stats.map((stat) => (
          <motion.div
            key={stat.label}
            animate={pulsedKey === stat.key ? { scale: [1, 1.03, 1] } : { scale: 1 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="flex flex-col justify-between rounded-xl border border-border/80 bg-card/80 px-4 py-3.5 transition-colors hover:border-border"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {stat.label}
            </p>
            <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
              <AnimatedCount value={stat.rawValue} inView={isInView} />
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
