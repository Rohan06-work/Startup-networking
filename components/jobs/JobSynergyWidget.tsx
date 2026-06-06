"use client";

import { motion } from "framer-motion";
import { Sparkles, BrainCircuit, ShieldAlert, BadgeDollarSign, Compass, Laptop } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface JobSynergyWidgetProps {
  score: number;
  reasons: string[];
  userRemotePreference: string;
  jobIsRemote: boolean;
  userLocation: string | null;
  jobLocation: string | null;
  userPreferredSalaryMin: number | null;
  jobSalaryMin: number | null;
  jobSalaryMax: number | null;
}

export function JobSynergyWidget({
  score,
  reasons,
  userRemotePreference,
  jobIsRemote,
  userLocation,
  jobLocation,
  userPreferredSalaryMin,
  jobSalaryMin,
  jobSalaryMax,
}: JobSynergyWidgetProps) {
  const percentScore = Math.round(score * 100);

  // Compute sub scores based on intelligence service logic
  // 1. Remote Alignment
  const remoteScoreVal =
    userRemotePreference === "any" || userRemotePreference === "hybrid"
      ? 80
      : userRemotePreference === "remote"
      ? (jobIsRemote ? 100 : 25)
      : (jobIsRemote ? 45 : 100);

  // 2. Location Fit
  const locationScoreVal =
    !userLocation || !jobLocation
      ? 55
      : jobLocation.toLowerCase().includes("remote")
      ? 88
      : userLocation.toLowerCase() === jobLocation.toLowerCase()
      ? 100
      : 35;

  // 3. Salary Match
  let salaryScoreVal = 62;
  if (userPreferredSalaryMin && (jobSalaryMin || jobSalaryMax)) {
    const effectiveMax = jobSalaryMax ?? jobSalaryMin ?? 0;
    const effectiveMin = jobSalaryMin ?? jobSalaryMax ?? 0;
    if (effectiveMax >= userPreferredSalaryMin) salaryScoreVal = 100;
    else if (effectiveMin >= userPreferredSalaryMin * 0.85) salaryScoreVal = 75;
    else salaryScoreVal = 35;
  }

  // 4. Skills match (approximate from overall score)
  const skillsScoreVal = Math.min(100, Math.round(percentScore * 1.1));

  const getThemeColors = (scoreVal: number) => {
    if (scoreVal >= 85) return {
      text: "text-emerald-500 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      accent: "text-emerald-600 dark:text-emerald-300",
      glow: "rgba(16,185,129,0.15)",
    };
    if (scoreVal >= 70) return {
      text: "text-indigo-500 dark:text-indigo-400",
      bg: "bg-indigo-500/10",
      border: "border-indigo-500/20",
      accent: "text-indigo-600 dark:text-indigo-300",
      glow: "rgba(99,102,241,0.15)",
    };
    return {
      text: "text-amber-500 dark:text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      accent: "text-amber-600 dark:text-amber-300",
      glow: "rgba(245,158,11,0.15)",
    };
  };

  const colors = getThemeColors(percentScore);

  const breakdownMetrics = [
    { name: "Skills Compatibility", score: skillsScoreVal, icon: Compass, desc: "Keyword and experience overlap" },
    { name: "Remote Preference", score: remoteScoreVal, icon: Laptop, desc: jobIsRemote ? "Remote opening" : "On-site/Hybrid opening" },
    { name: "Location Alignment", score: locationScoreVal, icon: BrainCircuit, desc: locationScoreVal >= 88 ? "Geographically matched" : "Global context" },
    { name: "Compensation Fit", score: salaryScoreVal, icon: BadgeDollarSign, desc: "Salary expectations alignment" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={cn(
        "rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 shadow-lg relative overflow-hidden"
      )}
      style={{ boxShadow: `0 20px 40px -15px ${colors.glow}` }}
    >
      {/* Glow Effects */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-br from-indigo-500/10 to-transparent blur-3xl rounded-full pointer-events-none" />

      {/* Header */}
      <div className="flex items-center gap-3.5 mb-6 relative z-10">
        <div className={cn("rounded-xl p-2.5 shadow-inner", colors.bg, colors.text)}>
          <BrainCircuit className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display font-black text-slate-800 dark:text-zinc-100 text-base leading-tight">
            Role Synergy
          </h3>
          <p className="text-[11px] font-semibold text-muted-foreground">
            Bespoke qualification matching
          </p>
        </div>
      </div>

      {/* Circle / Radial Progress */}
      <div className="flex flex-col items-center justify-center py-4 mb-6 relative z-10">
        <div className="relative flex items-center justify-center">
          <svg className="w-32 h-32 transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="52"
              className="stroke-slate-100 dark:stroke-zinc-800"
              strokeWidth="8"
              fill="transparent"
            />
            <motion.circle
              cx="64"
              cy="64"
              r="52"
              className="stroke-indigo-500"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 52}
              initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 52 * (1 - percentScore / 100) }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              style={{
                stroke: `url(#jobSynergyGradient)`,
                strokeLinecap: "round",
              }}
            />
            <defs>
              <linearGradient id="jobSynergyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-black text-slate-800 dark:text-white leading-none">
              {percentScore}%
            </span>
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mt-1.5 font-display">
              Role Match
            </span>
          </div>
        </div>

        <div className={cn(
          "mt-4 rounded-full border px-3.5 py-1 text-[10px] font-black uppercase tracking-wider",
          colors.bg,
          colors.text,
          colors.border
        )}>
          {percentScore >= 85 ? "Excellent Match" : percentScore >= 70 ? "Strong Synergy" : "Good Fit"}
        </div>
      </div>

      {/* Progress Bars Breakdown */}
      <div className="space-y-4 mb-6 relative z-10">
        <h4 className="text-[11px] font-black uppercase tracking-wider text-muted-foreground/80">
          Match Dimensions
        </h4>
        <div className="space-y-3">
          {breakdownMetrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <div key={metric.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-bold text-slate-700 dark:text-zinc-300">{metric.name}</span>
                  </div>
                  <span className="font-extrabold text-slate-900 dark:text-zinc-100">{metric.score}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.score}%` }}
                    transition={{ duration: 1, delay: 0.2 }}
                    className="h-full bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full"
                  />
                </div>
                <p className="text-[9px] font-medium text-muted-foreground/80 pl-5 leading-none">
                  {metric.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Salary Benchmark Synergy Gauge */}
      {userPreferredSalaryMin && (jobSalaryMin || jobSalaryMax) && (
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-zinc-800/80 relative z-10">
          <h4 className="text-[11px] font-black uppercase tracking-wider text-muted-foreground/80 mb-3">
            Market Salary Benchmark
          </h4>
          <div className="rounded-xl bg-slate-50/50 dark:bg-zinc-950/20 p-3.5 border border-slate-200/40 dark:border-zinc-800/40">
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-650 dark:text-zinc-400 mb-3">
              <span className="flex items-center gap-1">
                <BadgeDollarSign className="h-3.5 w-3.5 text-emerald-500" />
                Budget vs Expectation
              </span>
              <span className="font-extrabold text-slate-900 dark:text-zinc-200">
                {Math.round((jobSalaryMin || 0) >= userPreferredSalaryMin ? 100 : ((jobSalaryMin || 1) / userPreferredSalaryMin) * 100)}% Match
              </span>
            </div>
            
            <div className="space-y-3.5">
              {/* Target Position Salary Range */}
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] font-bold text-muted-foreground/90 uppercase">
                  <span>Position Range</span>
                  <span className="text-slate-800 dark:text-zinc-200 font-extrabold">
                    ${((jobSalaryMin || 0)/1000).toFixed(0)}k - ${((jobSalaryMax || jobSalaryMin || 0)/1000).toFixed(0)}k
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full" 
                    style={{ width: `${Math.min(100, Math.round(((jobSalaryMin || 0) / 200000) * 100))}%` }} 
                  />
                </div>
              </div>

              {/* Your Preferred Minimum */}
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] font-bold text-muted-foreground/90 uppercase">
                  <span>Your Expectation</span>
                  <span className="text-indigo-650 dark:text-indigo-400 font-extrabold">
                    ${(userPreferredSalaryMin/1000).toFixed(0)}k+
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 rounded-full" 
                    style={{ width: `${Math.min(100, Math.round((userPreferredSalaryMin / 200000) * 100))}%` }} 
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Match Reasons List */}
      <div className="relative z-10 border-t border-slate-100 dark:border-zinc-800 pt-5 space-y-3">
        <h4 className="text-[11px] font-black uppercase tracking-wider text-muted-foreground/80">
          Synergy Telemetry
        </h4>
        <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
          {reasons.map((reason, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-[11px] leading-relaxed text-slate-600 dark:text-zinc-400 font-medium">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400 shrink-0 mt-0.5" />
              <span>{reason}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
