"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Sparkles, X, ChevronRight, Handshake, BrainCircuit, ShieldAlert, Award, Compass, Zap, BadgeCheck } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { truncate, cn } from "@/lib/utils/helpers";
import type { FounderWithDetails } from "@/types/app.types";

interface FounderCardProps {
  founder: FounderWithDetails;
  className?: string;
  matchScore?: number;
  matchReasons?: string[];
}

export function FounderCard({ founder, className, matchScore, matchReasons }: FounderCardProps) {
  const [showSynergy, setShowSynergy] = useState(false);

  // Normalize matchScore to scale of 0 to 100
  const effectiveScore = matchScore ?? (founder as any).match_score ?? (founder as any)?.synergyResult?.totalScore;
  const normalizedScore = effectiveScore !== undefined && effectiveScore !== null
    ? (effectiveScore <= 1 ? Math.round(effectiveScore * 100) : Math.round(effectiveScore))
    : null;

  // Determine theme styling based on synergy level
  const getSynergyTheme = (score: number) => {
    if (score >= 85) return {
      border: "hover:border-emerald-500/50 dark:hover:border-emerald-400/40",
      glow: "hover:shadow-[0_20px_40px_-15px_rgba(16,185,129,0.2)] dark:hover:shadow-[0_25px_45px_-20px_rgba(16,185,129,0.25)]",
      badge: "border-emerald-500/30 text-emerald-600 bg-emerald-500/10 dark:text-emerald-400 dark:bg-emerald-400/10",
      accent: "text-emerald-500",
      gradient: "from-emerald-500 to-teal-500",
      text: "Prime Catalyst"
    };
    if (score >= 70) return {
      border: "hover:border-indigo-500/50 dark:hover:border-indigo-400/40",
      glow: "hover:shadow-[0_20px_40px_-15px_rgba(99,102,241,0.2)] dark:hover:shadow-[0_25px_45px_-20px_rgba(99,102,241,0.25)]",
      badge: "border-indigo-500/30 text-indigo-600 bg-indigo-500/10 dark:text-indigo-400 dark:bg-indigo-400/10",
      accent: "text-indigo-500",
      gradient: "from-indigo-500 to-blue-500",
      text: "High Synergy"
    };
    return {
      border: "hover:border-slate-300 dark:hover:border-zinc-700",
      glow: "hover:shadow-lg",
      badge: "border-amber-500/30 text-amber-600 bg-amber-500/10 dark:text-amber-400 dark:bg-amber-400/10",
      accent: "text-amber-500",
      gradient: "from-amber-500 to-orange-500",
      text: "Standard Match"
    };
  };

  const theme = normalizedScore !== null ? getSynergyTheme(normalizedScore) : null;

  return (
    <>
      <motion.div
        whileHover={{ y: -5 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className={cn(
          "group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white/40 p-6 backdrop-blur-xl transition-all duration-300 dark:bg-card/40",
          normalizedScore && normalizedScore >= 85 
            ? "border-emerald-500/10 dark:border-emerald-500/5 shadow-[0_4px_20px_-10px_rgba(16,185,129,0.05)]" 
            : normalizedScore && normalizedScore >= 70
            ? "border-indigo-500/10 dark:border-indigo-500/5 shadow-[0_4px_20px_-10px_rgba(99,102,241,0.05)]"
            : "border-slate-200/80 dark:border-border/80",
          theme?.border,
          theme?.glow,
          className
        )}
      >
        {/* Shine Hover Effect */}
        <div className="card-reflection" />

        {/* Dynamic Glowing Mesh */}
        <div className={cn(
          "absolute -right-20 -top-20 h-44 w-44 rounded-full bg-gradient-to-tr opacity-[0.03] dark:opacity-[0.06] blur-2xl transition-all duration-700 group-hover:scale-150 pointer-events-none",
          theme ? theme.gradient : "from-slate-400 to-indigo-400"
        )} />

        {/* Top Highlight line */}
        {normalizedScore !== null && normalizedScore >= 85 && (
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 to-teal-400 opacity-70" />
        )}
        {normalizedScore !== null && normalizedScore >= 70 && normalizedScore < 85 && (
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 to-blue-400 opacity-70" />
        )}

        <div className="relative z-10 flex flex-col items-center text-center">
          {/* Avatar and Synergy Score Overlay */}
          <div className="relative mb-5 flex items-center justify-center">
            <div className="relative rounded-full p-1.5 bg-gradient-to-tr from-slate-100/80 to-slate-200/40 dark:from-zinc-800/80 dark:to-zinc-900/40 shadow-inner">
              <Avatar
                src={founder.avatar_url}
                name={founder.full_name}
                size="lg"
                className="relative ring-4 ring-white dark:ring-zinc-950 shadow-md transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
            {normalizedScore !== null && (
              <motion.button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowSynergy(true);
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  "absolute -bottom-1 -right-2 flex h-8 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider shadow-md transition-all duration-300 backdrop-blur-md cursor-pointer select-none",
                  theme?.badge
                )}
                title="View Match Breakdown"
              >
                <Zap className="h-3 w-3 animate-pulse text-current" />
                {normalizedScore}% Fit
              </motion.button>
            )}
          </div>

          <Link href={`/dashboard/founders/${founder.username}`} className="group/link block">
            <h3 className="font-display font-black text-slate-800 transition-colors duration-200 group-hover/link:text-indigo-600 dark:text-zinc-100 dark:group-hover/link:text-indigo-400 text-lg leading-tight flex items-center justify-center gap-1.5">
              {founder.full_name ?? founder.username}
              {founder.verification_status === "trusted" && (
                <span title="Trusted Founder" className="inline-flex shrink-0">
                  <BadgeCheck className="h-4.5 w-4.5 text-emerald-500 fill-emerald-500/10 shrink-0" />
                </span>
              )}
              {normalizedScore !== null && normalizedScore >= 85 && (
                <Sparkles className="h-4 w-4 text-emerald-500 animate-pulse shrink-0" />
              )}
            </h3>
            <p className="text-xs font-semibold text-muted-foreground mt-0.5">@{founder.username}</p>
          </Link>

          {/* Reputation XP Pill */}
          {founder.reputation_score !== undefined && founder.reputation_score !== null && (
            <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-black tracking-wider border border-amber-500/20">
              <Award className="h-3 w-3 text-amber-500" />
              <span>{founder.reputation_score} XP</span>
            </div>
          )}

          {/* Location */}
          {founder.location && (
            <div className="mt-2 flex items-center gap-1 text-[11px] font-bold text-slate-500/80 dark:text-zinc-400/80">
              <MapPin className="h-3 w-3 text-indigo-500" />
              {founder.location}
            </div>
          )}

          {/* Bio */}
          {founder.bio && (
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-zinc-300 font-medium">
              {truncate(founder.bio, 95)}
            </p>
          )}

          {/* Affiliated Startups */}
          {founder.startups && founder.startups.length > 0 && (
            <div className="mt-4 flex flex-col items-center">
              <p className="text-[9px] font-extrabold uppercase tracking-wider text-muted-foreground/60 mb-2 font-display">Building</p>
              <div className="flex -space-x-1.5">
                {founder.startups.slice(0, 3).map((s: any) => (
                  <div
                    key={s.id}
                    className="relative h-7 w-7 overflow-hidden rounded-full border-2 border-white bg-slate-100 dark:border-zinc-900 dark:bg-zinc-800 shadow-sm transition-transform duration-300 hover:scale-115 hover:z-20 cursor-pointer"
                    title={s.name}
                  >
                    {s.logo_url ? (
                      <Image
                        src={s.logo_url}
                        alt={s.name}
                        fill
                        className="object-cover"
                        sizes="28px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/5">
                        {s.name[0]}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Competency Badges */}
          {founder.tags && founder.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap justify-center gap-1.5 max-h-[72px] overflow-hidden">
              {founder.tags.slice(0, 3).map((t: any) => (
                <Badge 
                  key={t.id} 
                  variant="outline" 
                  className="text-[9px] bg-slate-50/50 hover:bg-slate-100/50 dark:bg-background/80 dark:hover:bg-zinc-900/60 dark:border-border/80 px-2 py-0.5 font-bold transition-all duration-200"
                >
                  {t.name}
                </Badge>
              ))}
              {founder.tags.length > 3 && (
                <span className="inline-flex items-center rounded-full border border-border bg-slate-50/20 px-2 py-0.5 text-[9px] font-extrabold text-slate-500 dark:text-zinc-400">
                  +{founder.tags.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Card Footer Actions */}
        <div className="relative z-10 mt-6 pt-4 border-t border-slate-150 dark:border-border/80 flex items-center justify-between w-full">
          {founder.open_to_connect ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <Handshake className="h-3 w-3" />
              Available
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700/50">
              Focused
            </span>
          )}

          <Link
            href={`/dashboard/founders/${founder.username}`}
            className="inline-flex items-center gap-1 text-xs font-black text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 group/btn transition-colors duration-200"
          >
            Connect
            <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-1" />
          </Link>
        </div>
      </motion.div>

      {/* Synergy Breakdown Drawer / Overlay */}
      <AnimatePresence>
        {showSynergy && normalizedScore !== null && theme && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSynergy(false)}
              className="absolute inset-0 bg-black/40 dark:bg-black/70 backdrop-blur-sm"
            />

            {/* Content Drawer */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-2xl backdrop-blur-xl dark:border-zinc-800 dark:bg-background/80"
            >
              {/* Top Accent Gradient Bar */}
              <div className={cn(
                "absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r",
                theme.gradient
              )} />

              {/* Close Button */}
              <button
                onClick={() => setShowSynergy(false)}
                className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground hover:bg-slate-100 hover:text-slate-600 dark:text-zinc-500 dark:hover:bg-card/80 dark:bg-zinc-900 dark:hover:text-zinc-300 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Drawer Header */}
              <div className="flex items-center gap-3.5 mb-6">
                <div className={cn("rounded-xl p-2.5 shadow-inner", theme.badge.split(" ")[2], theme.accent)}>
                  <BrainCircuit className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-display font-black text-slate-800 dark:text-zinc-100 text-lg">
                    Synergy Telemetry
                  </h4>
                  <p className="text-xs font-semibold text-muted-foreground">
                    Deep architectural compatibility score
                  </p>
                </div>
              </div>

              {/* Score Showcase */}
              <div className="mb-6 flex items-center justify-between rounded-xl bg-slate-50/50 dark:bg-card/50 p-4 border border-slate-150 dark:border-border/80">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={founder.avatar_url}
                    name={founder.full_name}
                    size="md"
                    className="ring-2 ring-indigo-500/20"
                  />
                  <div>
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-muted-foreground/60 block font-display">Target Builder</span>
                    <p className="font-black text-sm text-slate-800 dark:text-zinc-200 leading-tight">{founder.full_name ?? founder.username}</p>
                  </div>
                </div>

                <div className="text-right">
                  <div className={cn(
                    "inline-flex rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider mb-1 border",
                    theme.badge
                  )}>
                    {theme.text}
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                    {normalizedScore}%
                  </p>
                </div>
              </div>

              {/* Breakdown Details */}
              <div className="space-y-4">
                <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/70 font-display">
                  Ecosystem Alignment Vectors
                </p>
                
                {/* Visual Alignment Meters */}
                <div className="space-y-3 p-3.5 rounded-xl bg-slate-50/50 dark:bg-card/40 border border-slate-100 dark:border-border/80 mb-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-black uppercase text-slate-600 dark:text-zinc-400 font-display">
                      <span>Skills Compatibility</span>
                      <span>{Math.min(100, Math.round((normalizedScore || 85) * 1.05))}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, Math.round((normalizedScore || 85) * 1.05))}%` }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-black uppercase text-slate-600 dark:text-zinc-400 font-display">
                      <span>Goal & Value Synergy</span>
                      <span>{Math.round((normalizedScore || 78) * 0.95)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.round((normalizedScore || 78) * 0.95)}%` }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-black uppercase text-slate-600 dark:text-zinc-400 font-display">
                      <span>Geographic/Overlap Affinity</span>
                      <span>{Math.round((normalizedScore || 72) * 0.88)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-violet-500 rounded-full" style={{ width: `${Math.round((normalizedScore || 72) * 0.88)}%` }} />
                    </div>
                  </div>
                </div>

                <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/70 font-display">
                  Match Diagnostic Breakdown
                </p>
                <div className="max-h-[160px] overflow-y-auto space-y-2.5 pr-1">
                  {matchReasons && matchReasons.length > 0 ? (
                    matchReasons.map((reason, idx) => (
                      <div
                        key={idx}
                        className="flex gap-2.5 items-start text-xs text-slate-650 dark:text-zinc-300 font-semibold leading-relaxed"
                      >
                        <span className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-current",
                          theme.badge.split(" ").slice(2).join(" ")
                        )}>
                          <Sparkles className="h-3 w-3" />
                        </span>
                        <span>{reason}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex gap-2.5 items-start text-xs text-slate-500">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-muted-foreground">
                        •
                      </span>
                      <span>General ecosystem presence and industry overlap.</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Call to action */}
              <div className="mt-8 flex gap-3">
                <button
                  onClick={() => setShowSynergy(false)}
                  className="w-1/2 rounded-xl border border-slate-200 dark:border-zinc-800 py-3 text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-card/80 dark:bg-zinc-900 transition-colors"
                >
                  Dismiss
                </button>
                <Link
                  href={`/dashboard/founders/${founder.username}`}
                  onClick={() => setShowSynergy(false)}
                  className="w-1/2 rounded-xl bg-indigo-600 hover:bg-indigo-700 py-3 text-xs font-black uppercase tracking-wider text-white text-center shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all duration-200 flex items-center justify-center gap-1"
                >
                  View Profile
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
