"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, ChevronRight, Loader2, Sparkles,
  FileText, Link2, User2, Calendar, ArrowLeft, HelpCircle
} from "lucide-react";
import { applyToJob } from "@/lib/actions/job.actions";
import { AiAutopilotTab } from "./AiAutopilotTab";
import { AiOptimizerPanel } from "./AiOptimizerPanel";

interface ApplicationFormClientProps {
  jobId: string;
  questionnaire?: { id: string; question: string }[] | any;
}

const PROMPT_CHIPS = [
  "Mission Excitement",
  "Biggest Win",
  "Founder Synergy",
  "90-Day Ownership",
];

export function ApplicationFormClient({ jobId, questionnaire }: ApplicationFormClientProps) {
  const hasQuestions = Array.isArray(questionnaire) && questionnaire.length > 0;
  const STEPS = hasQuestions 
    ? ["Cover Letter", "Links", "Questions", "Availability"]
    : ["Cover Letter", "Links", "Availability"];
  const [applyMode, setApplyMode] = useState<"manual" | "autopilot">("autopilot");
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Manual Form state
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [availability, setAvailability] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});

  // AI Autopilot state
  const [aiParsed, setAiParsed] = useState(false);
  const [aiData, setAiData] = useState<{
    skills: string[];
    matchScore: number;
    bulletsCount: number;
    rawBullets: any[];
    rawOutreach: string;
  } | null>(null);

  const charCount = coverLetter.trim().length;
  const quality = Math.min(100, Math.round((charCount / 300) * 100));
  const qualityColor =
    quality < 30 ? "bg-rose-500" : quality < 70 ? "bg-amber-500" : "bg-emerald-500";
  const qualityLabel =
    quality < 30 ? "Concise" : quality < 70 ? "Good depth" : "High signal";

  async function handleManualSubmit() {
    setError(null);
    setLoading(true);
    const fd = new FormData();
    const combined = [
      coverLetter.trim(),
      portfolioUrl ? `Portfolio: ${portfolioUrl}` : "",
      linkedinUrl ? `LinkedIn: ${linkedinUrl}` : "",
      availability ? `Availability: ${availability}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    fd.set("cover_letter", combined);
    fd.set("resume_url", resumeUrl);
    if (Object.keys(answers).length > 0) {
      fd.set("answers", JSON.stringify(answers));
    }

    const result = await applyToJob(jobId, fd);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSuccess(true);
  }

  async function handleAutopilotSubmit(optimizedData: {
    coverLetter: string;
    linkedinUrl: string;
    portfolioUrl: string;
  }) {
    setError(null);
    setLoading(true);

    const fd = new FormData();
    fd.set("cover_letter", optimizedData.coverLetter);
    fd.set("resume_url", optimizedData.portfolioUrl); // Auto attached

    const result = await applyToJob(jobId, fd);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSuccess(true);
  }

  function handleAiParsed(parsed: typeof aiData) {
    setAiData(parsed);
    setAiParsed(true);
  }

  /* ── Render Mode Tabs ────────────────────────────────────────────── */
  const ModeSelector = () => (
    <div className="flex gap-1.5 p-1 rounded-2xl bg-slate-500/5 border border-slate-200/50 dark:border-border/50 mb-6">
      <button
        type="button"
        onClick={() => setApplyMode("autopilot")}
        className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-black uppercase tracking-wider transition-all ${
          applyMode === "autopilot"
            ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/10"
            : "text-slate-500 dark:text-zinc-450 hover:text-slate-900 dark:hover:text-foreground"
        }`}
      >
        <Sparkles className={`h-4 w-4 ${applyMode === "autopilot" ? "fill-white/10" : ""}`} />
        AI Autopilot
      </button>
      <button
        type="button"
        onClick={() => setApplyMode("manual")}
        className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-black uppercase tracking-wider transition-all ${
          applyMode === "manual"
            ? "bg-slate-500/10 text-slate-900 dark:text-white border border-slate-200 dark:border-zinc-850"
            : "text-slate-500 dark:text-zinc-450 hover:text-slate-900 dark:hover:text-foreground"
        }`}
      >
        <User2 className="h-4 w-4" />
        Manual Mode
      </button>
    </div>
  );

  /* ── Step Indicator for Manual Flow (YC Startup School Style) ─── */
  const StepBar = () => {
    const progressPercent = Math.round(((step + 1) / STEPS.length) * 100);

    return (
      <div className="mb-6 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-0.5 rounded-md">
              Step {step + 1} of {STEPS.length}
            </span>
            <span className="text-foreground font-bold">{STEPS[step]}</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-medium">
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Draft saved
            </span>
            <span>•</span>
            <span className="tabular-nums font-mono font-bold text-foreground">{progressPercent}%</span>
          </div>
        </div>

        {/* Progress Track */}
        <div className="h-1.5 w-full rounded-full bg-muted/60 overflow-hidden border border-border/40">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.25 }}
          />
        </div>

        {/* Linear Stepper Pills */}
        <div className="flex items-center gap-2 pt-1 overflow-x-auto hide-scrollbar">
          {STEPS.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold transition-all whitespace-nowrap ${
                i === step
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : i < step
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
                  : "bg-muted/40 text-muted-foreground/60 cursor-not-allowed"
              }`}
            >
              {i < step ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                <span className="text-[9px] font-mono">{i + 1}.</span>
              )}
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  /* ── Success State ─────────────────────────────────────────────────── */
  if (success) {
    return (
      <motion.div
        className="flex flex-col items-center justify-center py-8 text-center gap-4"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
      >
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-emerald-500/10 blur-xl scale-150" />
          <div className="relative h-20 w-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>
        <div>
          <p className="text-xl font-black text-slate-900 dark:text-white">
            {applyMode === "autopilot" ? "Autopilot Submitted! 🎉" : "Application Sent!"}
          </p>
          <p className="mt-1.5 text-sm font-semibold text-slate-500 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto">
            {applyMode === "autopilot"
              ? "Your resume bullets have been optimized, answers tailored, and direct founder message delivered."
              : "Your application is submitted. The founder will review and reply."}
          </p>
        </div>
        <div className="mt-2 w-full rounded-2xl border border-slate-200/50 dark:border-border/50 bg-slate-500/[0.02] dark:bg-card/80 p-4 text-xs font-semibold text-slate-500 dark:text-zinc-400 space-y-1.5 text-left">
          <p className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            {applyMode === "autopilot" ? "AI Tailored Pitch submitted" : "Cover pitch submitted"}
          </p>
          <p className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            {applyMode === "autopilot" ? "Optimized resume bullets active" : "Profile info attached"}
          </p>
          <p className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            {applyMode === "autopilot" ? "Direct Founder message delivered" : "Links indexed successfully"}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-0 text-left">
      <ModeSelector />

      {error && (
        <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-650 dark:text-red-400">
          {error}
        </div>
      )}

      {/* ── AI Autopilot Flow ────────────────────────────────────────── */}
      {applyMode === "autopilot" && (
        <div className="space-y-4">
          {!aiParsed ? (
            <div className="space-y-4">
              <p className="text-xs font-semibold text-slate-550 dark:text-zinc-400 leading-relaxed">
                Upload your resume. Our AI will align your profile, optimize experience bullets, and draft a tailored founder pitch.
              </p>
              <AiAutopilotTab jobId={jobId} onParsed={handleAiParsed} />
            </div>
          ) : (
            <AiOptimizerPanel
              onOptimizeCompleted={handleAutopilotSubmit}
              loadingSubmit={loading}
              rawBullets={aiData?.rawBullets}
              rawOutreach={aiData?.rawOutreach}
            />
          )}
        </div>
      )}

      {/* ── Standard Manual Flow ─────────────────────────────────────── */}
      {applyMode === "manual" && (
        <div className="space-y-0">
          <StepBar />

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      <FileText className="h-4 w-4 text-indigo-500" />
                      Cover Pitch <span className="text-red-400 text-xs">*</span>
                    </label>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      quality >= 70 ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" :
                      quality >= 30 ? "bg-amber-500/15 text-amber-600 dark:text-amber-400" :
                      "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                    }`}>{qualityLabel}</span>
                  </div>

                  <div className="flex flex-wrap gap-2 pb-2">
                    {PROMPT_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() =>
                          setCoverLetter((v) =>
                            v.includes(chip) ? v : `${v}${v ? "\n\n" : ""}${chip}: `
                          )
                        }
                        className="flex items-center gap-1.5 rounded-full border border-indigo-500/15 bg-indigo-500/5 px-3 py-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 hover:border-indigo-500/25 transition-all"
                      >
                        <Sparkles className="h-3 w-3" />
                        {chip}
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={6}
                    placeholder="Why are you excited about this role? What will you bring in the first 90 days?"
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-500/[0.01] dark:bg-card/20 px-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder:text-muted-foreground dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none transition-all leading-relaxed"
                  />

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-muted-foreground dark:text-zinc-550 font-semibold">
                      <span>{charCount} characters</span>
                      <span>Target 300+</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden border border-slate-200/40 dark:border-border/60">
                      <motion.div
                        className={`h-full rounded-full ${qualityColor}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(4, quality)}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => { if (charCount >= 50) setStep(1); }}
                  disabled={charCount < 50}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black py-3.5 text-sm transition-all shadow-lg shadow-indigo-500/10"
                >
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                {[
                  { label: "Resume / CV Link", value: resumeUrl, onChange: setResumeUrl, placeholder: "https://drive.google.com/your-resume", icon: FileText },
                  { label: "Portfolio Link", value: portfolioUrl, onChange: setPortfolioUrl, placeholder: "https://your-portfolio.com", icon: Link2 },
                  { label: "LinkedIn URL", value: linkedinUrl, onChange: setLinkedinUrl, placeholder: "https://linkedin.com/in/username", icon: User2 },
                ].map(({ label, value, onChange, placeholder, icon: Icon }) => (
                  <div key={label} className="space-y-1.5">
                    <label className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      <Icon className="h-4 w-4 text-indigo-500" />
                      {label} <span className="text-muted-foreground dark:text-zinc-550 font-normal text-xs">(optional)</span>
                    </label>
                    <input
                      type="url"
                      value={value}
                      onChange={(e) => onChange(e.target.value)}
                      placeholder={placeholder}
                      className="w-full rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-500/[0.01] dark:bg-card/20 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-450 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all"
                    />
                  </div>
                ))}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white/40 dark:bg-card/40 hover:bg-slate-100 dark:hover:bg-zinc-850 px-5 py-3.5 text-sm font-bold text-slate-600 dark:text-zinc-400 transition-all"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(hasQuestions ? 2 : 1)}
                    className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black py-3.5 text-sm transition-all shadow-lg shadow-indigo-500/10"
                  >
                    Continue
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && hasQuestions && (
              <motion.div
                key="step2_questions"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                <div className="space-y-4">
                  {questionnaire.map((q: any) => (
                    <div key={q.id} className="space-y-1.5">
                      <label className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                        <HelpCircle className="h-4 w-4 text-indigo-500" />
                        {q.question} <span className="text-red-400 text-xs">*</span>
                      </label>
                      <textarea
                        value={answers[q.id] || ""}
                        onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                        rows={3}
                        required
                        className="w-full rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-500/[0.01] dark:bg-card/20 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-450 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none transition-all leading-relaxed"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white/40 dark:bg-card/40 hover:bg-slate-100 dark:hover:bg-zinc-850 px-5 py-3.5 text-sm font-bold text-slate-600 dark:text-zinc-400 transition-all"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    disabled={questionnaire.some((q: any) => !(answers[q.id] || "").trim())}
                    className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 text-white font-black py-3.5 text-sm transition-all shadow-lg shadow-indigo-500/10"
                  >
                    Continue
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === (hasQuestions ? 3 : 2) && (
              <motion.div
                key="step_availability"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Calendar className="h-4 w-4 text-indigo-500" />
                    When can you start? <span className="text-muted-foreground dark:text-zinc-550 font-normal text-xs">(optional)</span>
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {["Immediately", "2 weeks", "1 month", "3 months+"].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAvailability(opt)}
                        className={`rounded-xl px-4 py-2 text-sm font-semibold border transition-all ${
                          availability === opt
                            ? "border-indigo-550 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                            : "border-slate-200 dark:border-zinc-800 bg-white/40 dark:bg-card/40 text-slate-500 hover:text-slate-900 dark:hover:text-foreground"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    placeholder="Or type custom availability details..."
                    className="w-full rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-500/[0.01] dark:bg-card/20 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-450 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(hasQuestions ? 2 : 1)}
                    className="flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white/40 dark:bg-card/40 hover:bg-slate-100 dark:hover:bg-zinc-850 px-5 py-3.5 text-sm font-bold text-slate-600 dark:text-zinc-400 transition-all"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleManualSubmit}
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-black py-3.5 text-sm transition-all shadow-lg shadow-emerald-500/10"
                  >
                    {loading ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Submitting...</>
                    ) : (
                      <><CheckCircle2 className="h-4 w-4" /> Submit Application</>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
