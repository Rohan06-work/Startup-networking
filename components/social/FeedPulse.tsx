"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, TrendingUp, Users, Zap, Rocket, BriefcaseBusiness, X } from "lucide-react";
import { FeedOperationsSummary } from '@/lib/feed/operations';

interface FeedPulseProps {
  summary: FeedOperationsSummary;
}

export function FeedPulse({ summary }: FeedPulseProps) {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: -20, height: 0 }}
          className="mb-6 rounded-2xl backdrop-blur-md bg-white/60 dark:bg-zinc-900/50 border border-white/20 dark:border-zinc-800/50 p-4 shadow-lg relative overflow-hidden"
        >
          <button
            onClick={() => setIsVisible(false)}
            className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
          
          <div className="flex items-center gap-3 mb-3">
            <div className="relative flex h-3 w-3 items-center justify-center">
              {summary.status === "surging" && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                summary.status === 'surging' ? 'bg-emerald-500' :
                summary.status === 'active' ? 'bg-amber-500' : 'bg-slate-400'
              }`}></span>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300">
              Network Pulse: <span className="capitalize">{summary.status}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-800 dark:text-zinc-200 font-medium">
            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-blue-500" />
              <span>{summary.activeBuilders} builders</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Activity className="h-4 w-4 text-indigo-500" />
              <span>{summary.engagementSignals} signals</span>
            </div>
            
            <div className="flex items-center gap-3 border-l border-slate-200 dark:border-zinc-800 pl-4">
              {summary.hiringPosts > 0 && (
                <div className="flex items-center gap-1" title="Hiring Posts">
                  <BriefcaseBusiness className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-xs">{summary.hiringPosts}</span>
                </div>
              )}
              {summary.launchPosts > 0 && (
                <div className="flex items-center gap-1" title="Launches">
                  <Rocket className="h-3.5 w-3.5 text-amber-500" />
                  <span className="text-xs">{summary.launchPosts}</span>
                </div>
              )}
              {summary.aiBuildPosts > 0 && (
                <div className="flex items-center gap-1" title="AI Builds">
                  <Zap className="h-3.5 w-3.5 text-violet-500" />
                  <span className="text-xs">{summary.aiBuildPosts}</span>
                </div>
              )}
            </div>

            <div className="ml-auto mt-2 sm:mt-0">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-full border border-blue-100 dark:border-blue-900/30">
                {summary.primaryAction}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
