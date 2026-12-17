"use client";

import { motion } from "framer-motion";
import { Flame, Zap, Users, Trophy, Award } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface CredibilityGaugeProps {
  scoreData: {
    score?: number;
    rank_label?: string;
    build_streak_days?: number;
    launches_count?: number;
    collaborations_count?: number;
    open_source_points?: number;
  } | null;
}

export function CredibilityGauge({ scoreData }: CredibilityGaugeProps) {
  const score = scoreData?.score ? Math.round(scoreData.score) : 42;
  const rank = scoreData?.rank_label || "Ecosystem Shipper";
  
  const subMetrics = [
    { label: "Build Streak", value: `${scoreData?.build_streak_days ?? 0} days`, icon: Flame, color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
    { label: "Shipped Launches", value: `${scoreData?.launches_count ?? 0} releases`, icon: Zap, color: "text-blue-500 bg-blue-500/10 border-blue-500/20" },
    { label: "Collaborations", value: `${scoreData?.collaborations_count ?? 0} projects`, icon: Users, color: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20" },
    { label: "OS Points", value: `${scoreData?.open_source_points ?? 0} pts`, icon: Trophy, color: "text-violet-500 bg-violet-500/10 border-violet-500/20" },
  ];

  return (
    <div className="premium-glass-card rounded-[2.5rem] p-6 text-left relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-500/[0.03] blur-[60px] rounded-full pointer-events-none transition-opacity group-hover:opacity-100 duration-500" />
      
      <h3 className="font-display font-black text-xs mb-6 uppercase tracking-widest text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
        <Award className="h-4 w-4 text-indigo-500 dark:text-indigo-400 signal-pulse" /> Telemetry Rating
      </h3>
      
      {/* Circle Radial Progress Display */}
      <div className="flex flex-col items-center justify-center text-center pb-6 border-b border-border/70 dark:border-white/5 relative z-10">
        <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-indigo-500/10 bg-card dark:bg-background/80 shadow-[0_0_30px_rgba(99,102,241,0.06)]">
          <svg className="absolute w-full h-full transform -rotate-90 scale-95">
            <circle
              cx="56"
              cy="56"
              r="48"
              className="stroke-slate-200/40 dark:stroke-zinc-850"
              strokeWidth="6"
              fill="transparent"
            />
            <motion.circle
              cx="56"
              cy="56"
              r="48"
              className="stroke-indigo-500"
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 48}
              initial={{ strokeDashoffset: 2 * Math.PI * 48 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 48 * (1 - score / 100) }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              style={{
                stroke: "url(#gaugeGradient)",
                strokeLinecap: "round",
              }}
            />
            <defs>
              <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>

          {/* Numeric Score */}
          <div className="flex flex-col items-center">
            <motion.span 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="font-display text-3xl font-black text-slate-950 dark:text-white tracking-tight"
            >
              {score}
            </motion.span>
          </div>
        </div>
        
        <p className="text-[10px] font-black text-indigo-650 dark:text-indigo-400 uppercase tracking-widest mt-4">
          {rank}
        </p>
      </div>

      {/* Breakdown Metrics */}
      <div className="mt-6 space-y-4">
        {subMetrics.map((item) => (
          <MetricRow key={item.label} item={item} />
        ))}
      </div>
    </div>
  );
}

function MetricRow({ item }: { item: any }) {
  const Icon = item.icon;
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-border/50 dark:border-white/5 last:border-0 group/row">
      <span className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-zinc-400">
        <span className={cn("inline-flex p-1.5 rounded-lg border transition-transform duration-300 group-hover/row:scale-110", item.color)}>
          <Icon className="h-3.5 w-3.5" />
        </span>
        {item.label}
      </span>
      <span className="text-xs font-black text-slate-900 dark:text-white font-mono">{item.value}</span>
    </div>
  );
}
