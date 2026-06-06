"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type LiveCounts = {
  founders: number;
  startups: number;
  jobs: number;
  community: number;
};

function formatCount(value: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

async function fetchCounts() {
  const supabase = createClient();

  const [{ count: founders }, { count: startups }, { count: jobs }, { count: community }] =
    await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "founder"),
      supabase.from("startups").select("id", { count: "exact", head: true }).eq("is_published", true),
      supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "open"),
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
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, refreshCounts)
      .on("postgres_changes", { event: "*", schema: "public", table: "startups" }, refreshCounts)
      .on("postgres_changes", { event: "*", schema: "public", table: "jobs" }, refreshCounts)
      .subscribe();

    const interval = window.setInterval(refreshCounts, 15000);

    return () => {
      mounted = false;
      window.clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

  const stats = useMemo(
    () => [
      { value: formatCount(counts.founders), label: "Founders" },
      { value: formatCount(counts.startups), label: "Published Startups" },
      { value: formatCount(counts.jobs), label: "Open Jobs" },
      { value: formatCount(counts.community), label: "Community Members" },
    ],
    [counts]
  );

  return (
    <div className="mt-10 animate-fade-in" style={{ animationDelay: "0.4s" }}>
      <div className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
        Live platform counts • updated{" "}
        {isHydrated && lastUpdated
          ? new Intl.DateTimeFormat(undefined, {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            }).format(lastUpdated)
          : "just now"}
      </div>
      <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="group flex min-h-[92px] flex-col items-center justify-center rounded-2xl border border-border/70 bg-white/65 px-3 py-4 shadow-[0_12px_26px_-24px_rgba(15,23,42,0.35)] backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-primary/25 dark:bg-card/55"
          >
            <p className="font-[family-name:var(--font-display)] text-3xl font-black text-foreground transition-colors group-hover:text-primary">
              {stat.value}
            </p>
            <p className="mt-1 text-center text-[11px] font-black uppercase tracking-widest text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
