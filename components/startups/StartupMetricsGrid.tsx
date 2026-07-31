"use client";

import { TrendingUp, Users, DollarSign, Zap, ArrowUpRight } from "lucide-react";

interface StartupMetricsGridProps {
  mrr?: number | string;
  mau?: number | string;
  funding?: string;
  velocityScore?: number;
  className?: string;
}

export function StartupMetricsGrid({
  mrr = 24500,
  mau = 14200,
  funding = "$1.8M",
  velocityScore = 94,
  className = "",
}: StartupMetricsGridProps) {
  const formattedMrr = typeof mrr === "number" ? `$${(mrr / 1000).toFixed(1)}k/mo` : mrr;
  const formattedMau = typeof mau === "number" ? `${(mau / 1000).toFixed(1)}k` : mau;

  return (
    <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 text-left ${className}`}>
      {/* Tile 1: MRR */}
      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 backdrop-blur-xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            MRR
          </span>
          <DollarSign className="h-4 w-4 text-emerald-500" />
        </div>
        <div className="text-xl font-black text-slate-900 dark:text-white leading-none mb-1">
          {formattedMrr}
        </div>
        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
          <ArrowUpRight className="h-3 w-3" /> +18% MoM
        </span>
      </div>

      {/* Tile 2: Active Users */}
      <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 backdrop-blur-xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Active Users
          </span>
          <Users className="h-4 w-4 text-blue-500" />
        </div>
        <div className="text-xl font-black text-slate-900 dark:text-white leading-none mb-1">
          {formattedMau}
        </div>
        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-0.5">
          <ArrowUpRight className="h-3 w-3" /> +24% MAU
        </span>
      </div>

      {/* Tile 3: Total Funding */}
      <div className="rounded-2xl border border-purple-500/20 bg-purple-500/5 p-4 backdrop-blur-xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
            Funding
          </span>
          <TrendingUp className="h-4 w-4 text-purple-500" />
        </div>
        <div className="text-xl font-black text-slate-900 dark:text-white leading-none mb-1">
          {funding}
        </div>
        <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">
          Seed Round
        </span>
      </div>

      {/* Tile 4: Execution Velocity */}
      <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 backdrop-blur-xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Velocity
          </span>
          <Zap className="h-4 w-4 text-amber-500" />
        </div>
        <div className="text-xl font-black text-slate-900 dark:text-white leading-none mb-1">
          {velocityScore}/100
        </div>
        <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
          Top 5% Shippers
        </span>
      </div>
    </div>
  );
}
