"use client";

import React, { useState, useTransition } from "react";
import { 
  CalendarClock, Sparkles, ArrowUpRight, Trash2, Loader2 
} from "lucide-react";
import { updateRoadmapItemStatus, deleteRoadmapItem } from "@/lib/actions/growth.actions";

interface RoadmapItemCardProps {
  item: any;
  statusClass: (status: string) => string;
  formatTarget: (daysUntil: number | null, targetDate?: string | null) => string;
}

export function RoadmapItemCard({ item, statusClass, formatTarget }: RoadmapItemCardProps) {
  const [status, setStatus] = useState(item.status);
  const [isPending, startTransition] = useTransition();
  const [isDeleted, setIsDeleted] = useState(false);

  const handleStatusChange = async (newStatus: 'planned' | 'in_progress' | 'done' | 'blocked') => {
    setStatus(newStatus);
    startTransition(async () => {
      const res = await updateRoadmapItemStatus(item.id, newStatus);
      if (res.error) {
        alert("Failed to update status: " + res.error);
        setStatus(item.status);
      }
    });
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this roadmap item?")) return;

    startTransition(async () => {
      const res = await deleteRoadmapItem(item.id);
      if (res.error) {
        alert("Failed to delete item: " + res.error);
      } else {
        setIsDeleted(true);
      }
    });
  };

  if (isDeleted) return null;

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/80 p-5 backdrop-blur-xl transition-all hover:border-blue-500/25 hover:bg-card text-left">
      <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-500/[0.035] blur-3xl transition-transform group-hover:scale-125" />
      
      {isPending && (
        <div className="absolute inset-0 bg-background/20 backdrop-blur-xs rounded-2xl flex items-center justify-center z-20">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
        </div>
      )}

      <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Interactive Status Select */}
            <select
              value={status}
              onChange={(e) => handleStatusChange(e.target.value as any)}
              className={`rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider outline-none cursor-pointer ${statusClass(status)}`}
            >
              <option value="planned">Planned</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
              <option value="blocked">Blocked</option>
            </select>

            <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {item.signal.label}
            </span>
          </div>
          
          <h3 className="mt-3 text-lg font-black tracking-tight text-slate-900 dark:text-white">{item.title}</h3>
          
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
            {item.startup?.name || "Unknown startup"}
            <span className="text-border">/</span>
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5" />
              {formatTarget(item.signal.daysUntil, item.target_date)}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3 sm:min-w-44 sm:justify-end">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted sm:w-28 sm:flex-none">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-emerald-500 to-amber-500"
              style={{ width: `${item.signal.score}%` }}
            />
          </div>
          <span className="text-xl font-black text-slate-900 dark:text-white">{item.signal.score}%</span>
          
          {/* Delete Button */}
          <button
            onClick={handleDelete}
            className="text-zinc-400 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-red-500/10 opacity-0 group-hover:opacity-100 focus:opacity-100"
            title="Delete Item"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {item.description && (
        <p className="relative z-10 mt-4 text-sm font-medium leading-relaxed text-muted-foreground">{item.description}</p>
      )}

      <div className="relative z-10 mt-4 grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
        <div className="grid gap-2">
          {item.signal.reasons.map((reason: string) => (
            <div key={reason} className="flex items-start gap-2 text-xs font-semibold leading-relaxed text-slate-600 dark:text-zinc-300">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-500" />
              <span>{reason}</span>
            </div>
          ))}
        </div>
        
        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-border/70 bg-background/70 px-3 py-2 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-zinc-200">
          {item.signal.nextAction}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </div>
      </div>
    </article>
  );
}
