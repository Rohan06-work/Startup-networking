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
    <Card variant="glass" className={cn("group hover-glow-blue relative overflow-hidden", className)}>
      {/* Decorative gradient orb */}
      <div className="stat-orb bg-blue-500/10 dark:bg-violet-500/10" />
      
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{label}</span>
          <div className="relative p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-border/40 group-hover:scale-110 transition-transform duration-300">
            {/* Pulsing ring inside the icon box */}
            <div className="absolute inset-0 rounded-xl bg-blue-500/5 dark:bg-blue-400/5 animate-pulse-ring" />
            <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400 relative z-10" />
          </div>
        </div>
        
        <div className="mt-4 flex flex-col gap-1.5">
          <AnimatedCounter
            value={value}
            format={format}
            className="text-3xl font-bold tracking-tight text-foreground"
          />
          
          {trend && (
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={cn(
                  "text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                  trend.direction === "up" && "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400",
                  trend.direction === "down" && "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400",
                  trend.direction === "neutral" && "bg-slate-50 text-slate-700 dark:bg-slate-900 dark:text-slate-400"
                )}
              >
                {trend.direction === "up" && "+"}
                {trend.direction === "down" && "-"}
                {trend.value}%
              </span>
              <span className="text-xs text-muted-foreground">{trend.label}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
