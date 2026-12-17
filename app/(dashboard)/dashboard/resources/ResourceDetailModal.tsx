"use client";

import React from "react";
import Link from "next/link";
import {
  X,
  CheckCircle2,
  Check,
  ListPlus,
  ArrowUpRight,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/helpers";
import { motion, AnimatePresence } from "framer-motion";
import { FounderResource, StartupOption, typeClass } from "./resources-data";

interface ResourceDetailModalProps {
  isOpen: boolean;
  activeResource: FounderResource | null;
  onClose: () => void;
  checkedSteps: Record<string, boolean>;
  onStepToggle: (stepKey: string) => void;
  startups: StartupOption[];
  onAddToRoadmap: (e: React.FormEvent<HTMLFormElement>) => void;
  submittingRoadmap: boolean;
  roadmapSuccess: string | null;
  roadmapError: string | null;
}

export function ResourceDetailModal({
  isOpen,
  activeResource,
  onClose,
  checkedSteps,
  onStepToggle,
  startups,
  onAddToRoadmap,
  submittingRoadmap,
  roadmapSuccess,
  roadmapError,
}: ResourceDetailModalProps) {
  return (
    <AnimatePresence>
      {isOpen && activeResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="bg-card border border-border rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 relative shadow-2xl animate-rise-in text-left"
          >
            {/* Modal Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Resource Title & Tags */}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-widest",
                  typeClass[activeResource.type]
                )}
              >
                {activeResource.type}
              </span>
              <span className="rounded-full border border-border/70 bg-background/60 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                {activeResource.category}
              </span>
            </div>
            <h2 className="mt-4 font-display text-2xl font-black text-foreground">{activeResource.title}</h2>
            <p className="mt-2 text-sm font-semibold text-muted-foreground">{activeResource.description}</p>

            {/* Metadata Stats */}
            <div className="mt-4 grid grid-cols-2 gap-3 border-y border-border/70 py-4 text-xs">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Impact</p>
                <p className="mt-1 font-bold text-foreground">{activeResource.impact}</p>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  Best fit stages
                </p>
                <p className="mt-1 font-bold text-foreground">{activeResource.stage.join(", ")}</p>
              </div>
            </div>

            {/* Action Checklist */}
            <div className="mt-6 space-y-3">
              <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Recommended Execution Plan
              </h3>
              <div className="space-y-2">
                {activeResource.steps.map((step, idx) => {
                  const stepKey = `${activeResource.id}-step-${idx}`;
                  const isChecked = checkedSteps[stepKey] || false;
                  return (
                    <button
                      key={idx}
                      onClick={() => onStepToggle(stepKey)}
                      className={cn(
                        "w-full flex items-start gap-3 rounded-xl border p-3 text-left transition-all",
                        isChecked
                          ? "border-emerald-500/20 bg-emerald-500/[0.03] text-muted-foreground"
                          : "border-border hover:bg-muted/40 text-foreground"
                      )}
                    >
                      <div
                        className={cn(
                          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                          isChecked ? "bg-emerald-500 border-emerald-500 text-white" : "border-border bg-background"
                        )}
                      >
                        {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                      <div className="text-xs font-semibold leading-relaxed">
                        <span className={cn(isChecked && "line-through")}>{step}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ROADMAP INTEGRATION FORM */}
            <div className="mt-6 border-t border-border/70 pt-6">
              <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                <ListPlus className="h-4 w-4 text-blue-500" />
                Sync to Startup Roadmap
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">Transform this resource into an active milestone task.</p>

              {startups.length > 0 ? (
                <form onSubmit={onAddToRoadmap} className="mt-4 space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="space-y-1.5 block">
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block">
                        Startup
                      </span>
                      <select
                        name="startup_id"
                        className="w-full rounded-xl border border-border bg-background p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                        defaultValue={startups[0]?.id || ""}
                      >
                        {startups.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-1.5 block">
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block">
                        Target Date
                      </span>
                      <input
                        name="target_date"
                        type="date"
                        className="w-full rounded-xl border border-border bg-background p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-2">
                    <Button
                      type="submit"
                      disabled={submittingRoadmap}
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider h-10 px-4"
                    >
                      {submittingRoadmap ? "Adding task..." : "Add to Roadmap"}
                    </Button>

                    {activeResource.href.startsWith("http") ? (
                      <Button
                        asChild
                        variant="outline"
                        className="rounded-xl text-xs font-black uppercase tracking-wider h-10"
                      >
                        <a href={activeResource.href} target="_blank" rel="noopener noreferrer">
                          Visit External Site
                          <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                        </a>
                      </Button>
                    ) : (
                      <Button
                        asChild
                        variant="outline"
                        className="rounded-xl text-xs font-black uppercase tracking-wider h-10"
                      >
                        <Link href={activeResource.href}>
                          Open App Feature
                          <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    )}
                  </div>

                  {roadmapSuccess && (
                    <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs font-bold text-emerald-600 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      {roadmapSuccess}
                    </div>
                  )}
                  {roadmapError && (
                    <div className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs font-bold text-red-500">
                      {roadmapError}
                    </div>
                  )}
                </form>
              ) : (
                <div className="mt-4 rounded-xl border border-border/80 bg-muted/40 p-4 text-center">
                  <p className="text-xs text-muted-foreground font-semibold">
                    No registered startups found under your profile. Create a startup profile first to add this
                    resource to your roadmap.
                  </p>
                  <Button asChild className="mt-3 rounded-xl text-xs font-bold" variant="outline">
                    <Link href="/dashboard/startups/new">Create Startup Profile</Link>
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
