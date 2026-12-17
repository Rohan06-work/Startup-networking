"use client";

import React from "react";
import { FileText, Landmark, Building2, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface ResourcesMetricsProps {
  totalCount: number;
}

export function ResourcesMetrics({ totalCount }: ResourcesMetricsProps) {
  const metrics = [
    { label: "Curated assets", value: totalCount, icon: FileText, tone: "text-blue-600 dark:text-blue-400" },
    { label: "India signals", value: "DPIIT", icon: Landmark, tone: "text-rose-600 dark:text-rose-400" },
    { label: "Founder stages", value: 6, icon: Building2, tone: "text-emerald-600 dark:text-emerald-400" },
    { label: "Opportunity loop", value: "Live", icon: CalendarDays, tone: "text-amber-600 dark:text-amber-400" },
  ];

  return (
    <section className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <div key={metric.label} className="metric-tile bg-card/75 border border-border/80 p-4 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{metric.label}</p>
            <metric.icon className={cn("h-4 w-4", metric.tone)} />
          </div>
          <p className="mt-2 text-2xl font-black text-foreground">{metric.value}</p>
        </div>
      ))}
    </section>
  );
}
