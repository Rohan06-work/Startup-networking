"use client";

import React from "react";
import { 
  TrendingUp, TrendingDown, Eye, Flame, Users, 
  Sparkles, Activity, ArrowUpRight, ArrowDownRight, Layers
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface MetricItem {
  id: string;
  label: string;
  value: string | number;
  change: string;
  isPositive: boolean;
  timeframe: string;
  icon: React.ComponentType<any>;
  color: "blue" | "emerald" | "violet" | "amber";
  sparklineData: number[];
}

interface AnalyticsBentoGridProps {
  stats?: {
    viewsCount?: number;
    momentumScore?: number;
    connectionsCount?: number;
    activeApplicationsCount?: number;
  };
}

export function AnalyticsBentoGrid({ stats }: AnalyticsBentoGridProps) {
  const viewsValue = stats?.viewsCount ?? 0;
  const momentumValue = stats?.momentumScore ?? 0;
  const connectionsValue = stats?.connectionsCount ?? 0;
  const applicationsValue = stats?.activeApplicationsCount ?? 0;

  const metrics: MetricItem[] = [
    {
      id: "reach",
      label: "Account Reach & Visitors",
      value: viewsValue.toLocaleString(),
      change: viewsValue > 0 ? "Live" : "Baseline",
      isPositive: true,
      timeframe: "profile & post reach",
      icon: Eye,
      color: "blue",
      sparklineData: viewsValue > 0 ? [Math.round(viewsValue * 0.25), Math.round(viewsValue * 0.45), Math.round(viewsValue * 0.65), Math.round(viewsValue * 0.8), viewsValue] : [0, 0, 0, 0, 0],
    },
    {
      id: "velocity",
      label: "Operating Velocity",
      value: `${momentumValue} pts`,
      change: momentumValue >= 70 ? "High" : momentumValue > 0 ? "Active" : "Starting",
      isPositive: momentumValue > 0,
      timeframe: "30d activity score",
      icon: Flame,
      color: "emerald",
      sparklineData: momentumValue > 0 ? [Math.round(momentumValue * 0.3), Math.round(momentumValue * 0.5), Math.round(momentumValue * 0.75), momentumValue] : [0, 0, 0, 0],
    },
    {
      id: "network",
      label: "Syndicate Connections",
      value: connectionsValue.toLocaleString(),
      change: connectionsValue > 0 ? "Connected" : "Ready",
      isPositive: true,
      timeframe: "active peers",
      icon: Users,
      color: "violet",
      sparklineData: connectionsValue > 0 ? [Math.round(connectionsValue * 0.35), Math.round(connectionsValue * 0.65), Math.round(connectionsValue * 0.85), connectionsValue] : [0, 0, 0, 0],
    },
    {
      id: "pipeline",
      label: "Cohort Dealflow Intake",
      value: applicationsValue,
      change: applicationsValue > 0 ? "In review" : "Idle",
      isPositive: true,
      timeframe: "pending triage",
      icon: Activity,
      color: "amber",
      sparklineData: applicationsValue > 0 ? [Math.round(applicationsValue * 0.4), Math.round(applicationsValue * 0.7), applicationsValue] : [0, 0, 0],
    },
  ];

  // Helper to generate smooth SVG path for sparkline
  const generateSparklineSvg = (data: number[], width = 120, height = 36) => {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 8) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return `M ${points.join(" L ")}`;
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-sm text-left relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Live Telemetry
          </span>
          <h3 className="font-display font-bold text-xl text-foreground mt-1 tracking-tight">
            Account Reach &amp; Operating Loop
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-muted-foreground">Real-time telemetry</span>
        </div>
      </div>

      {/* 4-Column Bento Grid */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => {
          const IconComponent = metric.icon;
          const svgPath = generateSparklineSvg(metric.sparklineData);

          return (
            <div
              key={metric.id}
              className="group relative rounded-2xl border border-border/70 bg-background/60 p-5 transition-[border-color,box-shadow,transform] duration-200 hover:border-primary/30 hover:shadow-md hover:-translate-y-0.5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider group-hover:text-foreground transition-colors">
                    {metric.label}
                  </span>
                  <span className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-xl border border-border/50 bg-muted/60 dark:border-white/[0.06] dark:bg-white/[0.04] text-amber-600 dark:text-amber-400 shadow-sm transition-all duration-300 group-hover:bg-muted dark:group-hover:bg-white/[0.08] group-hover:scale-105 shrink-0",
                  )}>
                    <IconComponent className="h-4 w-4" />
                  </span>
                </div>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                    {metric.value}
                  </span>
                </div>
              </div>

              {/* Sparkline & Trend */}
              <div className="mt-4 pt-3 border-t border-border/40 flex items-end justify-between gap-2">
                <div className="flex items-center gap-1">
                  {metric.isPositive ? (
                    <span className="inline-flex items-center text-[11px] font-black text-emerald-600 dark:text-emerald-400">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      {metric.change}
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-[11px] font-black text-rose-600 dark:text-rose-400">
                      <ArrowDownRight className="h-3.5 w-3.5" />
                      {metric.change}
                    </span>
                  )}
                  <span className="text-[10px] font-medium text-muted-foreground">{metric.timeframe}</span>
                </div>

                {/* SVG Sparkline */}
                <div className="w-20 h-7 overflow-hidden shrink-0">
                  <svg width="80" height="28" viewBox="0 0 120 36" className="overflow-visible">
                    <path
                      d={svgPath}
                      fill="none"
                      stroke={
                        metric.color === "blue" ? "#3b82f6" :
                        metric.color === "emerald" ? "#10b981" :
                        metric.color === "violet" ? "#8b5cf6" : "#f59e0b"
                      }
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
