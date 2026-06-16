"use client";

import React, { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle2, Rocket, Users, TrendingUp, DollarSign, Calendar, 
  Trash2, Plus, X, Sparkles, Loader2, Award
} from "lucide-react";
import { format } from "date-fns";
import { Milestone, MilestoneType } from "@/src/domain/entities/Milestone";
import { 
  createMilestoneAction, 
  deleteMilestoneAction, 
  updateStartupStageAction 
} from "@/lib/actions/startup.actions";

interface TractionRoadmapProps {
  startupId: string;
  initialMilestones: Milestone[];
  isOwner: boolean;
  currentStage: string | null;
}

const iconMap = {
  launch: Rocket,
  hiring: Users,
  revenue: TrendingUp,
  funding: DollarSign,
  milestone: CheckCircle2,
};

const STAGES = [
  { id: "idea", label: "Idea Stage" },
  { id: "pre-seed", label: "Pre-seed" },
  { id: "seed", label: "Seed Align" },
  { id: "series-a", label: "Series A" },
  { id: "series-b", label: "Series B" },
  { id: "growth", label: "Growth Stage" }
];

export function TractionRoadmap({ startupId, initialMilestones, isOwner, currentStage }: TractionRoadmapProps) {
  const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones);
  const [stage, setStage] = useState(currentStage || "idea");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // New Milestone Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<MilestoneType>("milestone");
  const [achievedAt, setAchievedAt] = useState(format(new Date(), "yyyy-MM-dd"));
  const [error, setError] = useState<string | null>(null);

  const handleStageChange = (newStage: string) => {
    setStage(newStage);
    startTransition(async () => {
      const res = await updateStartupStageAction(startupId, newStage);
      if (res.error) {
        alert("Failed to update startup stage: " + res.error);
        setStage(currentStage || "idea");
      }
    });
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setError(null);
    startTransition(async () => {
      const res = await createMilestoneAction(startupId, title, description, type, achievedAt);
      if (res.error) {
        setError(res.error);
      } else if (res.data) {
        const newMilestone: Milestone = {
          id: res.data.id,
          startup_id: startupId,
          title,
          description: description || null,
          type,
          achieved_at: achievedAt,
          created_at: new Date().toISOString()
        };
        setMilestones(prev => [newMilestone, ...prev].sort((a, b) => new Date(b.achieved_at).getTime() - new Date(a.achieved_at).getTime()));
        setIsModalOpen(false);
        // Reset form
        setTitle("");
        setDescription("");
        setType("milestone");
        setAchievedAt(format(new Date(), "yyyy-MM-dd"));
      }
    });
  };

  const handleDeleteMilestone = async (milestoneId: string) => {
    if (!confirm("Are you sure you want to delete this milestone?")) return;

    startTransition(async () => {
      const res = await deleteMilestoneAction(milestoneId, startupId);
      if (res.error) {
        alert("Failed to delete milestone: " + res.error);
      } else {
        setMilestones(prev => prev.filter(m => m.id !== milestoneId));
      }
    });
  };

  return (
    <div className="space-y-8 text-left">
      {/* 1. Stage Controller card */}
      <div className="premium-glass-card rounded-[2rem] p-6 relative overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display font-black text-slate-800 dark:text-zinc-100 text-sm leading-none">Active Venture Stage</h3>
            <p className="text-[11px] font-semibold text-muted-foreground mt-1">Defines recruitment and fundraising visibility</p>
          </div>
        </div>

        {isOwner ? (
          <div className="relative">
            <select
              value={stage}
              onChange={(e) => handleStageChange(e.target.value)}
              disabled={isPending}
              className="field-surface text-xs font-black uppercase tracking-wider text-blue-500 bg-blue-500/5 border-blue-500/20 rounded-xl px-4 py-2.5 outline-none cursor-pointer hover:bg-blue-500/10 transition-all disabled:opacity-50"
            >
              {STAGES.map((s) => (
                <option key={s.id} value={s.id} className="text-slate-900 dark:text-white dark:bg-zinc-950 font-bold uppercase tracking-wider">
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <span className="rounded-full bg-blue-500/10 border border-blue-500/25 px-4 py-1.5 text-xs font-black text-blue-400 uppercase tracking-widest">
            {STAGES.find(s => s.id === stage)?.label || stage}
          </span>
        )}
      </div>

      {/* 2. Timeline Card */}
      <div className="premium-glass-card rounded-[2rem] p-6 text-left relative overflow-hidden">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-lg font-black text-slate-955 dark:text-white tracking-tight flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-blue-500" /> Traction Roadmap
            </h2>
            <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">Chronicle of historical builds and milestones</p>
          </div>

          {isOwner && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 text-xs font-bold transition-all shadow-md shadow-indigo-500/10 active:scale-95"
            >
              <Plus className="h-4 w-4" /> Add Milestone
            </button>
          )}
        </div>

        <div className="relative pl-8 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200 dark:before:bg-zinc-800">
          <AnimatePresence mode="popLayout">
            {milestones.map((milestone, idx) => {
              const Icon = iconMap[milestone.type] || CheckCircle2;
              return (
                <motion.div
                  key={milestone.id}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="relative group text-left"
                >
                  {/* Left Icon Node */}
                  <div className="absolute -left-[29px] top-0.5 h-6 w-6 rounded-full bg-slate-50 dark:bg-zinc-950 border-2 border-indigo-500 flex items-center justify-center shadow-md z-10">
                    <Icon className="h-3 w-3 text-indigo-500" />
                  </div>

                  <div className="flex items-start justify-between gap-4 p-4 rounded-2xl border border-slate-100 dark:border-zinc-800 bg-white/30 dark:bg-zinc-900/30 hover:border-indigo-500/15 transition-all">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(milestone.achieved_at), "MMM yyyy")}
                      </span>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                        {milestone.title}
                      </h4>
                      {milestone.description && (
                        <p className="text-xs text-zinc-500 leading-relaxed font-semibold mt-1">
                          {milestone.description}
                        </p>
                      )}
                    </div>

                    {isOwner && (
                      <button
                        onClick={() => handleDeleteMilestone(milestone.id)}
                        disabled={isPending}
                        className="text-zinc-400 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-red-500/10 opacity-0 group-hover:opacity-100 focus:opacity-100 disabled:opacity-30"
                        title="Delete Milestone"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {milestones.length === 0 && (
            <div className="text-center py-12 text-zinc-500 font-bold text-xs border border-dashed rounded-2xl bg-slate-50/20 dark:bg-zinc-900/10">
              No milestones shared yet. Add progress updates to build public momentum!
            </div>
          )}
        </div>
      </div>

      {/* 3. Add Milestone Modal Dialog */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
              onClick={() => setIsModalOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-2xl z-10"
            >
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-5 right-5 p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                <Sparkles className="h-3.5 w-3.5" /> Traction Ledger
              </span>

              <h3 className="font-display text-xl font-black text-slate-900 dark:text-white mt-4">
                Record Milestone
              </h3>
              <p className="text-xs text-muted-foreground font-semibold mt-1">
                Chronicle an execution proof point to show your shipper velocity.
              </p>

              <form onSubmit={handleAddMilestone} className="mt-6 space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Title</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Launched Beta v1 on Product Hunt"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="field-surface w-full text-sm"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Type</span>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as MilestoneType)}
                      className="field-surface w-full text-sm"
                    >
                      <option value="milestone">Milestone</option>
                      <option value="launch">Product Launch</option>
                      <option value="hiring">Hiring Move</option>
                      <option value="revenue">Revenue Target</option>
                      <option value="funding">Funding Round</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Achieved Date</span>
                    <input
                      type="date"
                      required
                      value={achievedAt}
                      onChange={(e) => setSetDate(e.target.value)}
                      className="field-surface w-full text-sm"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Description (Optional)</span>
                  <textarea
                    placeholder="Details, stats, or metrics backing this achievement..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="field-surface w-full text-sm min-h-20 resize-none"
                  />
                </label>

                {error && (
                  <p className="text-xs font-bold text-red-500 mt-2">{error}</p>
                )}

                <div className="mt-6 flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border px-5 py-3 text-xs font-bold text-muted-foreground hover:bg-muted transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 text-xs font-bold shadow-lg shadow-indigo-500/10 transition-all active:scale-95 flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isPending ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Recording...</>
                    ) : (
                      "Record Proof"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );

  function setSetDate(val: string) {
    setAchievedAt(val);
  }
}
