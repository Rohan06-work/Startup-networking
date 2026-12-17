"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Cpu, Building, Users, Trophy } from "lucide-react";
import { cleanImageSrc } from "@/lib/utils/helpers";

interface StepReviewMatchesProps {
  analysisStatus: string;
  realMatches: any[];
  onComplete: () => void;
}

export function StepReviewMatches({
  analysisStatus,
  realMatches,
  onComplete,
}: StepReviewMatchesProps) {
  const router = useRouter();

  return (
    <motion.div
      key="step5"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-8 py-2 text-left"
    >
      {/* Analyzing Spinner block */}
      <div className="flex flex-col items-center justify-center text-center py-4">
        <div className="relative flex h-14 w-14 items-center justify-center">
          <span className="absolute inline-flex h-full w-full rounded-full bg-blue-500/20 opacity-75 animate-ping" />
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 border border-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.6)]">
            <Cpu className="h-5 w-5 animate-pulse" />
          </span>
        </div>
        <h3 className="font-display font-black text-foreground text-lg tracking-tight mt-5">
          Analyzing Environment Signals
        </h3>
        <p className="text-xs text-blue-600 dark:text-blue-400 font-bold uppercase tracking-widest mt-1.5 animate-pulse">
          {analysisStatus}
        </p>
      </div>

      {/* Revealed Recommendations */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2 }}
        className="space-y-4"
      >
        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Live Recommendations Segment</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {realMatches.length > 0 ? (
            realMatches.map((match) => {
              const isProfile = !!match.target_profile;
              const title = isProfile ? match.target_profile.full_name : match.target_startup?.name;
              const sub = isProfile ? (match.target_profile.role || "Synergy Match") : `${match.target_startup?.stage || "Pre-Seed"} Startup`;
              const percentage = Math.round(match.score);
              const img = isProfile
                 ? cleanImageSrc(match.target_profile.avatar_url)
                 : cleanImageSrc(match.target_startup?.logo_url);
              const description = match.reasons?.[0] || (isProfile ? match.target_profile.bio : match.target_startup?.tagline) || "High alignment fit profile";
              const link = isProfile ? `/dashboard/founders/${match.target_profile.username}` : `/dashboard/startups/${match.target_startup?.id}`;
              const label = isProfile ? "Synergy Match" : "Startup Match";

              return (
                <div key={match.id} className="premium-glass-card rounded-2xl p-4 flex flex-col justify-between h-[180px] border border-blue-500/10 hover:border-blue-500/30 transition-all duration-300">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className={`text-[9px] font-black uppercase tracking-wide ${isProfile ? "text-blue-600 dark:text-blue-400" : "text-emerald-600 dark:text-emerald-400"}`}>{label}</span>
                      <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">{percentage}% Fit</span>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      {img ? (
                        <img src={img} className="h-7 w-7 rounded-full object-cover border border-blue-500/20" alt={title} />
                      ) : (
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600/10 border border-blue-500/20 text-[10px] font-bold text-blue-600 dark:text-blue-400">
                          {isProfile ? (title || "U").slice(0, 1).toUpperCase() : <Building className="h-4 w-4" />}
                        </div>
                      )}
                      <div className="truncate flex-1 text-left">
                        <p className="text-xs font-bold text-foreground truncate">{title}</p>
                        <p className="text-[9px] text-zinc-500 font-semibold truncate">{sub}</p>
                      </div>
                    </div>
                    <p className="text-[10px] text-zinc-400 mt-2.5 font-semibold line-clamp-2 leading-relaxed">
                      {description}
                    </p>
                  </div>
                  <span
                    onClick={() => router.push(link)}
                    className="text-[9px] font-extrabold text-blue-500 flex items-center gap-1 cursor-pointer hover:underline pt-2"
                  >
                    Explore Match &rarr;
                  </span>
                </div>
              );
            })
          ) : (
            <div className="md:col-span-3 premium-glass-card rounded-2xl p-6 text-center border border-border/70">
              <p className="text-xs font-bold text-foreground">Your verified profile is ready for real matches.</p>
              <p className="text-[11px] text-muted-foreground mt-1">
                As registered founders and startups align with your stack and goals, live matches will appear in your dashboard.
              </p>
            </div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3.5 }}
          className="pt-6"
        >
          <Button
            onClick={onComplete}
            className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-[0_12px_24px_-12px_rgba(37,99,235,0.6)] animate-pulse"
          >
            Enter Sovereign Command Center
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
