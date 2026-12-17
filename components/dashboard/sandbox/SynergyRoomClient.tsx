"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, Handshake, Brain, RefreshCw, AlertTriangle, 
  Copy, Check, ArrowRight, ArrowLeft, Play, Zap, Calendar, 
  HelpCircle, CheckCircle, Info, ChevronRight, Rocket, Cpu, User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { runSynergySimulation } from "@/lib/actions/ai.actions";
import { createCofounderTrial } from "@/lib/actions/cofounderTrial.actions";
import type { SynergyReport, SynergyTemplateId } from "@/types/synergy.types";

interface Connection {
  id: string;
  full_name: string;
  username: string;
  avatar_url: string;
  role: string;
}

interface SynergyRoomClientProps {
  connectionsList: Connection[];
  myStartups: any[];
}

const TEMPLATES: Array<{ id: SynergyTemplateId; name: string; duration: string; desc: string; icon: any; color: string }> = [
  { 
    id: "validation_sprint", 
    name: "Validation Sprint", 
    duration: "7 Days", 
    desc: "Test market traction. Build a landing page, draft copy, set up conversion waitlists, and launch on social.", 
    icon: Rocket,
    color: "indigo" 
  },
  { 
    id: "mvp_speedrun", 
    name: "MVP Speedrun", 
    duration: "14 Days", 
    desc: "Build operational code. Speed run database schemas, auth gates, single core utility, and payment sandboxes.", 
    icon: Cpu,
    color: "blue" 
  },
  { 
    id: "customer_discovery", 
    name: "Customer Discovery", 
    duration: "5 Days", 
    desc: "De-risk concept scopes. Draft question scripts, identify target personas, and conduct 3 real user validation interviews.", 
    icon: Brain,
    color: "emerald" 
  }
];

const LOADING_PHASES = [
  "Resolving developer profile configurations...",
  "Running complementary skills correlation algorithms...",
  "Simulating target sprint milestones execution paths...",
  "Engaging Gemini AI to synthesize synergy insights..."
];

