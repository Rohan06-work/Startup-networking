"use client";

import React from "react";
import { Maximize2, Minimize2 } from "lucide-react";

interface ClusterMapZoomControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

export function ClusterMapZoomControls({
  onZoomIn,
  onZoomOut,
  onReset,
}: ClusterMapZoomControlsProps) {
  return (
    <div className="absolute right-5 top-5 z-20 flex flex-col gap-1.5 rounded-2xl border border-white/20 bg-white/40 p-1.5 shadow-xl backdrop-blur-2xl pointer-events-auto dark:border-white/10 dark:bg-black/40">
      <button
        type="button"
        onClick={onZoomIn}
        className="group flex h-9 w-9 items-center justify-center rounded-xl bg-white/50 text-slate-600 transition-all hover:bg-white hover:text-blue-600 hover:shadow-md dark:bg-card/50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-blue-600 dark:text-blue-400"
        title="Zoom In"
      >
        <Maximize2 className="h-4 w-4 transition-transform group-hover:scale-110" />
      </button>
      <button
        type="button"
        onClick={onZoomOut}
        className="group flex h-9 w-9 items-center justify-center rounded-xl bg-white/50 text-slate-600 transition-all hover:bg-white hover:text-blue-600 hover:shadow-md dark:bg-card/50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-blue-600 dark:text-blue-400"
        title="Zoom Out"
      >
        <Minimize2 className="h-4 w-4 transition-transform group-hover:scale-110" />
      </button>
      <div className="mx-1 my-0.5 h-[1px] bg-slate-300/50 dark:bg-zinc-700/50" />
      <button
        type="button"
        onClick={onReset}
        className="flex h-8 w-9 items-center justify-center rounded-lg text-[10px] font-black text-slate-500 transition-all hover:text-slate-800 dark:text-zinc-500 dark:hover:text-zinc-300"
        title="Reset Zoom"
      >
        1:1
      </button>
    </div>
  );
}
