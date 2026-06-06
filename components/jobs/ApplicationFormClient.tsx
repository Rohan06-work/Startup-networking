"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, ChevronRight, Loader2, Sparkles,
  FileText, Link2, User2, Calendar, ArrowLeft, Zap, HelpCircle
} from "lucide-react";
import { applyToJob } from "@/lib/actions/job.actions";
import { AiAutopilotTab } from "./AiAutopilotTab";
import { AiOptimizerPanel } from "./AiOptimizerPanel";

interface ApplicationFormClientProps {
  jobId: string;
}

const STEPS = ["Cover Letter", "Links", "Availability"];

const PROMPT_CHIPS = [
  "Why this mission excites me",
  "My biggest relevant win",
  "How I work with founders",
  "What I'll own in 90 days",
];

export function ApplicationFormClient({ jobId }: ApplicationFormClientProps) {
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

  // AI Autopilot state
  const [aiParsed, setAiParsed] = useState(false);
  const [aiData, setAiData] = useState<{
    skills: string[];
    matchScore: number;
    bulletsCount: number;
  } | null>(null);

  const charCount = coverLetter.trim().length;
  const quality = Math.min(100, Math.round((charCount / 300) * 100));
  const qualityColor =
    quality < 30 ? "bg-red-500" : quality < 70 ? "bg-amber-500" : "bg-emerald-500";
  const qualityLabel =
    quality < 30 ? "Too short" : quality < 70 ? "Good start" : "Strong ✓";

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
    fd.set("resume_url", optimizedData.portfolioUrl); // Use portfolio/resume link as attachment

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
    <div className="flex gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/8 mb-6">
      <button
        type="button"
        onClick={() => setApplyMode("autopilot")}
        className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-black uppercase tracking-wider transition-all ${
          applyMode === "autopilot"
            ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-[#ffffff] shadow-lg"
            : "text-slate-400 hover:text-[#ffffff]"
        }`}
      >
        <Zap className={`h-4 w-4 ${applyMode === "autopilot" ? "fill-white/20" : ""}`} />
        AI Autopilot
      </button>
      <button
        type="button"
        onClick={() => setApplyMode("manual")}
        className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-black uppercase tracking-wider transition-all ${
          applyMode === "manual"
            ? "bg-white/10 text-[#ffffff]"
            : "text-slate-400 hover:text-[#ffffff]"
        }`}
      >
        <User2 className="h-4 w-4" />
        Standard Apply
      </button>
    </div>
  );

  /* ── Step Indicator for Manual Flow ────────────────────────────── */
  const StepBar = () => (
    <div className="flex items-center gap-2 mb-6">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center gap-2 flex-1 last:flex-none">
          <button
            type="button"
            onClick={() => i < step && setStep(i)}
            className="flex flex-col items-center gap-1"
          >
            <div className={`h-7 w-7 rounded-full border-2 flex items-center justify-center text-xs font-black transition-all ${
              i < step
                ? "border-emerald-400 bg-emerald-400/20 text-emerald-300"
                : i === step
                ? "border-cyan-400 bg-cyan-400/15 text-cyan-300"
                : "border-white/15 bg-white/5 text-slate-500"
            }`}>
              {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
            </div>
            <span className={`hidden sm:block text-[10px] font-bold whitespace-nowrap transition-colors ${
              i === step ? "text-[#ffffff]" : "text-slate-500"
            }`}>{label}</span>
          </button>
          {i < STEPS.length - 1 && (
            <div className={`h-px flex-1 transition-colors ${i < step ? "bg-emerald-400/40" : "bg-white/10"}`} />
          )}
        </div>
      ))}
    </div>
  );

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
          <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl scale-150" />
          <div className="relative h-20 w-20 rounded-full bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-400" />
          </div>
        </div>
        <div>
          <p className="text-xl font-black text-[#ffffff]">
            {applyMode === "autopilot" ? "Autopilot Launched! 🎉" : "Application sent!"}
          </p>
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed max-w-sm mx-auto">
            {applyMode === "autopilot"
              ? "Every application step has been customized: rewritten resume bullets, tailored answers, and direct founder message delivered."
              : "The founder will review your application. You'll be notified when they respond."}
          </p>
        </div>
        <div className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-slate-400 space-y-1.5 text-left">
          <p className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            {applyMode === "autopilot" ? "AI Tailored Cover Letter submitted" : "Cover letter submitted"}
          </p>
          <p className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            {applyMode === "autopilot" ? "Dynamic Resume bullet optimizations active" : "Resume details processed"}
          </p>
          <p className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            {applyMode === "autopilot" ? "Direct Founder message queued" : "Links indexed successfully"}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-0">
      <ModeSelector />

      {error && (
        <div className="mb-4 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* ── AI Autopilot Flow ────────────────────────────────────────── */}
      {applyMode === "autopilot" && (
        <div className="space-y-4">
          {!aiParsed ? (
            <div className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Upload your resume, and our AI will automatically tailor your profile, rewrite bullet points to match the stack, and craft a bespoke founder application.
              </p>
              <AiAutopilotTab onParsed={handleAiParsed} />
            </div>
          ) : (
            <AiOptimizerPanel
              onOptimizeCompleted={handleAutopilotSubmit}
              loadingSubmit={loading}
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
                    <label className="flex items-center gap-2 text-sm font-bold text-[#ffffff]">
                      <FileText className="h-4 w-4 text-cyan-400" />
                      Cover Letter <span className="text-red-400 text-xs">*</span>
                    </label>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      quality >= 70 ? "bg-emerald-400/15 text-emerald-300" :
                      quality >= 30 ? "bg-amber-400/15 text-amber-300" :
                      "bg-red-400/15 text-red-300"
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
                        className="flex items-center gap-1.5 rounded-full border border-cyan-400/20 bg-cyan-400/8 px-3 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-400/15 hover:border-cyan-400/35 transition-all"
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
                    className="w-full rounded-2xl border border-white/12 bg-white/5 px-4 py-3.5 text-sm text-[#ffffff] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none transition-all leading-relaxed"
                  />

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>{charCount} characters</span>
                      <span>Target 300+</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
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
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-[#ffffff] font-black py-3.5 text-sm transition-all shadow-lg"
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
                    <label className="flex items-center gap-2 text-sm font-bold text-[#ffffff]">
                      <Icon className="h-4 w-4 text-cyan-400" />
                      {label} <span className="text-slate-500 font-normal text-xs">(optional)</span>
                    </label>
                    <input
                      type="url"
                      value={value}
                      onChange={(e) => onChange(e.target.value)}
                      placeholder={placeholder}
                      className="w-full rounded-2xl border border-white/12 bg-white/5 px-4 py-3 text-sm text-[#ffffff] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
                    />
                  </div>
                ))}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="flex items-center gap-2 rounded-2xl border border-white/12 bg-white/5 hover:bg-white/8 px-5 py-3.5 text-sm font-bold text-slate-300 transition-all"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-[#ffffff] font-black py-3.5 text-sm transition-all shadow-lg"
                  >
                    Continue
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-bold text-[#ffffff]">
                    <Calendar className="h-4 w-4 text-cyan-400" />
                    When can you start? <span className="text-slate-500 font-normal text-xs">(optional)</span>
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {["Immediately", "2 weeks", "1 month", "3 months+"].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAvailability(opt)}
                        className={`rounded-xl px-4 py-2 text-sm font-semibold border transition-all ${
                          availability === opt
                            ? "border-cyan-400 bg-cyan-400/10 text-cyan-300"
                            : "border-white/12 bg-white/5 text-slate-400 hover:text-[#ffffff]"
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
                    className="w-full rounded-2xl border border-white/12 bg-white/5 px-4 py-3 text-sm text-[#ffffff] focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 rounded-2xl border border-white/12 bg-white/5 hover:bg-white/8 px-5 py-3.5 text-sm font-bold text-slate-300 transition-all"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleManualSubmit}
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 disabled:opacity-50 text-[#ffffff] font-black py-3.5 text-sm transition-all shadow-lg"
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
