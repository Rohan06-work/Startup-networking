"use client";

import React, { useState, useEffect, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Award, TrendingUp, CheckCircle2, ShieldAlert, Star, Cpu, Layers, Route, Info } from "lucide-react";
import { generateMarketMap } from "@/lib/actions/pitch-simulator.actions";
import { type CompetitorCoordinate } from "@/lib/data/pitch-simulator.data";

interface PitchFeedbackPanelProps {
  validation: any;
}

export function PitchFeedbackPanel({ validation }: PitchFeedbackPanelProps) {
  const [competitors, setCompetitors] = useState<CompetitorCoordinate[]>([]);
  const [activeComp, setActiveComp] = useState<CompetitorCoordinate | null>(null);
  const [isPending, startTransition] = useTransition();

  const viability = validation.viability_score || 70;
  const pmf = validation.pmf_score || 70;

  // Calculate 5 axes for the Radar Chart
  const axes = [
    { name: "Clarity", score: Math.min(100, Math.max(30, Math.floor(viability * 1.05))) },
    { name: "Market Size", score: Math.min(100, Math.max(30, Math.floor(pmf * 1.1))) },
    { name: "Defensibility", score: Math.min(100, Math.max(30, Math.floor(viability * 0.85))) },
    { name: "Traction", score: Math.min(100, Math.max(30, Math.floor(pmf * 0.9))) },
    { name: "Team Fit", score: Math.min(100, Math.max(30, Math.floor((viability + pmf) / 2))) },
  ];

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
      {/* Dynamic Interactive Metrics & Graphs */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Radar Chart Panel */}
        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-xl relative overflow-hidden flex flex-col justify-between items-center text-center">
          <div className="w-full flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-violet-500" />
              Startup Strength Axes
            </h3>
            <span className="text-[10px] font-bold text-muted-foreground">Radar Analysis</span>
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
                  className="text-slate-200 dark:text-zinc-800"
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
                    className="text-slate-200 dark:text-zinc-800"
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
                    className="fill-violet-600 stroke-white dark:stroke-zinc-950 transition-all duration-500"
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
        </div>

        {/* 2D Market Landscape Competitor Map */}
        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-xl flex flex-col justify-between">
          <div className="w-full flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Route className="h-4 w-4 text-blue-500" />
              2D Competitor Mapping
            </h3>
            <span className="text-[10px] font-bold text-muted-foreground">Market Landscape</span>
          </div>

          <div className="relative w-full aspect-square border border-dashed border-slate-200 dark:border-zinc-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-zinc-900/10 flex flex-col justify-center items-center">
            {isPending ? (
              <div className="flex flex-col items-center space-y-2 py-10">
                <div className="h-8 w-8 rounded-full border-2 border-blue-500/20 border-t-blue-600 animate-spin" />
                <span className="text-xs font-semibold text-muted-foreground">Plotting landscape...</span>
              </div>
            ) : (
              <div className="w-full h-full relative">
                <svg viewBox="0 0 300 300" className="w-full h-full">
                  {/* Grid Lines */}
                  <line x1="30" y1="150" x2="270" y2="150" stroke="currentColor" className="text-slate-200 dark:text-zinc-800" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="150" y1="30" x2="150" y2="270" stroke="currentColor" className="text-slate-200 dark:text-zinc-800" strokeWidth="1" strokeDasharray="3,3" />

                  {/* Core Axis Lines */}
                  <line x1="30" y1="270" x2="270" y2="270" stroke="currentColor" className="text-slate-300 dark:text-zinc-700" strokeWidth="1.5" />
                  <line x1="30" y1="30" x2="30" y2="270" stroke="currentColor" className="text-slate-300 dark:text-zinc-700" strokeWidth="1.5" />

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
                      className="absolute bottom-1.5 left-1.5 right-1.5 bg-white/95 dark:bg-zinc-950/95 border border-slate-200 dark:border-zinc-800 rounded-xl p-2.5 shadow-md flex items-start gap-2 relative z-10"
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
        </div>
      </div>

      {/* detailed feedback reports */}
      <div className="rounded-[2rem] border border-border bg-card p-6 shadow-xl space-y-6">
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white">{validation.idea_name}</h3>
          <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold">{validation.tagline}</p>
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
      </div>
    </div>
  );
}
