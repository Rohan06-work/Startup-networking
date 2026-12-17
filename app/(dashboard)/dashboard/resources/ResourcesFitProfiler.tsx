"use client";

import React from "react";
import { Sparkles, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface ResourcesFitProfilerProps {
  profilerOpen: boolean;
  setProfilerOpen: (open: boolean) => void;
  roleFilter: string;
  setRoleFilter: (role: string) => void;
  stageFilter: string;
  setStageFilter: (stage: string) => void;
  focusFilter: string;
  setFocusFilter: (focus: string) => void;
}

export function ResourcesFitProfiler({
  profilerOpen,
  setProfilerOpen,
  roleFilter,
  setRoleFilter,
  stageFilter,
  setStageFilter,
  focusFilter,
  setFocusFilter,
}: ResourcesFitProfilerProps) {
  return (
    <section className="mb-6">
      <div className="rounded-[1.5rem] border border-border/80 bg-card/75 p-5 backdrop-blur-xl shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-black text-foreground">Interactive AI Fit Profiler</h3>
              <p className="text-xs text-muted-foreground">
                Current score based on:{" "}
                <span className="font-bold text-violet-600 dark:text-violet-400">{roleFilter}</span> |{" "}
                <span className="font-bold text-violet-600 dark:text-violet-400">{stageFilter}</span> stage | Focus:{" "}
                <span className="font-bold text-violet-600 dark:text-violet-400">{focusFilter}</span>
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => setProfilerOpen(!profilerOpen)}
            className="flex items-center gap-2 rounded-xl text-xs font-black uppercase tracking-wider"
          >
            <Filter className="h-4 w-4" />
            {profilerOpen ? "Hide Settings" : "Adjust Match Settings"}
          </Button>
        </div>

        <AnimatePresence>
          {profilerOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-5 grid gap-4 border-t border-border/60 pt-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    Your Role
                  </label>
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500"
                  >
                    <option value="founder">Founder (Startup Owner)</option>
                    <option value="candidate">Builder / Candidate (Job Seeker)</option>
                    <option value="investor">Investor (Pre-seed / Angel)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    Startup Stage
                  </label>
                  <select
                    value={stageFilter}
                    onChange={(e) => setStageFilter(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500"
                  >
                    <option value="Idea">Idea Stage</option>
                    <option value="MVP">MVP / Product Development</option>
                    <option value="Launched">Launched Publicly</option>
                    <option value="Revenue">Revenue & Scaling</option>
                    <option value="Fundraising">Fundraising Round</option>
                    <option value="Hiring">Hiring / Team Expansion</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    Primary Focus
                  </label>
                  <select
                    value={focusFilter}
                    onChange={(e) => setFocusFilter(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500"
                  >
                    <option value="Market Validation">Market Validation</option>
                    <option value="Legal & Setup">Legal & Setup</option>
                    <option value="Funding & Capital">Funding & Capital</option>
                    <option value="Hiring Talent">Hiring Talent</option>
                    <option value="Cloud & Tech">Cloud & Tech</option>
                    <option value="Mentorship & Growth">Mentorship & Growth</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
