"use client";

import { motion } from "framer-motion";
import { Sparkles, BrainCircuit, ShieldAlert, Award, Compass, HeartHandshake } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface SynergyWidgetProps {
  score: number;
  reasons: string[];
  userRole: string;
  otherRole: string;
  userTags: string[];
  otherTags: string[];
  userLocation: string | null;
  otherLocation: string | null;
  otherOpenToConnect: boolean;
}

export function SynergyWidget({
  score,
  reasons,
  userRole,
  otherRole,
  userTags,
  otherTags,
  userLocation,
  otherLocation,
  otherOpenToConnect,
}: SynergyWidgetProps) {
  const percentScore = Math.round(score * 100);

  // Compute breakdown percentages
  // 1. Role match: complementary is 100%, same role is 60%
  const roleScore = userRole !== otherRole ? 100 : 60;

  // 2. Skills match: based on tag overlap
  const uTags = new Set(userTags.map((t) => t.toLowerCase()));
  const oTags = new Set(otherTags.map((t) => t.toLowerCase()));
  let intersection = 0;
  uTags.forEach((t) => {
    if (oTags.has(t)) intersection++;
  });
  const totalUnique = new Set([...uTags, ...oTags]).size;
  const skillsScore = totalUnique > 0 ? Math.round((intersection / totalUnique) * 100) : 0;
  
  // Normalize skills metric to have a base of 30% if they have complementary developer/designer profiles
  const hasDev = userTags.some(t => /dev|eng|coder|soft/i.test(t)) || otherTags.some(t => /dev|eng|coder|soft/i.test(t));
  const hasDesign = userTags.some(t => /design|ui|ux|creative/i.test(t)) || otherTags.some(t => /design|ui|ux|creative/i.test(t));
  const adjustedSkillsScore = Math.min(100, skillsScore + (hasDev && hasDesign ? 40 : 15));

  // 3. Location match
  const locMatch =
    !userLocation || !otherLocation
      ? 55
      : userLocation.toLowerCase().includes("remote") || otherLocation.toLowerCase().includes("remote")
      ? 88
      : userLocation.toLowerCase() === otherLocation.toLowerCase()
      ? 100
      : 35;

  // 4. Availability fit
  const availabilityScore = otherOpenToConnect ? 100 : 45;

  const getThemeColors = (scoreVal: number) => {
    if (scoreVal >= 85) return {
      text: "text-emerald-500 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      gradient: "from-emerald-500 to-teal-500",
      accent: "text-emerald-600 dark:text-emerald-300",
      glow: "rgba(16,185,129,0.15)",
    };
    if (scoreVal >= 70) return {
      text: "text-indigo-500 dark:text-indigo-400",
      bg: "bg-indigo-500/10",
      border: "border-indigo-500/20",
      gradient: "from-indigo-500 to-blue-500",
      accent: "text-indigo-600 dark:text-indigo-300",
      glow: "rgba(99,102,241,0.15)",
    };
    return {
      text: "text-amber-500 dark:text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      gradient: "from-amber-500 to-orange-500",
      accent: "text-amber-600 dark:text-amber-300",
      glow: "rgba(245,158,11,0.15)",
    };
  };

  const colors = getThemeColors(percentScore);

  const breakdownMetrics = [
    { name: "Role Compatibility", score: roleScore, icon: Award, desc: userRole !== otherRole ? "Complementary roles" : "Shared perspective" },
    { name: "Skill Synergy", score: adjustedSkillsScore, icon: Compass, desc: intersection > 0 ? `${intersection} shared tags` : "Complementary skillsets" },
    { name: "Location Alignment", score: locMatch, icon: BrainCircuit, desc: locMatch >= 88 ? "Geographically matched" : "Global remote connection" },
    { name: "Collab Availability", score: availabilityScore, icon: HeartHandshake, desc: otherOpenToConnect ? "Open to collaborate" : "Focused building" },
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
            Synergy Analysis
          </h3>
          <p className="text-[11px] font-semibold text-muted-foreground">
            Dynamic matchmaking breakdown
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
                stroke: `url(#synergyGradient)`,
                strokeLinecap: "round",
              }}
            />
            <defs>
              <linearGradient id="synergyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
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
              Compatibility
            </span>
          </div>
        </div>

        <div className={cn(
          "mt-4 rounded-full border px-3.5 py-1 text-[10px] font-black uppercase tracking-wider",
          colors.bg,
          colors.text,
          colors.border
        )}>
          {percentScore >= 85 ? "Prime Catalyst Fit" : percentScore >= 70 ? "High Synergy" : "Synergetic Fit"}
        </div>
      </div>

      {/* Progress Bars Breakdown */}
      <div className="space-y-4 mb-6 relative z-10">
        <h4 className="text-[11px] font-black uppercase tracking-wider text-muted-foreground/80">
          Synergy Dimensions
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

      {/* Match Reasons List */}
      <div className="relative z-10 border-t border-slate-100 dark:border-zinc-800 pt-5 space-y-3">
        <h4 className="text-[11px] font-black uppercase tracking-wider text-muted-foreground/80">
          Match Telemetry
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
