"use client";

import * as React from "react";
import { 
  Users, 
  Building2, 
  Briefcase, 
  Sparkles, 
  MessageSquare, 
  Shield, 
  CheckCircle2, 
  CircleDashed,
  Activity,
  Target,
  Zap,
  GitCommit,
  DollarSign,
  type LucideIcon 
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { cn } from "@/lib/utils";

const iconMap = {
  users: Users,
  building: Building2,
  briefcase: Briefcase,
  sparkles: Sparkles,
  message: MessageSquare,
  shield: Shield,
  check: CheckCircle2,
  circle: CircleDashed,
  activity: Activity,
  target: Target,
  zap: Zap,
  gitCommit: GitCommit,
  dollarSign: DollarSign,
};

interface StatCardProps {
  label: string;
  value: number;
  icon: keyof typeof iconMap | LucideIcon;
  trend?: { value: number; label: string; direction: "up" | "down" | "neutral" };
  format?: "number" | "percentage" | "currency";
  className?: string;
}

export function StatCard({
  label,
  value,
  icon,
  trend,
  format = "number",
  className,
}: StatCardProps) {
  const Icon = typeof icon === "string" ? (iconMap[icon] || Shield) : icon;

  return (
    <Card variant="glass" className={cn("group hover-glow-blue relative overflow-hidden h-full flex flex-col justify-between", className)}>
      {/* Decorative gradient orb */}
      <div className="stat-orb bg-blue-500/10 dark:bg-violet-500/10" />
      
      {/* Decorative background wave/sparkline */}
      <div className="absolute right-0 bottom-0 opacity-[0.03] dark:opacity-[0.05] group-hover:opacity-[0.08] dark:group-hover:opacity-[0.1] transition-opacity duration-500 pointer-events-none">
        <svg width="120" height="60" viewBox="0 0 120 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 60C30 60 40 20 60 20C80 20 90 40 120 40V60H0Z" fill="currentColor" className="text-blue-600 dark:text-blue-400" />
          <path d="M0 60C20 60 30 30 60 30C90 30 100 50 120 50V60H0Z" fill="currentColor" className="text-violet-600 dark:text-violet-400 opacity-50" />
        </svg>
      </div>

      <CardContent className="p-6 relative z-10 flex flex-col h-full">
        <div className="flex items-start justify-between">
          <span className="text-sm font-semibold text-muted-foreground tracking-tight">{label}</span>
          <div className="relative p-2.5 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-900/50 border border-border/60 shadow-sm group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-md transition-all duration-300">
            {/* Pulsing ring inside the icon box */}
            <div className="absolute inset-0 rounded-xl bg-blue-500/10 dark:bg-blue-400/10 animate-pulse-ring" />
            <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400 relative z-10 drop-shadow-sm" />
          </div>
        </div>
        
        <div className="mt-auto pt-6 flex flex-col gap-2">
          <AnimatedCounter
            value={value}
            format={format}
            className="text-3xl font-black tracking-tighter text-foreground"
          />
          
          {trend && (
            <div className="flex items-center gap-2 mt-1">
              <span
                className={cn(
                  "text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm border",
                  trend.direction === "up" && "bg-emerald-50 text-emerald-700 border-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
                  trend.direction === "down" && "bg-rose-50 text-rose-700 border-rose-200/60 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20",
                  trend.direction === "neutral" && "bg-slate-50 text-slate-700 border-slate-200/60 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700"
                )}
              >
                {trend.direction === "up" && "↑"}
                {trend.direction === "down" && "↓"}
                {trend.direction === "neutral" && "−"}
                <span className="ml-0.5">{trend.value}%</span>
              </span>
              <span className="text-xs font-medium text-muted-foreground">{trend.label}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
