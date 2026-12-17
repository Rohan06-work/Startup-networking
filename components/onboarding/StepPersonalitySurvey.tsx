"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";

export interface PersonalitySurveyAnswers {
  q1: "A" | "B";
  q2: "A" | "B";
  q3: "A" | "B";
  q4: "A" | "B";
  q5: "A" | "B";
  q6: "A" | "B";
}

interface StepPersonalitySurveyProps {
  surveyAnswers: PersonalitySurveyAnswers;
  setSurveyAnswers: React.Dispatch<React.SetStateAction<PersonalitySurveyAnswers>>;
  submitting: boolean;
  onBack: () => void;
  onSubmit: () => void;
}

export function StepPersonalitySurvey({
  surveyAnswers,
  setSurveyAnswers,
  submitting,
  onBack,
  onSubmit,
}: StepPersonalitySurveyProps) {
  return (
    <motion.div
      key="step4"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6 text-left"
    >
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-1">Work Style & Personality</h2>
        <p className="text-xs text-zinc-400 font-semibold">
          We match co-founders by risk, execution, and communication style. Pick the answers that best represent your preferences.
        </p>
      </div>

      <div className="space-y-6 max-h-[380px] overflow-y-auto pr-1 py-1 custom-scrollbar">
        {/* Q1 */}
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">1. Speed vs. Architecture: How do you launch?</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSurveyAnswers((prev) => ({ ...prev, q1: "A" }))}
              className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                surveyAnswers.q1 === "A" ? "border-blue-500 bg-blue-500/10 text-foreground" : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              🚀 Ship daily, iterate in public, learn from breaks.
            </button>
            <button
              type="button"
              onClick={() => setSurveyAnswers((prev) => ({ ...prev, q1: "B" }))}
              className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                surveyAnswers.q1 === "B" ? "border-blue-500 bg-blue-500/10 text-foreground" : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              🛡️ Rigorous planning, safety, and zero-downtime releases.
            </button>
          </div>
        </div>

        {/* Q2 */}
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">2. Feedback: What is your communication stance?</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSurveyAnswers((prev) => ({ ...prev, q2: "A" }))}
              className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                surveyAnswers.q2 === "A" ? "border-blue-500 bg-blue-500/10 text-foreground" : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              ⚡ Direct honesty, immediate critiques, results-first feedback.
            </button>
            <button
              type="button"
              onClick={() => setSurveyAnswers((prev) => ({ ...prev, q2: "B" }))}
              className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                surveyAnswers.q2 === "B" ? "border-blue-500 bg-blue-500/10 text-foreground" : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              🤝 Soft delivery, empathetic alignment, and team morale.
            </button>
          </div>
        </div>

        {/* Q3 */}
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">3. Scale Path: What funding style do you prefer?</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSurveyAnswers((prev) => ({ ...prev, q3: "A" }))}
              className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                surveyAnswers.q3 === "A" ? "border-blue-500 bg-blue-500/10 text-foreground" : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              🌱 Bootstrapped, profitable, sustainable organic growth.
            </button>
            <button
              type="button"
              onClick={() => setSurveyAnswers((prev) => ({ ...prev, q3: "B" }))}
              className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                surveyAnswers.q3 === "B" ? "border-blue-500 bg-blue-500/10 text-foreground" : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              🦄 Venture-backed hyper-growth (go big or go home).
            </button>
          </div>
        </div>

        {/* Q4 */}
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">4. MVP Architecture: Clean vs. Hack?</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSurveyAnswers((prev) => ({ ...prev, q4: "A" }))}
              className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                surveyAnswers.q4 === "A" ? "border-blue-500 bg-blue-500/10 text-foreground" : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              💻 Quick hacky code, validate first, rebuild later.
            </button>
            <button
              type="button"
              onClick={() => setSurveyAnswers((prev) => ({ ...prev, q4: "B" }))}
              className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                surveyAnswers.q4 === "B" ? "border-blue-500 bg-blue-500/10 text-foreground" : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              📈 Proper architecture, scale-ready from first line.
            </button>
          </div>
        </div>

        {/* Q5 */}
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">5. Direction: How do you handle changes?</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSurveyAnswers((prev) => ({ ...prev, q5: "A" }))}
              className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                surveyAnswers.q5 === "A" ? "border-blue-500 bg-blue-500/10 text-foreground" : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              🔄 Pivot early and often based on user feedback signals.
            </button>
            <button
              type="button"
              onClick={() => setSurveyAnswers((prev) => ({ ...prev, q5: "B" }))}
              className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                surveyAnswers.q5 === "B" ? "border-blue-500 bg-blue-500/10 text-foreground" : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              🎯 Commit to the initial vision, execute the long roadmap.
            </button>
          </div>
        </div>

        {/* Q6 */}
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">6. Conflict Resolution: How do you align debates?</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSurveyAnswers((prev) => ({ ...prev, q6: "A" }))}
              className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                surveyAnswers.q6 === "A" ? "border-blue-500 bg-blue-500/10 text-foreground" : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              🗣️ Settle live in active calls/debates immediately.
            </button>
            <button
              type="button"
              onClick={() => setSurveyAnswers((prev) => ({ ...prev, q6: "B" }))}
              className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                surveyAnswers.q6 === "B" ? "border-blue-500 bg-blue-500/10 text-foreground" : "border-border/80 bg-card/80 dark:bg-card/40 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              📝 Document arguments, sleep on it, review calmly.
            </button>
          </div>
        </div>
      </div>

      <div className="pt-6 flex justify-between">
        <Button variant="ghost" onClick={onBack} className="text-zinc-500 hover:text-foreground px-0 font-bold">
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button
          onClick={onSubmit}
          disabled={submitting}
          className="h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Build Alignment Matrix"}
        </Button>
      </div>
    </motion.div>
  );
}
