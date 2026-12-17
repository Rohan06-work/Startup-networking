"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, ChevronLeft, ChevronRight, MapPin, Loader2, UserPlus } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { getCompatibilityData } from "./connection-utils";

interface ConnectionsDiscoverCarouselProps {
  suggestions: any[];
  currentUserId: string;
  actionLoading: string | null;
  onSendConnectRequest: (profileId: string) => Promise<void>;
}

export function ConnectionsDiscoverCarousel({
  suggestions,
  currentUserId,
  actionLoading,
  onSendConnectRequest,
}: ConnectionsDiscoverCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [scrollState, setScrollState] = useState({ canScrollLeft: false, canScrollRight: true });

  const checkScroll = () => {
    if (carouselRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
      setScrollState({
        canScrollLeft: scrollLeft > 5,
        canScrollRight: scrollLeft + clientWidth < scrollWidth - 5,
      });
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [suggestions]);

  const scrollCarousel = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const scrollAmount = 300;
      carouselRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  if (suggestions.length === 0) return null;

  return (
    <div className="mb-10 text-left relative group">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-sm font-black tracking-widest text-slate-800 dark:text-zinc-150 uppercase">
          <Sparkles className="h-4 w-4 text-violet-500 animate-pulse" />
          Discover Suggested Builders
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground bg-slate-500/5 px-2.5 py-1 rounded-full border border-slate-200/10">
            {suggestions.length} recommendations
          </span>

          {/* Slider Arrows */}
          <div className="flex items-center gap-1">
            <button
              disabled={!scrollState.canScrollLeft}
              onClick={() => scrollCarousel("left")}
              className="p-1 rounded-lg border border-slate-200/60 dark:border-zinc-800 bg-white/60 dark:bg-background/80 text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-card/80 hover:text-slate-800 dark:hover:text-zinc-200 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              disabled={!scrollState.canScrollRight}
              onClick={() => scrollCarousel("right")}
              className="p-1 rounded-lg border border-slate-200/60 dark:border-zinc-800 bg-white/60 dark:bg-background/80 text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-card/80 hover:text-slate-800 dark:hover:text-zinc-200 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Carousel container with edge gradient masks */}
      <div className="relative">
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-slate-50/50 dark:from-zinc-950/30 to-transparent pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-slate-50/50 dark:from-zinc-950/30 to-transparent pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity" />

        <div
          ref={carouselRef}
          onScroll={checkScroll}
          className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar snap-x snap-mandatory scroll-smooth"
        >
          {suggestions.map((s: any) => {
            const profile = s.target_profile;
            const isConnecting = actionLoading === `connect-${profile.id}`;
            const { score, sharedTech } = getCompatibilityData(profile.id, currentUserId);

            return (
              <div
                key={profile.id}
                className="w-[280px] shrink-0 snap-start rounded-2xl border border-slate-250/50 dark:border-border/80 bg-white/40 dark:bg-card/40 p-4.5 relative overflow-hidden flex flex-col justify-between hover:-translate-y-1 hover:shadow-md transition-all duration-300 group"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/[0.02] blur-xl rounded-full pointer-events-none" />

                <div>
                  {/* Header: Avatar + Fit score progress ring */}
                  <div className="flex items-start justify-between mb-3">
                    <Avatar src={profile.avatar_url} name={profile.full_name} size="md" className="border border-violet-500/10" />
                    <div className="relative flex h-10 w-10 items-center justify-center shrink-0">
                      <svg className="absolute h-full w-full -rotate-90" viewBox="0 0 36 36">
                        <circle
                          cx="18"
                          cy="18"
                          r="15"
                          className="stroke-slate-200/30 dark:stroke-zinc-800/40 fill-none"
                          strokeWidth="2.5"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="15"
                          className="stroke-violet-500 fill-none transition-all duration-500"
                          strokeWidth="2.5"
                          strokeDasharray="94.2"
                          strokeDashoffset={94.2 * (1 - score / 100)}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="text-[9.5px] font-black text-violet-650 dark:text-violet-400">{score}%</span>
                    </div>
                  </div>

                  {/* Name + Username */}
                  <Link href={`/dashboard/founders/${profile.username}`} className="block group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                    <h4 className="font-extrabold text-sm text-slate-800 dark:text-zinc-150 truncate">{profile.full_name || profile.username}</h4>
                    <p className="text-[10px] text-muted-foreground font-bold">@{profile.username}</p>
                  </Link>

                  {/* Role badge */}
                  <div className="mt-2 flex flex-wrap gap-1.5 items-center">
                    <Badge variant="outline" className="text-[8px] px-1.5 py-0 uppercase tracking-widest font-black bg-blue-50/50 dark:bg-blue-950/20 border-blue-200/60 dark:border-blue-900/30 text-blue-600 dark:text-blue-400">
                      {profile.role || "Founder"}
                    </Badge>
                    {profile.location && (
                      <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-muted-foreground dark:text-zinc-550 truncate max-w-[130px]">
                        <MapPin className="h-2.5 w-2.5 shrink-0" />
                        {profile.location}
                      </span>
                    )}
                  </div>

                  {/* Short bio */}
                  <p className="mt-3 text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-2 leading-relaxed min-h-[32px]">
                    {profile.bio || "No bio description provided."}
                  </p>

                  {/* Shared tech tags */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {sharedTech.map((tech) => (
                      <span key={tech} className="text-[7.5px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 border border-slate-200/30 dark:border-border/60">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Connect Action Button */}
                <button
                  onClick={() => onSendConnectRequest(profile.id)}
                  disabled={isConnecting}
                  className="mt-4 w-full h-8.5 rounded-xl bg-violet-650 px-4 text-[10px] font-black uppercase tracking-wider text-white hover:bg-violet-750 active:scale-95 shadow-sm shadow-violet-500/10 transition-all disabled:opacity-50 flex items-center justify-center gap-1 cursor-pointer"
                >
                  {isConnecting ? <Loader2 className="h-3 w-3 animate-spin" /> : <UserPlus className="h-3.5 w-3.5" />}
                  {isConnecting ? "Connecting..." : "Connect"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
