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
    <Card variant="glass" className={cn("group relative overflow-hidden h-full flex flex-col justify-between hover:border-border", className)}>
      <CardContent className="p-5 relative z-10 flex flex-col h-full">
        <div className="flex items-start justify-between gap-3">
          <span className="text-xs font-semibold text-muted-foreground tracking-tight">{label}</span>
          <div className="p-2 rounded-lg bg-muted/60 border border-border/60 text-foreground/80 group-hover:text-primary transition-colors">
            <Icon className="h-4 w-4" />
          </div>
        </div>
        
        <div className="mt-auto pt-5 flex flex-col gap-2">
          <AnimatedCounter
            value={value}
            format={format}
            className="text-2xl sm:text-3xl font-bold tabular-nums tracking-tight text-foreground"
          />
          
          {trend && (
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "text-[11px] font-semibold px-2 py-0.5 rounded-full border",
                  trend.direction === "up" && "bg-emerald-50 text-emerald-700 border-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
                  trend.direction === "down" && "bg-rose-50 text-rose-700 border-rose-200/60 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20",
                  trend.direction === "neutral" && "bg-muted text-muted-foreground border-border/70"
                )}
              >
                {trend.direction === "up" && "↑"}
                {trend.direction === "down" && "↓"}
                {trend.direction === "neutral" && "−"}
                <span className="ml-0.5">{trend.value}%</span>
              </span>
              <span className="text-xs text-muted-foreground">{trend.label}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
