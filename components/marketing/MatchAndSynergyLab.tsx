"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Scale } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { useLandingCoordinator } from "@/components/marketing/LandingCoordinator";
import { LiveMatchSimulator } from "@/components/marketing/LiveMatchSimulator";
import { SynergyCalculator } from "@/components/marketing/SynergyCalculator";
import type { FeaturedStartupItem, OpenJobItem } from "@/lib/queries/landing-queries";

interface MatchAndSynergyLabProps {
  startups?: FeaturedStartupItem[];
  jobs?: OpenJobItem[];
}

export function MatchAndSynergyLab({ startups = [], jobs = [] }: MatchAndSynergyLabProps) {
  const { labTab, setLabTab } = useLandingCoordinator();

  return (
    <section
      id="match-engine"
      aria-label="Ecosystem Match and Synergy Lab"
      className="relative py-20 scroll-mt-24 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Compact Coordinated Mode Switcher */}
        <div className="mb-8 flex justify-center">
          <div
            role="tablist"
            aria-label="Interactive Lab Mode"
            className="inline-flex items-center gap-1 rounded-2xl border border-border/80 bg-card/85 p-1.5 shadow-sm backdrop-blur-md"
          >
            <button
              type="button"
              role="tab"
              aria-selected={labTab === "match"}
              onClick={() => setLabTab("match")}
              className={cn(
                "relative inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
                labTab === "match" ? "text-white" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {labTab === "match" && (
                <motion.span
                  layoutId="lab-tab-indicator"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-blue-600 shadow-sm"
                />
              )}
              <Sparkles className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">Ecosystem Match Simulator</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={labTab === "synergy"}
              onClick={() => setLabTab("synergy")}
              className={cn(
                "relative inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
                labTab === "synergy" ? "text-white" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {labTab === "synergy" && (
                <motion.span
                  layoutId="lab-tab-indicator"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-indigo-600 shadow-sm"
                />
              )}
              <Scale className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">Co-Founder Synergy Lab</span>
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {labTab === "match" ? (
            <motion.div
              key="match-panel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <LiveMatchSimulator startups={startups} jobs={jobs} />
            </motion.div>
          ) : (
            <motion.div
              key="synergy-panel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <SynergyCalculator />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
