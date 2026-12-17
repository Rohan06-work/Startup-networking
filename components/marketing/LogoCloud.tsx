"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { FeaturedStartupItem } from "@/lib/queries/landing-queries";
import { startupHref } from "@/lib/routes/safe-redirect";

interface LogoCloudProps {
  startups?: FeaturedStartupItem[];
}

function StartupChip({ startup }: { startup: FeaturedStartupItem }) {
  const initial = startup.name.trim().charAt(0).toUpperCase() || "S";
  return (
    <Link
      href={startupHref(startup.slug || startup.id)}
      className="group relative mx-2 inline-flex shrink-0 items-center gap-2.5 rounded-xl border border-border/80 bg-card/85 px-4 py-2 text-sm font-semibold backdrop-blur-md transition-colors duration-150 hover:border-blue-500/40 hover:bg-card"
    >
      {startup.logoUrl ? (
        <img
          src={startup.logoUrl}
          alt={startup.name}
          className="h-5 w-5 shrink-0 rounded-full object-cover border border-border/60"
        />
      ) : (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">
          {initial}
        </span>
      )}
      <span className="whitespace-nowrap text-foreground font-semibold text-sm">
        {startup.name}
      </span>
      {startup.stage && (
        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {startup.stage}
        </span>
      )}
    </Link>
  );
}

function MarqueeTrack({
  items,
  reverse = false,
}: {
  items: FeaturedStartupItem[];
  reverse?: boolean;
}) {
  // Ensure one half-track is always wide enough for a seamless -50% loop, even with 1–3 startups
  const halfTrack = useMemo(() => {
    if (items.length === 0) return [];
    const minItemsPerHalf = 10;
    const repeated: FeaturedStartupItem[] = [];
    while (repeated.length < Math.max(minItemsPerHalf, items.length)) {
      repeated.push(...items);
    }
    return repeated;
  }, [items]);

  const loopDurationSeconds = Math.max(22, halfTrack.length * 3.5);

  return (
    <div className="group/marquee relative w-full overflow-hidden">
      <div
        style={{ animationDuration: `${loopDurationSeconds}s` }}
        className={`flex w-max group-hover/marquee:[animation-play-state:paused] ${
          reverse ? "animate-marquee-right" : "animate-marquee-left"
        }`}
      >
        <div className="flex shrink-0 items-center">
          {halfTrack.map((startup, i) => (
            <StartupChip key={`a-${startup.id}-${i}`} startup={startup} />
          ))}
        </div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {halfTrack.map((startup, i) => (
            <StartupChip key={`b-${startup.id}-${i}`} startup={startup} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function LogoCloud({ startups = [] }: LogoCloudProps) {
  const [liveStartups, setLiveStartups] = useState<FeaturedStartupItem[]>(startups);

  useEffect(() => {
    setLiveStartups((prev) => {
      if (startups.length === 0) return prev;
      const byId = new Map(prev.map((item) => [item.id, item]));
      for (const item of startups) {
        byId.set(item.id, item);
      }
      return Array.from(byId.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    });
  }, [startups]);

  const refreshRegisteredStartups = useCallback(async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("startups")
        .select("id, name, slug, tagline, stage, industry, team_size, website, logo_url, created_at")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(30);

      if (error || !data) return;

      const mapped: FeaturedStartupItem[] = data.map((s: any) => ({
        id: s.id,
        name: s.name,
        slug: s.slug || "",
        tagline: s.tagline ?? null,
        stage: s.stage ?? null,
        industry: s.industry ?? null,
        teamSize: s.team_size ?? null,
        website: s.website ?? null,
        logoUrl: s.logo_url ?? null,
        createdAt: s.created_at,
      }));

      setLiveStartups(mapped);
    } catch {
      // Keep existing list on transient client network errors
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();
    refreshRegisteredStartups();

    const channel = supabase
      .channel("logo-cloud-live-startups")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "startups" },
        () => {
          refreshRegisteredStartups();
        },
      )
      .subscribe();

    const interval = window.setInterval(refreshRegisteredStartups, 20000);

    return () => {
      window.clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [refreshRegisteredStartups]);

  if (liveStartups.length === 0) {
    return null;
  }

  return (
    <section
      className="w-full py-12 overflow-hidden"
      aria-label="Registered startups on StartupSync"
    >
      <div className="mb-6 flex flex-col items-center gap-2 text-center px-4">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Registered Ventures Building on StartupSync</span>
          <span className="rounded-full border border-border bg-muted/60 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-foreground">
            {liveStartups.length}
          </span>
        </div>
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background to-transparent sm:w-32" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent sm:w-32" />

        <MarqueeTrack items={liveStartups} />
      </div>
    </section>
  );
}
