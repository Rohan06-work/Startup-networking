"use client";

import React, { useState, useEffect, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, CheckCircle2, ShieldAlert, Star, Cpu, Layers, Route, Info, Target, ArrowUpRight, ShieldCheck } from "lucide-react";
import { generateMarketMap } from "@/lib/actions/pitch-simulator.actions";
import { type CompetitorCoordinate } from "@/lib/data/pitch-simulator.data";

interface PitchFeedbackPanelProps {
  validation: any;
}

export function PitchFeedbackPanel({ validation }: PitchFeedbackPanelProps) {
  const [competitors, setCompetitors] = useState<CompetitorCoordinate[]>([]);
  const [activeComp, setActiveComp] = useState<CompetitorCoordinate | null>(null);
  const [activeAxis, setActiveAxis] = useState("Clarity");
  const [isPending, startTransition] = useTransition();

  const viability = validation.viability_score || 70;
  const pmf = validation.pmf_score || 70;
  const nextMove = validation.feedback?.suggestions?.[0] || "Turn your biggest assumption into one measurable customer experiment.";
  const scoreLabel = viability >= 75 ? "Strong foundation" : viability >= 55 ? "Promising, prove the gaps" : "Early hypothesis";

  // Calculate 5 axes for the Radar Chart
  const axes = [
    { name: "Clarity", score: Math.min(100, Math.max(30, Math.floor(viability * 1.05))), insight: "Can an investor repeat your customer, problem, and outcome in one sentence?", move: "Rewrite the opening line around one customer and one measurable outcome." },
    { name: "Market Size", score: Math.min(100, Math.max(30, Math.floor(pmf * 1.1))), insight: "Does the first niche lead to a credible expansion market?", move: "Name the initial wedge, buyer count, and adjacent market you unlock next." },
    { name: "Defensibility", score: Math.min(100, Math.max(30, Math.floor(viability * 0.85))), insight: "Why will customers stay after an incumbent notices the opportunity?", move: "Define the workflow, data, or integration that increases switching cost." },
    { name: "Traction", score: Math.min(100, Math.max(30, Math.floor(pmf * 0.9))), insight: "What evidence proves customers will change behaviour or pay?", move: "Run a pilot with one success metric and capture a before/after result." },
    { name: "Team Fit", score: Math.min(100, Math.max(30, Math.floor((viability + pmf) / 2))), insight: "Does the founding team have the right expertise for the hardest risk?", move: "List the one missing capability and turn it into a focused advisor or co-founder search." },
  ];
  const selectedAxis = axes.find((axis) => axis.name === activeAxis) ?? axes[0];

  useEffect(() => {
    startTransition(async () => {
      const res = await generateMarketMap(validation.id);
      if (res.data?.competitors) {
        setCompetitors(res.data.competitors);
        // Default select the user's startup
        const userStartup = res.data.competitors.find((c: any) => c.name.toLowerCase() === validation.idea_name.toLowerCase()) || res.data.competitors[0];
        setActiveComp(userStartup || null);
      }
    });
  }, [validation.id, validation.idea_name]);

  // Radar Chart calculations
  const cx = 150;
  const cy = 150;
  const r = 100;
  const getCoordinatesForRadar = (index: number, score: number) => {
    const angle = (index * 2 * Math.PI) / 5 - Math.PI / 2;
    const distance = (score / 100) * r;
    return {
      x: cx + distance * Math.cos(angle),
      y: cy + distance * Math.sin(angle),
    };
  };

  const radarPolygonPoints = axes
    .map((axis, i) => {
      const pt = getCoordinatesForRadar(i, axis.score);
      return `${pt.x},${pt.y}`;
    })
    .join(" ");

  const gridCircles = [0.25, 0.5, 0.75, 1].map((scale) => {
    const points = Array.from({ length: 5 }).map((_, i) => {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const x = cx + scale * r * Math.cos(angle);
      const y = cy + scale * r * Math.sin(angle);
      return `${x},${y}`;
    }).join(" ");
    return points;
  });

  return (
    <div className="space-y-8 text-left">
      <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white via-blue-50/50 to-violet-50/60 p-5 shadow-lg shadow-slate-950/[0.03] dark:border-white/10 dark:from-card dark:via-card dark:to-violet-950/20 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" /> Local evidence review
            </div>
            <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-950 dark:text-white sm:text-3xl">Investment snapshot</h2>
            <p className="mt-1.5 text-sm font-medium text-muted-foreground">{scoreLabel}. Use the report to tighten the narrative before you ask for a meeting.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[{ label: "Viability", score: viability, tone: "blue" }, { label: "PMF signal", score: pmf, tone: "violet" }].map(({ label, score, tone }) => (
              <div key={label} className="min-w-[130px] rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur dark:border-white/10 dark:bg-black/20">
                <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">{label}</p>
                <div className="mt-1 flex items-end justify-between gap-3"><span className="text-3xl font-black text-slate-950 dark:text-white">{score}</span><span className="mb-1 text-xs font-black text-muted-foreground">/100</span></div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"><div className={tone === "blue" ? "h-full rounded-full bg-blue-600" : "h-full rounded-full bg-violet-600"} style={{ width: `${score}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative mt-5 flex items-start gap-3 rounded-2xl border border-blue-100 bg-white/65 p-3.5 dark:border-blue-500/15 dark:bg-black/15">
          <Target className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <div><p className="text-[10px] font-black uppercase tracking-wider text-blue-700 dark:text-blue-400">Next best move</p><p className="mt-0.5 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">{nextMove}</p></div>
        </div>
      </section>

      {/* Dynamic Interactive Metrics & Graphs */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Radar Chart Panel */}
        <div className="rounded-[2rem] border border-slate-200 bg-card p-5 shadow-lg shadow-slate-950/[0.03] relative overflow-hidden flex flex-col justify-between items-center text-center dark:border-white/10 sm:p-6">
          <div className="w-full flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-violet-500" />
              Startup Strength Axes
            </h3>
            <span className="rounded-full bg-violet-50 px-2 py-1 text-[10px] font-black text-violet-700 dark:bg-violet-500/10 dark:text-violet-400">Radar analysis</span>
          </div>

          <div className="relative w-[300px] h-[300px]">
            <svg viewBox="0 0 300 300" className="w-full h-full">
              {/* Grids */}
              {gridCircles.map((pts, idx) => (
                <polygon
                  key={idx}
                  points={pts}
                  fill="none"
                  stroke="currentColor"
                  className="text-muted-foreground dark:text-zinc-800"
                  strokeWidth="1"
                />
              ))}

              {/* Axis lines */}
              {Array.from({ length: 5 }).map((_, i) => {
                const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
                const tx = cx + r * Math.cos(angle);
                const ty = cy + r * Math.sin(angle);
                return (
                  <line
                    key={i}
                    x1={cx}
                    y1={cy}
                    x2={tx}
                    y2={ty}
                    stroke="currentColor"
                    className="text-muted-foreground dark:text-zinc-800"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Filled Radar Polygon */}
              <polygon
                points={radarPolygonPoints}
                fill="rgba(124, 58, 237, 0.15)"
                stroke="rgb(139, 92, 246)"
                strokeWidth="2"
                className="transition-all duration-500"
              />

              {/* Data points */}
              {axes.map((axis, i) => {
                const pt = getCoordinatesForRadar(i, axis.score);
                return (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r="4.5"
                    onClick={() => setActiveAxis(axis.name)}
                    className={`cursor-pointer stroke-white transition-all duration-500 dark:stroke-zinc-950 ${activeAxis === axis.name ? "fill-fuchsia-500" : "fill-violet-600"}`}
                    strokeWidth="1.5"
                  />
                );
              })}

              {/* Axis Labels */}
              {axes.map((axis, i) => {
                const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
                const lx = cx + (r + 20) * Math.cos(angle);
                const ly = cy + (r + 14) * Math.sin(angle);
                let textAnchor: "middle" | "start" | "end" = "middle";
                if (Math.cos(angle) > 0.1) textAnchor = "start";
                else if (Math.cos(angle) < -0.1) textAnchor = "end";

                return (
                  <text
                    key={i}
                    x={lx}
                    y={ly}
                    textAnchor={textAnchor}
                    className="fill-slate-700 dark:fill-zinc-400 font-bold text-[9.5px] uppercase tracking-wider"
                    dominantBaseline="middle"
                  >
                    {axis.name} ({axis.score})
                  </text>
                );
              })}
            </svg>
          </div>
          <div className="mt-2 grid w-full grid-cols-5 gap-1.5" aria-label="Axis focus">
            {axes.map((axis) => (
              <button key={axis.name} type="button" onClick={() => setActiveAxis(axis.name)} className={`rounded-lg px-1 py-1.5 text-[9px] font-black transition ${activeAxis === axis.name ? "bg-violet-600 text-white shadow-sm" : "bg-slate-100 text-slate-500 hover:bg-violet-50 hover:text-violet-700 dark:bg-white/5 dark:text-zinc-400"}`}>
                {axis.score}
              </button>
            ))}
          </div>
          <motion.div key={selectedAxis.name} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-3 w-full rounded-2xl border border-violet-100 bg-violet-50/70 p-3 text-left dark:border-violet-500/15 dark:bg-violet-500/[0.07]">
            <p className="text-[10px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-400">Axis focus · {selectedAxis.name} <span className="ml-1 text-violet-500">{selectedAxis.score}/100</span></p>
            <p className="mt-1 text-xs font-medium leading-relaxed text-slate-700 dark:text-zinc-300">{selectedAxis.insight}</p>
            <p className="mt-1.5 text-xs font-bold leading-relaxed text-violet-800 dark:text-violet-300">Try this: {selectedAxis.move}</p>
          </motion.div>
        </div>

        {/* 2D Market Landscape Competitor Map */}
        <div className="rounded-[2rem] border border-slate-200 bg-card p-5 shadow-lg shadow-slate-950/[0.03] flex flex-col justify-between dark:border-white/10 sm:p-6">
          <div className="w-full flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Route className="h-4 w-4 text-blue-500" />
              2D Competitor Mapping
            </h3>
            <span className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-black text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">Click a node</span>
          </div>

          <div className="relative w-full aspect-square border border-dashed border-slate-200 dark:border-zinc-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-card/80 flex flex-col justify-center items-center">
            {isPending ? (
              <div className="flex flex-col items-center space-y-2 py-10">
                <div className="h-8 w-8 rounded-full border-2 border-blue-500/20 border-t-blue-600 animate-spin" />
                <span className="text-xs font-semibold text-muted-foreground">Plotting landscape...</span>
              </div>
            ) : (
              <div className="w-full h-full relative">
                <svg viewBox="0 0 300 300" className="w-full h-full">
                  {/* Grid Lines */}
                  <line x1="30" y1="150" x2="270" y2="150" stroke="currentColor" className="text-muted-foreground dark:text-zinc-800" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="150" y1="30" x2="150" y2="270" stroke="currentColor" className="text-muted-foreground dark:text-zinc-800" strokeWidth="1" strokeDasharray="3,3" />

                  {/* Core Axis Lines */}
                  <line x1="30" y1="270" x2="270" y2="270" stroke="currentColor" className="text-muted-foreground dark:text-zinc-700" strokeWidth="1.5" />
                  <line x1="30" y1="30" x2="30" y2="270" stroke="currentColor" className="text-muted-foreground dark:text-zinc-700" strokeWidth="1.5" />

                  {/* Axis Arrows */}
                  <polygon points="270,267 276,270 270,273" className="fill-slate-300 dark:fill-zinc-700" />
                  <polygon points="27,30 30,24 33,30" className="fill-slate-300 dark:fill-zinc-700" />

                  {/* Axis Text Labels */}
                  <text x="150" y="292" textAnchor="middle" className="fill-slate-500 dark:fill-zinc-550 text-[8px] font-bold uppercase tracking-wider">Price/Accessibility (Enterprise → Free)</text>
                  <text x="10" y="150" textAnchor="middle" transform="rotate(-90 10 150)" className="fill-slate-500 dark:fill-zinc-550 text-[8px] font-bold uppercase tracking-wider">Feature Richness (Niche → Complex)</text>

                  {/* Competitor Nodes */}
                  {competitors.map((c, i) => {
                    const cxVal = 30 + (c.x / 100) * 240;
                    const cyVal = 270 - (c.y / 100) * 240;
                    const isUser = c.name.toLowerCase() === validation.idea_name.toLowerCase();

                    return (
                      <g key={i} className="cursor-pointer" onClick={() => setActiveComp(c)}>
                        {isUser && (
                          <circle cx={cxVal} cy={cyVal} r="14" className="fill-blue-500/20 stroke-none animate-ping" />
                        )}
                        <circle
                          cx={cxVal}
                          cy={cyVal}
                          r={isUser ? "7.5" : "5.5"}
                          className={`${
                            isUser
                              ? "fill-blue-600 stroke-white dark:stroke-zinc-950"
                              : activeComp?.name === c.name
                              ? "fill-violet-500 stroke-white dark:stroke-zinc-950"
                              : "fill-slate-400 dark:fill-zinc-650"
                          } transition-all duration-300 hover:scale-125`}
                          strokeWidth="1.5"
                        />
                        <text
                          x={cxVal}
                          y={cyVal - (isUser ? 12 : 9)}
                          textAnchor="middle"
                          className={`text-[8.5px] font-black tracking-tight ${
                            isUser
                              ? "fill-blue-600 dark:fill-blue-400"
                              : activeComp?.name === c.name
                              ? "fill-violet-600 dark:fill-violet-400"
                              : "fill-slate-600 dark:fill-zinc-400"
                          }`}
                        >
                          {c.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Selected Node details */}
                <AnimatePresence mode="wait">
                  {activeComp && (
                    <motion.div
                      key={activeComp.name}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute bottom-1.5 left-1.5 right-1.5 bg-white/95 dark:bg-background/80 border border-slate-200 dark:border-zinc-800 rounded-xl p-2.5 shadow-md flex items-start gap-2 relative z-10"
                    >
                      <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tight flex items-center gap-1.5">
                          {activeComp.name}
                          <span className="text-[8.5px] font-semibold text-muted-foreground">(X:{activeComp.x}, Y:{activeComp.y})</span>
                        </p>
                        <p className="text-[10px] text-zinc-600 dark:text-zinc-400 leading-normal font-medium">{activeComp.description}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
          {!isPending && competitors.length > 0 && (
            <div className="mt-3">
              <p className="mb-2 text-[10px] font-black uppercase tracking-wider text-muted-foreground">Positioning scenarios</p>
              <div className="grid grid-cols-2 gap-2">
                {competitors.map((competitor) => {
                  const isUser = competitor.name.toLowerCase() === validation.idea_name.toLowerCase();
                  const selected = activeComp?.name === competitor.name;
                  return <button key={competitor.name} type="button" onClick={() => setActiveComp(competitor)} className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${selected ? "border-blue-500 bg-blue-50 text-blue-800 dark:bg-blue-500/10 dark:text-blue-300" : "border-slate-200 bg-white hover:border-blue-300 dark:border-white/10 dark:bg-white/[0.03]"}`}><span className={`h-2 w-2 rounded-full ${isUser ? "bg-blue-600" : "bg-slate-400"}`} /><span className="truncate text-[10px] font-bold">{competitor.name}</span></button>;
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* detailed feedback reports */}
      <div className="rounded-[2rem] border border-slate-200 bg-card p-5 shadow-lg shadow-slate-950/[0.03] space-y-6 dark:border-white/10 sm:p-6">
        <div>
          <div className="flex items-start justify-between gap-4"><div><h3 className="text-xl font-black text-slate-900 dark:text-white">{validation.idea_name}</h3><p className="text-sm text-blue-600 dark:text-blue-400 font-semibold">{validation.tagline}</p></div><span className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-[10px] font-black text-muted-foreground dark:border-white/10"><ArrowUpRight className="h-3.5 w-3.5" /> Brief ready</span></div>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          {/* Strengths */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              Key Strengths
            </h4>
            <ul className="space-y-2">
              {(validation.feedback?.strengths || []).map((s: string, idx: number) => (
                <li key={idx} className="text-xs text-slate-700 dark:text-zinc-300 font-semibold leading-relaxed">
                  • {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-orange-600 dark:text-orange-400 flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4" />
              Risks &amp; Weaknesses
            </h4>
            <ul className="space-y-2">
              {(validation.feedback?.weaknesses || []).map((w: string, idx: number) => (
                <li key={idx} className="text-xs text-slate-700 dark:text-zinc-300 font-semibold leading-relaxed">
                  • {w}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="h-px bg-border" />

        {/* Suggestions & Tech Stack */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Suggestions */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
              <Star className="h-4 w-4 text-amber-500" />
              Validation Action Items
            </h4>
            <ul className="space-y-2">
              {(validation.feedback?.suggestions || []).map((s: string, idx: number) => (
                <li key={idx} className="text-xs text-slate-700 dark:text-zinc-300 font-semibold leading-relaxed">
                  {idx + 1}. {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-violet-500" />
              Recommended Tech Stack
            </h4>
            <div className="flex flex-wrap gap-2">
              {(validation.feedback?.tech_stack || []).map((tech: string) => (
                <span key={tech} className="text-xs font-bold px-3 py-1 rounded-xl bg-violet-100 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-800/20">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 12-Month Roadmap & Investor Profile */}
        {validation.feedback?.roadmap_12m && (
          <>
            <div className="h-px bg-border" />
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-blue-500 animate-pulse" />
                  Target Investor Profile
                </h4>
                <p className="text-xs text-slate-700 dark:text-zinc-300 font-semibold leading-relaxed">
                  {validation.feedback.investor_profile || "Pre-seed angel investors focusing on SaaS and AI builds."}
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Route className="h-4 w-4 text-indigo-500" />
                  Proposed 12-Month Roadmap
                </h4>
                <ul className="space-y-2">
                  {(validation.feedback.roadmap_12m || []).map((r: string, idx: number) => (
                    <li key={idx} className="text-xs text-slate-700 dark:text-zinc-300 font-semibold leading-relaxed">
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}

        {/* 30-Second Elevator Pitch Refinement */}
        <div className="h-px bg-border" />
        <div className="rounded-2xl border border-blue-500/20 bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-transparent p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> 30-Second Pitch Hook (Elevator Pitch)
            </span>
            <button
              type="button"
              onClick={() => {
                const pitchText = validation.feedback?.elevator_pitch || `${validation.idea_name}: ${validation.tagline}`;
                navigator.clipboard.writeText(pitchText);
                alert("Elevator pitch copied to clipboard!");
              }}
              className="text-[10px] font-black text-blue-600 dark:text-blue-400 hover:underline"
            >
              Copy Pitch Hook
            </button>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-zinc-200 leading-relaxed italic">
            &ldquo;{validation.feedback?.elevator_pitch || `${validation.idea_name} solves critical inefficiencies with our purpose-built platform. By replacing manual workarounds, we deliver measurable ROI in under 30 days.`}&rdquo;
          </p>
        </div>

        {/* Y Combinator & Sequoia Readiness Checklist */}
        <div className="h-px bg-border" />
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Venture Readiness Checklist (YC &amp; Sequoia Criteria)
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Audit of proven milestones versus assumptions that need validation.
              </p>
            </div>
          </div>

          <div className="grid gap-3">
            {(validation.feedback?.readiness_checklist || [
              { id: "1", title: "Identifiable ICP & Urgent Pain", category: "Problem & PMF", status: "validated", proofNote: "Clearly defined user segment and pain point in the briefing.", actionItem: "Interview 5 prospects." },
              { id: "2", title: "Customer Traction & Pilot Proof", category: "Traction", status: "in_progress", proofNote: "Early evidence cited; expand pilot proof points.", actionItem: "Get 2 signed LOIs." },
              { id: "3", title: "Unit Economics & Gross Margins", category: "Finance", status: "in_progress", proofNote: "Pricing structure defined; validate CAC payback.", actionItem: "Target 75%+ gross margin." },
              { id: "4", title: "Defensible Moat & IP", category: "Defensibility", status: "in_progress", proofNote: "High switching cost needed to ward off copycats.", actionItem: "Map data flywheel." }
            ]).map((item: any) => (
              <div key={item.id} className="rounded-xl border border-border/80 bg-card p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                      item.status === "validated"
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        : item.status === "in_progress"
                        ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                        : "bg-rose-500/10 text-rose-600 border-rose-500/20"
                    }`}>
                      {item.status === "validated" ? "✓ Validated" : item.status === "in_progress" ? "⏳ In Progress" : "⚠️ Untested"}
                    </span>
                    <span className="text-xs font-black text-slate-900 dark:text-white">{item.title}</span>
                  </div>
                  <p className="text-xs text-muted-foreground font-medium">{item.proofNote}</p>
                </div>
                <div className="shrink-0 bg-slate-50 dark:bg-zinc-900 border border-border/60 rounded-lg px-3 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                  Next: {item.actionItem}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pre-emptive Investor Objection Handlers */}
        {validation.feedback?.objections_and_handlers && (
          <>
            <div className="h-px bg-border" />
            <div className="space-y-4">
              <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-500" />
                Pre-Emptive Objection Defense
              </h4>
              <div className="grid gap-3">
                {validation.feedback.objections_and_handlers.map((obj: any, i: number) => (
                  <div key={i} className="rounded-xl border border-border/80 bg-card p-4 space-y-2">
                    <p className="text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider">{obj.partner}</p>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">&ldquo;{obj.objection}&rdquo;</p>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-border/60 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed font-medium">
                      <span className="font-bold text-violet-600 dark:text-violet-400">Winning Response: </span>
                      {obj.recommendedResponse}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

