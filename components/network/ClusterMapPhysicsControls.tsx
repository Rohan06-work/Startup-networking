"use client";

import React from "react";
import { SlidersHorizontal } from "lucide-react";

interface ClusterMapPhysicsControlsProps {
  kAttract: number;
  setKAttract: (val: number) => void;
  kGravity: number;
  setKGravity: (val: number) => void;
  showParticles: boolean;
  setShowParticles: (val: boolean) => void;
  freezePhysics: boolean;
  setFreezePhysics: (val: boolean) => void;
}

export function ClusterMapPhysicsControls({
  kAttract,
  setKAttract,
  kGravity,
  setKGravity,
  showParticles,
  setShowParticles,
  freezePhysics,
  setFreezePhysics,
}: ClusterMapPhysicsControlsProps) {
  return (
    <div className="absolute left-5 top-5 z-20 flex w-[220px] flex-col gap-4 rounded-[1.5rem] border border-white/20 bg-white/40 p-4 text-left shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-black/40">
      <div className="flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-md border border-blue-200/50 bg-blue-100/50 text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400">
          <SlidersHorizontal className="h-3.5 w-3.5" />
        </div>
        <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-zinc-300">
          Map Physics
        </span>
      </div>

      <div className="space-y-1.5">
        <label className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          <span>Attraction</span>
          <span className="text-blue-600 dark:text-blue-400">{Math.round(kAttract * 1000)}</span>
        </label>
        <input
          type="range"
          min="0.005"
          max="0.04"
          step="0.005"
          value={kAttract}
          onChange={(e) => setKAttract(parseFloat(e.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-blue-500 outline-none dark:bg-zinc-800"
        />
      </div>

      <div className="space-y-1.5">
        <label className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          <span>Gravity</span>
          <span className="text-amber-600 dark:text-amber-400">{Math.round(kGravity * 1000)}</span>
        </label>
        <input
          type="range"
          min="0.002"
          max="0.02"
          step="0.002"
          value={kGravity}
          onChange={(e) => setKGravity(parseFloat(e.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-amber-500 outline-none dark:bg-zinc-800"
        />
      </div>

      <div className="mt-1 border-t border-slate-300/50 pt-3 dark:border-zinc-700/50">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-zinc-400">
            Flow Streams
          </span>
          <button
            type="button"
            onClick={() => setShowParticles(!showParticles)}
            className={`relative h-5 w-9 rounded-full transition-colors duration-300 ${
              showParticles ? "bg-violet-500 shadow-inner shadow-violet-900/20" : "bg-slate-300 dark:bg-zinc-800"
            }`}
          >
            <span
              className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${
                showParticles ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-zinc-400">
            Freeze Layout
          </span>
          <button
            type="button"
            onClick={() => setFreezePhysics(!freezePhysics)}
            className={`relative h-5 w-9 rounded-full transition-colors duration-300 ${
              freezePhysics ? "bg-rose-500 shadow-inner shadow-rose-900/20" : "bg-slate-300 dark:bg-zinc-800"
            }`}
          >
            <span
              className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${
                freezePhysics ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
