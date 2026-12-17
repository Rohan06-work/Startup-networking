"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Compass, Code2, Rocket, ChevronRight } from "lucide-react";

interface StepRoleGoalProps {
  selectedRole: "founder" | "investor" | "candidate";
  setSelectedRole: (role: "founder" | "investor" | "candidate") => void;
  selectedGoal: string;
  setSelectedGoal: (goal: string) => void;
  isFounder: boolean;
  startupStage: string;
  onStartupStageChange: (stage: string) => void;
  submitting: boolean;
  onNext: () => void;
}

export function StepRoleGoal({
  selectedRole,
  setSelectedRole,
  selectedGoal,
  setSelectedGoal,
  isFounder,
  startupStage,
  onStartupStageChange,
  submitting,
  onNext,
}: StepRoleGoalProps) {
  return (
    <motion.div
      key="step1"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6"
    >
      <div className="text-left">
        <h2 className="text-2xl font-bold text-foreground mb-1">Set your starting point</h2>
        <p className="text-xs text-zinc-400 font-semibold">Choose your role and immediate goal. You can refine everything else later.</p>
      </div>

      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Your role">
        {[
          { id: "founder", label: "Founder" },
          { id: "candidate", label: "Builder" },
          { id: "investor", label: "Investor" },
        ].map((role) => (
          <button
            key={role.id}
            type="button"
            role="radio"
            aria-checked={selectedRole === role.id}
            onClick={() => setSelectedRole(role.id as typeof selectedRole)}
            className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-black ${
              selectedRole === role.id
                ? "border-blue-500 bg-blue-500/10 text-blue-300"
                : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400"
            }`}
          >
            {role.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {[
          { id: "founder_co", title: "Founder seeking Tech Co-Founder", desc: "For business leads or conceptualizers looking for tech builders.", icon: Compass },
          { id: "dev_startup", title: "Developer seeking Early Startup", desc: "For full-stack developers looking for equity or early builds.", icon: Code2 },
          { id: "creator_growth", title: "Creator seeking Distribution", desc: "For growth leaders and marketers scaling standard channels.", icon: Rocket }
        ].map((goal) => (
          <button
            key={goal.id}
            onClick={() => setSelectedGoal(goal.id)}
            className={`flex w-full items-start gap-4 p-5 rounded-2xl border text-left transition-all ${
              selectedGoal === goal.id
                ? "border-blue-500/30 bg-blue-500/[0.04] shadow-[0_8px_20px_rgba(37,99,235,0.08)]"
                : "border-border/60 bg-card/80 dark:bg-card/20 hover:border-zinc-700/60"
            }`}
          >
            <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              selectedGoal === goal.id ? "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400" : "bg-card/80 dark:bg-zinc-900 border-border/80 text-zinc-500"
            }`}>
              <goal.icon className="h-5 w-5" />
            </div>
            <div>
              <p className={`font-bold text-[14.5px] ${selectedGoal === goal.id ? "text-foreground" : "text-zinc-300"}`}>
                {goal.title}
              </p>
              <p className="text-xs text-zinc-500 mt-1 font-semibold leading-relaxed">{goal.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {isFounder && (
        <div className="space-y-2 text-left">
          <label htmlFor="startup_stage" className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">
            Current startup stage
          </label>
          <select
            id="startup_stage"
            name="startup_stage"
            value={startupStage}
            onChange={(e) => onStartupStageChange(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-border/80 bg-card/80 dark:bg-card/60 px-4 text-sm font-bold text-foreground"
          >
            <option value="">Choose a stage</option>
            <option value="idea">Idea</option>
            <option value="pre-seed">Pre-seed</option>
            <option value="seed">Seed</option>
            <option value="series-a">Series A</option>
            <option value="series-b">Series B</option>
            <option value="growth">Growth</option>
          </select>
        </div>
      )}

      <div className="pt-6 flex justify-end">
        <Button disabled={submitting} onClick={onNext} className="h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md">
          {submitting ? "Saving..." : "Next Step"} <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}