export function SynergyRoomClient({ connectionsList, myStartups }: SynergyRoomClientProps) {
  const router = useRouter();
  const [selectedPartnerId, setSelectedPartnerId] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<SynergyTemplateId>("validation_sprint");
  const [isPending, startTransition] = useTransition();
  const [report, setReport] = useState<SynergyReport | null>(null);
  const [copiedIcebreakerIdx, setCopiedIcebreakerIdx] = useState<number | null>(null);
  const [initTrialPending, setInitTrialPending] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [phaseIndex, setPhaseIndex] = useState(0);

  const startSimulation = () => {
    if (!selectedPartnerId) return;
    setErrorMsg(null);
    setReport(null);
    setSuccessMsg(null);
    setPhaseIndex(0);

    const interval = setInterval(() => {
      setPhaseIndex((prev) => (prev + 1) % LOADING_PHASES.length);
    }, 1200);

    startTransition(async () => {
      const res = await runSynergySimulation(selectedPartnerId, selectedTemplateId);
      clearInterval(interval);
      if (res.error) {
        setErrorMsg(res.error);
      } else if (res.data) {
        setReport(res.data);
      }
    });
  };

  const handleCopyIcebreaker = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIcebreakerIdx(idx);
    setTimeout(() => setCopiedIcebreakerIdx(null), 2000);
  };

  const handleInitializeSandbox = async () => {
    if (!report || !selectedPartnerId) return;
    setInitTrialPending(true);
    setErrorMsg(null);

    const partner = connectionsList.find(c => c.id === selectedPartnerId);
    const projectName = `Synergy: ${partner?.full_name || "Partner"} Joint Sprint`;
    const projectDescription = `AI-generated ${selectedTemplateId.replace("_", " ")} collaboration prototype.`;

    const initialMilestones = report.sprintRoadmap.map(m => ({
      title: m.title,
      description: m.description,
      daysFromNow: m.daysFromNow
    }));

    try {
      const res = await createCofounderTrial(
        selectedPartnerId,
        projectName,
        projectDescription,
        initialMilestones
      );

      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setSuccessMsg("Trial sandbox launched! Redirecting to dashboard...");
        setTimeout(() => {
          router.push("/dashboard/sandbox");
        }, 1500);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to create sandbox trial");
    } finally {
      setInitTrialPending(false);
    }
  };

  const selectedPartner = connectionsList.find(c => c.id === selectedPartnerId);

  return (
    <div className="space-y-8 font-sans max-w-7xl mx-auto">
      {/* 1. Dashboard Page Banner */}
      <header className="premium-glass-card rounded-[2.5rem] p-8 sm:p-10 relative overflow-hidden border border-white/20 dark:border-white/10 text-left">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
        <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-indigo-500/10 blur-[110px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-400/15 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-indigo-750 dark:text-indigo-400 shadow-sm backdrop-blur-md">
            <Sparkles className="h-4 w-4 text-indigo-500 animate-pulse" />
            AI Labs • Dynamic Synergy Simulation
          </span>
          <h1 className="font-display text-5xl font-black tracking-tight text-slate-900 dark:text-white drop-shadow-sm">
            Founder <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">Synergy Room</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm font-semibold max-w-2xl leading-relaxed">
            Run real-time compatibility testing with your connections using advanced AI. Analyze complimentary skills, draft icebreakers, and blueprint sandboxes.
          </p>
        </div>
      </header>

      {/* Main Workspace grid */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left Column: Set parameters */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-[2rem] border border-border/80 bg-card/65 backdrop-blur-xl shadow-xl space-y-6 text-left">
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Handshake className="h-5.5 w-5.5 text-indigo-500" />
              Configure Simulation
            </h2>

            {/* Select connection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Select Network Connection</label>
              {connectionsList.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-border text-center text-xs font-semibold text-muted-foreground bg-muted/20">
                  No accepted connections found yet. Add connections on the network map first to run tests.
                </div>
              ) : (
                <select 
                  value={selectedPartnerId}
                  onChange={(e) => setSelectedPartnerId(e.target.value)}
                  disabled={isPending}
                  className="flex h-12 w-full rounded-xl border border-input bg-white/50 dark:bg-white/5 px-3 py-2 text-sm font-semibold outline-none focus:border-indigo-500/50"
                >
                  <option value="" disabled>-- Choose a Founder or Builder --</option>
                  {connectionsList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name} (@{c.username}) — {c.role}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Select Collaboration Template */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider block">Choose Sprint Template</label>
              <div className="grid gap-3">
                {TEMPLATES.map((tmpl) => {
                  const active = selectedTemplateId === tmpl.id;
                  const TmplIcon = tmpl.icon;
                  return (
                    <button
                      key={tmpl.id}
                      type="button"
                      onClick={() => setSelectedTemplateId(tmpl.id)}
                      disabled={isPending}
                      className={`flex items-start gap-4 rounded-2xl border p-4 transition-all text-left group/btn cursor-pointer ${
                        active 
                          ? "border-indigo-500/40 bg-indigo-500/5 dark:bg-indigo-950/10 shadow-sm"
                          : "border-border bg-white/40 hover:bg-white/60 dark:bg-background/80 dark:hover:bg-card dark:bg-background/80"
                      }`}
                    >
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                        active 
                          ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-500" 
                          : "bg-muted border-border text-muted-foreground group-hover/btn:text-foreground"
                      }`}>
                        <TmplIcon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-sm text-foreground">{tmpl.name}</p>
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${
                            active 
                              ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" 
                              : "bg-muted border-border text-muted-foreground"
                          }`}>{tmpl.duration}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 font-medium leading-relaxed">{tmpl.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 dark:border-red-950/30 dark:bg-red-950/20 p-3.5 flex items-start gap-2">
                <AlertTriangle className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs text-red-800 dark:text-red-300 font-semibold leading-relaxed">{errorMsg}</p>
              </div>
            )}

            <Button
              onClick={startSimulation}
              disabled={isPending || !selectedPartnerId}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black shadow-lg hover:shadow-indigo-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Calculating Fit...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Run AI Synergy Analysis
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Right Column: Loading or Results */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {isPending && (
              <motion.div
                key="loading-box"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="p-8 rounded-[2rem] border border-indigo-500/10 bg-indigo-500/[0.01] dark:bg-indigo-950/[0.01] backdrop-blur-xl text-center min-h-[400px] flex flex-col items-center justify-center"
              >
                <div className="h-16 w-16 bg-indigo-500/15 border border-indigo-500/25 text-indigo-500 rounded-3xl flex items-center justify-center mb-6 shadow-inner animate-pulse">
                  <Brain className="h-8 w-8 animate-spin-slow" />
                </div>
                <h3 className="font-display font-black text-xl text-foreground">Analyzing Chemistry...</h3>
                <p className="mt-2 text-xs font-bold text-muted-foreground animate-pulse leading-relaxed">
                  {LOADING_PHASES[phaseIndex]}
                </p>
                
                {/* Visual loading timeline mock */}
                <div className="mt-8 flex items-center justify-center gap-2 w-32">
                  {[0, 1, 2, 3].map((idx) => (
                    <span 
                      key={idx} 
                      className={`h-2 rounded-full transition-all duration-500 ${
                        idx === phaseIndex 
                          ? "w-8 bg-indigo-500" 
                          : "w-2 bg-muted-foreground/30"
                      }`} 
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {report && !isPending && (
              <motion.div
                key="results-box"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6 text-left"
              >
                {/* Synergy Score & Summary Card */}
                <Card variant="glass" className="p-6 overflow-hidden relative border border-white/20 dark:border-white/10">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-indigo-500/10 to-transparent blur-3xl pointer-events-none" />
                  
                  <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                    {/* SVG compatibility score meter */}
                    <div className="relative h-32 w-32 flex items-center justify-center shrink-0">
                      <div className="absolute inset-0 rounded-full bg-indigo-500/10 blur-xl animate-pulse" />
                      <svg className="absolute inset-0 h-full w-full transform -rotate-90">
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          className="stroke-slate-200 dark:stroke-zinc-800"
                          strokeWidth="6"
                          fill="transparent"
                        />
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="url(#synergy-score-grad)"
                          strokeWidth="8"
                          strokeLinecap="round"
                          fill="transparent"
                          strokeDasharray={351}
                          strokeDashoffset={351 - (351 * report.compatibilityScore) / 100}
                          className="transition-all duration-1000 ease-out"
                        />
                        <defs>
                          <linearGradient id="synergy-score-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#6366f1" />
                            <stop offset="100%" stopColor="#ec4899" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="text-center z-10">
                        <span className="font-display text-4xl font-black text-slate-900 dark:text-white leading-none block">{report.compatibilityScore}%</span>
                        <span className="text-[9px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest mt-1.5 block">Alignment</span>
                      </div>
                    </div>

                    {/* Summary text */}
                    <div className="flex-1 space-y-3">
                      <h3 className="font-display font-black text-2xl text-slate-900 dark:text-white leading-tight">
                        Simulation Completed
                      </h3>
                      <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400 leading-relaxed bg-white/40 dark:bg-black/20 rounded-2xl p-4 border border-border/40">
                        You have <span className="text-indigo-500 dark:text-indigo-400 font-bold">complementary capabilities</span> for the <span className="font-bold underline decoration-indigo-400/40">{TEMPLATES.find(t => t.id === selectedTemplateId)?.name}</span>. Start a trial sandbox to check coordination metrics.
                      </p>
                    </div>
                  </div>
                </Card>

                {/* Complementary Skills & Frictions */}
                <div className="grid gap-6 md:grid-cols-2">
                  {/* Skills Mapping */}
                  <div className="p-6 rounded-[2rem] border border-border bg-card/65 backdrop-blur-xl space-y-4">
                    <h4 className="text-sm font-black text-indigo-500 uppercase tracking-widest flex items-center gap-1.5">
                      <Zap className="h-4.5 w-4.5" /> Complementary Strengths
                    </h4>
                    <div className="space-y-3">
                      {report.complementarySkills.map((c, i) => (
                        <div key={i} className="p-3.5 rounded-xl border border-white/30 dark:border-white/10 bg-white/50 dark:bg-black/30 text-xs">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-black text-slate-900 dark:text-white px-2 py-0.5 bg-indigo-500/10 rounded-md text-[10px]">{c.skill}</span>
                            <span className="text-[10px] font-bold text-muted-foreground flex items-center gap-1">
                              <User className="h-3.5 w-3.5 text-muted-foreground" /> {c.possessedBy.split(" ")[0]}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-zinc-450 leading-relaxed mt-1.5 font-medium">{c.synergyBenefit}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Operational Frictions */}
                  <div className="p-6 rounded-[2rem] border border-border bg-card/65 backdrop-blur-xl space-y-4 flex flex-col justify-between">
                    <div className="space-y-4">
                      <h4 className="text-sm font-black text-amber-500 uppercase tracking-widest flex items-center gap-1.5">
                        <AlertTriangle className="h-4.5 w-4.5" /> Friction Checks
                      </h4>
                      <div className="space-y-3">
                        {report.potentialFrictions.map((f, i) => (
                          <div key={i} className="p-3.5 rounded-xl border border-amber-500/10 bg-amber-500/[0.02] text-xs flex items-start gap-2.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                            <p className="text-slate-600 dark:text-zinc-400 leading-relaxed font-semibold">{f}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl border border-blue-500/15 bg-blue-500/[0.02] p-3 text-[10.5px] leading-relaxed text-blue-700 dark:text-blue-400 flex items-start gap-2">
                      <Info className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>Frictions are not barriers; they denote how to optimize work delegation during trials.</span>
                    </div>
                  </div>
                </div>

                {/* Icebreaker Prompts */}
                <div className="p-6 rounded-[2rem] border border-border bg-card/65 backdrop-blur-xl space-y-4">
                  <h4 className="text-sm font-black text-purple-500 uppercase tracking-widest flex items-center gap-1.5">
                    <Sparkles className="h-4.5 w-4.5 animate-pulse" /> Custom Icebreaker Dialogues
                  </h4>
                  <div className="grid gap-3">
                    {report.icebreakerPrompts.map((promptText, i) => {
                      const isCopied = copiedIcebreakerIdx === i;
                      return (
                        <div 
                          key={i} 
                          className="flex items-center justify-between gap-4 p-3.5 rounded-xl border border-white/30 dark:border-white/10 bg-white/50 dark:bg-black/30 hover:border-purple-500/25 transition-all text-xs"
                        >
                          <p className="font-mono text-slate-800 dark:text-zinc-300 leading-relaxed italic pr-4">&ldquo;{promptText.replace(/^"|"$/g, "")}&rdquo;</p>
                          <button
                            onClick={() => handleCopyIcebreaker(promptText, i)}
                            className="p-2 rounded-lg bg-background hover:bg-muted text-muted-foreground transition-colors border border-border shrink-0 cursor-pointer"
                            title="Copy message to clipboard"
                          >
                            {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Sprint Roadmap Preview */}
                <div className="p-6 rounded-[2rem] border border-border bg-card/65 backdrop-blur-xl space-y-4 text-left">
                  <h4 className="text-sm font-black text-indigo-500 uppercase tracking-widest flex items-center gap-1.5">
                    <Calendar className="h-4.5 w-4.5" /> Suggested Sprint Roadmap
                  </h4>
                  <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                    {report.sprintRoadmap.map((mile, i) => (
                      <div key={i} className="p-4 rounded-xl border border-white/20 dark:border-white/5 bg-white/30 dark:bg-black/25 flex flex-col justify-between">
                        <div>
                          <span className="text-[9px] font-black uppercase text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                            Due Day {mile.daysFromNow}
                          </span>
                          <p className="font-extrabold text-xs text-foreground mt-2 leading-tight">{mile.title}</p>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-2.5 font-semibold leading-relaxed line-clamp-3">
                          {mile.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sandbox initiation CTA */}
                {successMsg && (
                  <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    {successMsg}
                  </div>
                )}
                
                <Card variant="glass" className="p-6 overflow-hidden relative border border-emerald-500/20 bg-emerald-500/[0.02]">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
                    <div className="text-left space-y-1">
                      <h4 className="font-extrabold text-base text-foreground flex items-center gap-1.5">
                        <Handshake className="h-5 w-5 text-emerald-500" /> Ready to build together?
                      </h4>
                      <p className="text-xs text-muted-foreground font-medium">
                        Instantiate a 30-day sandbox trial using these AI milestones to record progress.
                      </p>
                    </div>
                    <Button
                      onClick={handleInitializeSandbox}
                      disabled={initTrialPending}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider px-6 py-3 cursor-pointer shrink-0 shadow-lg shadow-emerald-500/10 flex items-center gap-1.5"
                    >
                      {initTrialPending ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          Launching Sandbox...
                        </>
                      ) : (
                        <>
                          <Rocket className="h-3.5 w-3.5" />
                          Launch Sandbox
                        </>
                      )}
                    </Button>
                  </div>
                </Card>

              </motion.div>
            )}

            {!report && !isPending && (
              <motion.div
                key="empty-box"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-8 rounded-[2rem] border border-dashed border-border/80 bg-card/10 text-center min-h-[400px] flex flex-col items-center justify-center space-y-4"
              >
                <div className="h-16 w-16 rounded-3xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 flex items-center justify-center">
                  <Cpu className="h-8 w-8 animate-spin-slow" />
                </div>
                <div className="max-w-md">
                  <h3 className="font-display font-black text-xl text-foreground">Interactive Synergy Sandbox</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-2 font-semibold">
                    Select one of your accepted network connections from the left pane and pick a template. Run the simulation to generate an AI-powered synergy roadmap.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
