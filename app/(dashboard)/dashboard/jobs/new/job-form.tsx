"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createJob } from "@/lib/actions/job.actions";
import { cn } from "@/lib/utils/helpers";
import { ShieldCheck, Info, CheckCircle2, AlertTriangle, XCircle, Sparkles, Building2, Zap, LayoutTemplate, Plus, Trash2, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const JOB_TYPES = [
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
];

const TEMPLATES = [
  {
    name: "Founding Engineer",
    title: "Founding Engineer (Full-Stack)",
    description: "You will be the first engineering hire, working directly alongside the founders to architect, build, and scale the core product from 0 to 1.",
    responsibilities: "- Architect scalable backend systems and high-performance frontend interfaces.\n- Own the technical roadmap and make core infrastructure decisions.\n- Set engineering standards and eventually hire/mentor the V1 team.",
    requirements: "- 4+ years of production experience (Next.js, TypeScript, PostgreSQL).\n- Previously built features end-to-end at an early-stage startup.\n- Extreme ownership and bias for action.",
  },
  {
    name: "Head of Growth",
    title: "Head of Growth (GTM & Marketing)",
    description: "We are looking for a relentless Head of Growth to build our GTM motion from scratch, experiment with acquisition channels, and drive our early revenue.",
    responsibilities: "- Launch and scale outbound sequences and inbound content engines.\n- Run weekly growth experiments and report on CAC/LTV metrics.\n- Talk to users daily to refine messaging and positioning.",
    requirements: "- Proven track record of scaling an early B2B SaaS from $0 to $1M ARR.\n- Strong copywriting and analytical skills.\n- Scrappy, highly autonomous execution style.",
  }
];

import { JobAiParseModal } from "@/components/jobs/JobAiParseModal";
import { ParsedJobDescription } from "@/lib/actions/job-parser.actions";

interface Props {
  startups: { id: string; name: string; slug: string }[];
}

export function JobFormClient({ startups }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedStartup, setSelectedStartup] = useState(startups[0]?.id ?? "");
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [responsibilities, setResponsibilities] = useState("");
  const [requirements, setRequirements] = useState("");
  
  const [salaryMin, setSalaryMin] = useState<number | "">("");
  const [salaryMax, setSalaryMax] = useState<number | "">("");
  const [equityMin, setEquityMin] = useState<number | "">("");
  const [equityMax, setEquityMax] = useState<number | "">("");
  
  // Custom Questionnaire
  const [questions, setQuestions] = useState<string[]>([]);
  
  const addQuestion = () => setQuestions([...questions, ""]);
  const updateQuestion = (i: number, val: string) => {
    const newQ = [...questions];
    newQ[i] = val;
    setQuestions(newQ);
  };
  const removeQuestion = (i: number) => setQuestions(questions.filter((_, idx) => idx !== i));

  const applyTemplate = (t: typeof TEMPLATES[0]) => {
    setTitle(t.title);
    setDescription(t.description);
    setResponsibilities(t.responsibilities);
    setRequirements(t.requirements);
  };

  // Equity Calculator / Fairness Metric
  const hasSalary = salaryMin !== "" && salaryMax !== "" && Number(salaryMax) >= Number(salaryMin);
  const hasEquity = equityMin !== "" && equityMax !== "" && Number(equityMax) >= Number(equityMin);
  
  let transparencyScore = 0;
  if (hasSalary) transparencyScore += 50;
  if (hasEquity) transparencyScore += 50;

  let equityFairness = "unknown";
  if (hasEquity) {
    const avgEquity = (Number(equityMin) + Number(equityMax)) / 2;
    if (avgEquity > 2.0) equityFairness = "generous";
    else if (avgEquity >= 0.5) equityFairness = "fair";
    else equityFairness = "low";
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedStartup) return;
    setError(null);
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    
    // Compile description
    const roleOverview = String(fd.get("description") ?? "").trim();
    const resp = String(fd.get("responsibilities") ?? "").trim();
    const reqs = String(fd.get("requirements") ?? "").trim();
    const niceToHave = String(fd.get("nice_to_have") ?? "").trim();
    const benefits = String(fd.get("benefits") ?? "").trim();

    const sections = [
      roleOverview ? `## Role Overview\n${roleOverview}` : "",
      resp ? `## Key Responsibilities\n${resp}` : "",
      reqs ? `## Requirements\n${reqs}` : "",
      niceToHave ? `## Nice to Have\n${niceToHave}` : "",
      benefits ? `## Benefits & Perks\n${benefits}` : "",
    ].filter(Boolean);

    fd.set("description", sections.join("\n\n"));
    
    // Add questionnaire
    const validQuestions = questions.filter(q => q.trim());
    if (validQuestions.length > 0) {
      fd.set("questionnaire", JSON.stringify(validQuestions.map((q, i) => ({ id: i.toString(), question: q }))));
    }
    
    const result = await createJob(selectedStartup, fd);
    setLoading(false);
    if (result.error) { setError(result.error); return; }
    router.push(`/jobs/${result.data?.id}`);
  }

  const handleApplyParsedData = (data: ParsedJobDescription) => {
    if (data.title) setTitle(data.title);
    if (data.description) setDescription(data.description);
    if (data.responsibilities && data.responsibilities.length > 0) {
      setResponsibilities(data.responsibilities.map((r) => `- ${r}`).join("\n"));
    }
    if (data.requirements && data.requirements.length > 0) {
      setRequirements(data.requirements.map((r) => `- ${r}`).join("\n"));
    }
    if (data.salary_min) setSalaryMin(data.salary_min);
    if (data.salary_max) setSalaryMax(data.salary_max);
    if (data.equity_min) setEquityMin(data.equity_min);
    if (data.equity_max) setEquityMax(data.equity_max);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* AI Parse Modal */}
      <JobAiParseModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onApplyParsedData={handleApplyParsedData}
      />

      <div className="lg:col-span-8">
        <form onSubmit={handleSubmit} className="premium-glass-card rounded-[2rem] p-6 md:p-8 space-y-8 relative overflow-hidden backdrop-blur-3xl animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* AI Auto-fill Banner Button */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-blue-500/10 border border-indigo-500/20 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-md">
                <Sparkles className="h-5 w-5 animate-pulse" />
              </div>
              <div className="text-left">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Have an existing Job Description?</h4>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">Paste raw JD text to auto-populate all form fields in 2 seconds.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsAiModalOpen(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 shadow-md transition-all active:scale-95 flex items-center gap-1.5 shrink-0"
            >
              <Zap className="h-3.5 w-3.5 fill-current" />
              <span>Auto-Fill with AI</span>
            </button>
          </div>

          {error && <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm font-bold text-red-500 animate-shake">{error}</div>}

          {/* Core Info */}
          <div className="space-y-6">
            <h3 className="font-display font-black text-xl border-b border-white/10 pb-2">Core Identity</h3>
            
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Startup</label>
                <select value={selectedStartup} onChange={(e) => setSelectedStartup(e.target.value)} className={inputCls}>
                  {startups.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Job title *</label>
                <input name="title" value={title} onChange={e => setTitle(e.target.value)} required placeholder="e.g. Founding Engineer" className={inputCls} />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Type</label>
                <select name="type" defaultValue="full-time" className={inputCls}>
                  {JOB_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Location</label>
                <input name="location" placeholder="e.g. San Francisco or Remote" className={inputCls} />
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-4 rounded-xl">
              <input type="checkbox" name="is_remote" value="true" id="is_remote" className="h-4 w-4 rounded border-border text-brand-600" />
              <label htmlFor="is_remote" className="text-sm font-bold">This is a Remote position</label>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-6">
            <h3 className="font-display font-black text-xl border-b border-white/10 pb-2">Role Blueprint</h3>
            
            <div className="space-y-1.5">
              <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Role overview *</label>
              <textarea name="description" value={description} onChange={e => setDescription(e.target.value)} rows={4} required minLength={20} placeholder="What is this role about, who will they work with, and why now?" className={inputCls} />
            </div>

            <div className="grid gap-6">
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Key responsibilities</label>
                <textarea
                  name="responsibilities"
                  value={responsibilities}
                  onChange={e => setResponsibilities(e.target.value)}
                  rows={4}
                  placeholder={"- Own feature delivery from ideation to launch\n- Collaborate with product and design"}
                  className={inputCls}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Requirements</label>
                <textarea
                  name="requirements"
                  value={requirements}
                  onChange={e => setRequirements(e.target.value)}
                  rows={4}
                  placeholder={"- 3+ years building production web apps\n- Strong React/TypeScript fundamentals"}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Compensation */}
          <div className="space-y-6">
            <h3 className="font-display font-black text-xl border-b border-white/10 pb-2 flex items-center justify-between">
              Compensation Transparency
              <span className={`text-[10px] uppercase tracking-wider font-black px-2 py-0.5 rounded-full ${transparencyScore === 100 ? "bg-emerald-500/10 text-emerald-500" : transparencyScore > 0 ? "bg-amber-500/10 text-amber-500" : "bg-red-500/10 text-red-500"}`}>
                {transparencyScore}% Transparent
              </span>
            </h3>
            
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Min salary ($)</label>
                <input name="salary_min" value={salaryMin} onChange={e => setSalaryMin(e.target.value ? Number(e.target.value) : "")} type="number" min={0} placeholder="e.g. 80000" className={inputCls} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Max salary ($)</label>
                <input name="salary_max" value={salaryMax} onChange={e => setSalaryMax(e.target.value ? Number(e.target.value) : "")} type="number" min={0} placeholder="e.g. 120000" className={inputCls} />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Min equity (%)</label>
                <input name="equity_min" value={equityMin} onChange={e => setEquityMin(e.target.value ? Number(e.target.value) : "")} type="number" min={0} max={100} step={0.1} placeholder="e.g. 0.5" className={inputCls} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Max equity (%)</label>
                <input name="equity_max" value={equityMax} onChange={e => setEquityMax(e.target.value ? Number(e.target.value) : "")} type="number" min={0} max={100} step={0.1} placeholder="e.g. 2.0" className={inputCls} />
              </div>
            </div>
          </div>

          {/* Custom Questionnaire */}
          <div className="space-y-6">
            <h3 className="font-display font-black text-xl border-b border-white/10 pb-2 flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-indigo-400" /> Custom Questionnaire
            </h3>
            <p className="text-sm text-muted-foreground">Ask specific questions to candidates during the application flow. Keep it brief to maximize conversions.</p>
            
            <div className="space-y-3">
              {questions.map((q, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <input
                    value={q}
                    onChange={(e) => updateQuestion(i, e.target.value)}
                    placeholder={`e.g. Why are you interested in joining ${startups.find(s => s.id === selectedStartup)?.name || "us"}?`}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => removeQuestion(i)}
                    className="shrink-0 p-3.5 rounded-xl border border-white/10 text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addQuestion}
                className="flex items-center gap-2 text-sm font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                <Plus className="h-4 w-4" /> Add Question
              </button>
            </div>
          </div>

          <input type="hidden" name="status" value="open" />

          <div className="flex gap-3 pt-6 border-t border-white/10">
            <button type="button" onClick={() => router.back()} className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold hover:bg-white/5 transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50 transition-all hover:-translate-y-0.5 shadow-lg shadow-indigo-500/25">
              {loading ? "Posting…" : "Launch Job Post"}
            </button>
          </div>
        </form>
      </div>

      <div className="lg:col-span-4 space-y-6">
        
        {/* Equity Fairness Widget */}
        <div className="premium-card p-6 border border-indigo-500/20 bg-indigo-500/5">
          <h4 className="font-display font-black flex items-center gap-2 mb-4">
            <ShieldCheck className="h-5 w-5 text-indigo-500" /> Fairness Calculator
          </h4>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Transparency Score</span>
              <span className="text-sm font-black">{transparencyScore}/100</span>
            </div>
            <div className="h-2 w-full bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
              <div className={`h-full transition-all duration-500 ${transparencyScore === 100 ? "bg-emerald-500" : transparencyScore > 0 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${Math.max(5, transparencyScore)}%` }} />
            </div>

            <div className="pt-4 border-t border-white/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500">Equity Rating</span>
                {equityFairness === "generous" && <span className="text-xs font-black text-emerald-500 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Generous</span>}
                {equityFairness === "fair" && <span className="text-xs font-black text-blue-500 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Fair Market</span>}
                {equityFairness === "low" && <span className="text-xs font-black text-amber-500 flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Below Market</span>}
                {equityFairness === "unknown" && <span className="text-xs font-black text-slate-500 flex items-center gap-1"><Info className="h-3 w-3" /> Pending Input</span>}
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                We compare your equity bands against standard founding engineer and early employee compensation benchmarks. 
              </p>
            </div>
          </div>
        </div>

        {/* Quick Start Templates */}
        <div className="premium-card p-6">
          <h4 className="font-display font-black flex items-center gap-2 mb-4">
            <LayoutTemplate className="h-5 w-5 text-blue-500" /> Quick Templates
          </h4>
          <p className="text-[11px] text-slate-500 font-medium mb-4">
            Start from a proven blueprint for common founding roles.
          </p>
          <div className="space-y-3">
            {TEMPLATES.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => applyTemplate(t)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-blue-500/30 transition-all text-left group"
              >
                <span className="text-xs font-bold text-slate-700 dark:text-zinc-200 group-hover:text-blue-500">{t.name}</span>
                <Zap className="h-3.5 w-3.5 text-muted-foreground group-hover:text-blue-500" />
              </button>
            ))}
          </div>
        </div>
      </div>
      
    </div>
  );
}

const inputCls = "w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-background/80 px-4 py-3.5 text-sm font-medium placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50 hover:border-indigo-500/30 transition-all backdrop-blur-sm";
