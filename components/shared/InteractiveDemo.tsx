"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  TrendingUp, 
  UserCheck, 
  Zap, 
  Cpu, 
  MessageSquare, 
  CheckCircle, 
  Terminal, 
  Plus, 
  ArrowRight,
  Shield,
  Send,
  Users
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function InteractiveDemo() {
  const [activeTab, setActiveTab] = useState<"score" | "intros" | "shipyard">("score");

  // Tab 1: Founder Score state
  const [score, setScore] = useState(780);
  const [streak, setStreak] = useState(12);
  const [logs, setLogs] = useState([
    { id: 1, text: "Logged daily codebase updates", points: "+15 XP", type: "code" },
    { id: 2, text: "Swapped playbooks in SaaS Circle", points: "+30 XP", type: "circle" },
    { id: 3, text: "Got transparent equity endorsement", points: "+50 XP", type: "endorse" },
  ]);

  const handleIncrementStreak = () => {
    if (score >= 950) return;
    setScore(prev => prev + 25);
    setStreak(prev => prev + 1);
    const newLog = {
      id: Date.now(),
      text: "Completed high-momentum execution check-in",
      points: "+25 XP",
      type: "streak"
    };
    setLogs(prev => [newLog, ...prev.slice(0, 3)]);
  };

  // Tab 2: Warm Intros state
  const [matchStep, setMatchStep] = useState<"idle" | "matching" | "connected">("idle");
  const [introLogs, setIntroLogs] = useState<string[]>([]);
  const matchInterval = useRef<NodeJS.Timeout | null>(null);

  const startIntroMatching = () => {
    setMatchStep("matching");
    setIntroLogs([]);
    
    const steps = [
      "Analyzing founder's profile & validation scores...",
      "Matching industry niche: AI SaaS GTM playbooks...",
      "Locating active connector paths: 2nd-degree mutual nodes found.",
      "Composing optimized introduction request... Done.",
      "Delivering personalized intro invite via StartupSync AI Node."
    ];

    let currentStep = 0;
    if (matchInterval.current) clearInterval(matchInterval.current);

    matchInterval.current = setInterval(() => {
      if (currentStep < steps.length) {
        setIntroLogs(prev => [...prev, steps[currentStep]]);
        currentStep++;
      } else {
        if (matchInterval.current) clearInterval(matchInterval.current);
        setMatchStep("connected");
      }
    }, 1000);
  };

  useEffect(() => {
    return () => {
      if (matchInterval.current) clearInterval(matchInterval.current);
    };
  }, []);

  // Tab 3: AI Shipyard state
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [isBuilding, setIsBuilding] = useState(false);
  const [pitchText, setPitchText] = useState("");
  const shipyardInterval = useRef<NodeJS.Timeout | null>(null);

  const startAiBuild = () => {
    setIsBuilding(true);
    setTerminalLogs(["[SYS] Initializing StartupSync AI Agent...", "[SYS] Fetching project schema & current repository code..."]);
    setPitchText("");

    const logsList = [
      "[SYS] Audit: Clean of secrets. TruffleScan security gate: PASSED.",
      "[SYS] Compiling nextjs server routes & bundling endpoints...",
      "[AI] Custom Pitch: Generative landing framework instantiated.",
      "[AI] Optimization: Added dynamic viewport priority tag for fast Largest Contentful Paint (LCP).",
      "[SYS] Deploying to edge cloud... Complete."
    ];

    let index = 0;
    if (shipyardInterval.current) clearInterval(shipyardInterval.current);

    shipyardInterval.current = setInterval(() => {
      if (index < logsList.length) {
        setTerminalLogs(prev => [...prev, logsList[index]]);
        index++;
      } else {
        if (shipyardInterval.current) clearInterval(shipyardInterval.current);
        setIsBuilding(false);
        setPitchText("🏆 Elevator Pitch generated! StartupSync accelerates high-equity matchmakings by pairing peer reputation scores (Founder Score) with fully autonomous execution workflows (AI Shipyard) to solve founder/hire scaling constraints in real-time.");
      }
    }, 900);
  };

  useEffect(() => {
    return () => {
      if (shipyardInterval.current) clearInterval(shipyardInterval.current);
    };
  }, []);

  return (
    <div className="dark mx-auto w-full max-w-5xl space-y-4 rounded-[2rem] border border-border/80 bg-card/70 p-3 shadow-[0_22px_60px_-42px_rgba(15,23,42,0.45)] backdrop-blur-xl sm:p-4">
      {/* Dynamic Tab Controllers */}
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-200/70 bg-white/80 p-1.5 backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/80">
        <button
          onClick={() => setActiveTab("score")}
          className={`relative flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
            activeTab === "score" 
              ? "text-white" 
              : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white"
          }`}
        >
          {activeTab === "score" && (
            <motion.div
              layoutId="activeTabDemo"
              className="absolute inset-0 bg-blue-600 rounded-xl -z-10 shadow-lg shadow-blue-600/15"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <TrendingUp className="h-4 w-4 relative z-10" /> <span className="relative z-10">Founder Score</span>
        </button>
        <button
          onClick={() => {
            setActiveTab("intros");
            setMatchStep("idle");
            setIntroLogs([]);
          }}
          className={`relative flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
            activeTab === "intros" 
              ? "text-white" 
              : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white"
          }`}
        >
          {activeTab === "intros" && (
            <motion.div
              layoutId="activeTabDemo"
              className="absolute inset-0 bg-blue-600 rounded-xl -z-10 shadow-lg shadow-blue-600/15"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <UserCheck className="h-4 w-4 relative z-10" /> <span className="relative z-10">Warm Intros Node</span>
        </button>
        <button
          onClick={() => {
            setActiveTab("shipyard");
            setTerminalLogs([]);
            setIsBuilding(false);
            setPitchText("");
          }}
          className={`relative flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
            activeTab === "shipyard" 
              ? "text-white" 
              : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white"
          }`}
        >
          {activeTab === "shipyard" && (
            <motion.div
              layoutId="activeTabDemo"
              className="absolute inset-0 bg-blue-600 rounded-xl -z-10 shadow-lg shadow-blue-600/15"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <Cpu className="h-4 w-4 relative z-10" /> <span className="relative z-10">AI Shipyard MVP</span>
        </button>
      </div>

      {/* Main Glassmorphic Dashboard Showcase Frame */}
      <div className="relative flex min-h-[430px] flex-col justify-between overflow-hidden rounded-[1.6rem] border border-white/10 bg-zinc-950 p-5 shadow-2xl backdrop-blur-2xl sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:26px_26px]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-blue-500/15 to-transparent" />

        {/* Dashboard Top Header Bar Mock */}
        <div className="relative flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <span className="h-3 w-3 rounded-full bg-red-500/40 border border-red-500/20" />
              <span className="h-3 w-3 rounded-full bg-yellow-500/40 border border-yellow-500/20" />
              <span className="h-3 w-3 rounded-full bg-green-500/40 border border-green-500/20" />
            </div>
            <span className="ml-3 text-[10px] tracking-widest text-zinc-500 font-bold uppercase">
              STRT-SYNC // CORE-DASHBOARD_LIVE
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[9px] font-bold text-zinc-400 uppercase">Live Endorsement Stream</span>
          </div>
        </div>

        {/* Dynamic Display Area */}
        <div className="relative flex-1 py-6">
          <AnimatePresence mode="wait">
            {activeTab === "score" && (
              <motion.div
                key="score"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid gap-6 md:grid-cols-2 items-center"
              >
                {/* Left side: Score Graphic */}
                <div className="flex flex-col items-center justify-center p-6 bg-zinc-900/30 border border-white/5 rounded-3xl backdrop-blur-md">
                  <div className="relative h-44 w-44 flex items-center justify-center">
                    <svg className="absolute inset-0 h-full w-full transform -rotate-90">
                      <circle
                        cx="88"
                        cy="88"
                        r="76"
                        className="stroke-zinc-800"
                        strokeWidth="10"
                        fill="transparent"
                      />
                      <motion.circle
                        cx="88"
                        cy="88"
                        r="76"
                        className="stroke-blue-500"
                        strokeWidth="10"
                        fill="transparent"
                        strokeDasharray={477}
                        strokeDashoffset={477 - (477 * score) / 1000}
                        transition={{ duration: 1, ease: "easeOut" }}
                      />
                    </svg>
                    <div className="text-center space-y-0.5">
                      <span className="text-[10px] font-extrabold text-blue-400 uppercase tracking-widest">
                        Founder Score
                      </span>
                      <h4 className="text-4xl font-black text-white">{score}</h4>
                      <p className="text-[10px] text-zinc-400 font-bold uppercase">Rank #42 India</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-4 text-center">
                    <div>
                      <p className="text-[9px] text-zinc-500 font-bold uppercase">Weekly Streak</p>
                      <p className="text-lg font-black text-white flex items-center gap-1">
                        🔥 {streak} Weeks
                      </p>
                    </div>
                    <div className="h-6 w-px bg-white/5" />
                    <div>
                      <p className="text-[9px] text-zinc-500 font-bold uppercase">Consistency Tier</p>
                      <p className="text-lg font-black text-blue-400 flex items-center gap-1">
                        <Zap className="h-4 w-4" /> High Velocity
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right side: Console Controls */}
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 rounded-md bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-[9px] font-bold text-blue-400">
                      Proof-Of-Work Engine
                    </span>
                    <h3 className="text-lg font-black text-white">Interactive Reputation System</h3>
                    <p className="text-xs font-semibold text-zinc-400 leading-relaxed">
                      Your score updates automatically based on repository pushes, circle engagements, and transparent peer endorsements. Show trust instantly to top partners.
                    </p>
                  </div>

                  {/* Logs list */}
                  <div className="space-y-2.5">
                    {logs.map((log) => (
                      <div key={log.id} className="flex items-center justify-between p-3 rounded-xl border border-white/5 bg-zinc-900/40">
                        <span className="text-xs text-zinc-300 font-semibold truncate pr-2">{log.text}</span>
                        <span className="text-xs font-extrabold text-emerald-400 shrink-0">{log.points}</span>
                      </div>
                    ))}
                  </div>

                  <Button
                    onClick={handleIncrementStreak}
                    className="btn-shine-effect w-full rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 flex items-center justify-center gap-2 shadow-lg shadow-blue-600/15"
                  >
                    <Plus className="h-4 w-4" /> Simulate Execution Endorsement (+25 XP)
                  </Button>
                </div>
              </motion.div>
            )}

            {activeTab === "intros" && (
              <motion.div
                key="intros"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Node Connection Interface Mockup */}
                <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 p-6 rounded-3xl border border-white/5 bg-zinc-900/25">
                  {/* Founder Card Left */}
                  <div className="w-full md:w-1/3 flex flex-col items-center justify-center text-center p-4 bg-zinc-950 border border-white/10 rounded-2xl">
                    <div className="h-10 w-10 rounded-full bg-blue-600/10 border border-blue-500/30 flex items-center justify-center font-extrabold text-blue-400">
                      FS
                    </div>
                    <h4 className="mt-2 text-xs font-bold text-white">Founder Circle Node</h4>
                    <span className="mt-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-[8px] font-bold text-blue-400 uppercase tracking-widest">
                      Niche Category
                    </span>
                  </div>

                  {/* Pulsing Connector Path Middle */}
                  <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="relative w-full flex items-center justify-center py-4">
                      {/* Pulse Connector Line */}
                      <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500" />
                      {matchStep === "matching" && (
                        <motion.div 
                          className="absolute h-3 w-3 rounded-full bg-indigo-400 shadow-md shadow-indigo-400/50"
                          animate={{ x: [-80, 80] }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                        />
                      )}
                      
                      <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 border border-white/15 text-indigo-400">
                        <Cpu className={`h-5 w-5 ${matchStep === "matching" ? "animate-spin" : ""}`} />
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">
                      {matchStep === "idle" && "System Standby"}
                      {matchStep === "matching" && "Scanning graph connections..."}
                      {matchStep === "connected" && "Intro handshake secure"}
                    </span>
                  </div>

                  {/* Hiring Startup Right */}
                  <div className="w-full md:w-1/3 flex flex-col items-center justify-center text-center p-4 bg-zinc-950 border border-white/10 rounded-2xl">
                    <div className="h-10 w-10 rounded-full bg-violet-600/10 border border-violet-500/30 flex items-center justify-center font-extrabold text-violet-400">
                      SU
                    </div>
                    <h4 className="mt-2 text-xs font-bold text-white">DeepTech Ventures</h4>
                    <span className="mt-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[8px] font-bold text-emerald-400 uppercase tracking-widest">
                      AI Lead Match
                    </span>
                  </div>
                </div>

                {/* Info and Actions */}
                <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr] items-center">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1 rounded-md bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-[9px] font-bold text-indigo-400">
                      Zero Friction Introductions
                    </div>
                    <h3 className="text-lg font-black text-white">Trust-Graph Matchmaking</h3>
                    <p className="text-xs font-semibold text-zinc-400 leading-relaxed">
                      Matches founders and investors based on double opt-in validation and proof of traction. No cold emails. High-velocity warm channels.
                    </p>

                    {matchStep === "idle" ? (
                      <Button
                        onClick={startIntroMatching}
                        className="btn-shine-effect rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 flex items-center gap-2 transition-all hover:scale-[1.02]"
                      >
                        Request Warm Match Intros <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        onClick={() => {
                          setMatchStep("idle");
                          setIntroLogs([]);
                        }}
                        variant="ghost"
                        className="rounded-xl border border-white/5 text-zinc-400 hover:text-white"
                      >
                        Reset Simulator
                      </Button>
                    )}
                  </div>

                  {/* Terminal matching logs */}
                  <div className="h-44 overflow-y-auto rounded-2xl border border-white/5 bg-zinc-950 p-4 font-mono text-[9px] text-zinc-400 space-y-2">
                    {introLogs.length === 0 && (
                      <div className="text-zinc-600 italic">Click above to launch match verification loop...</div>
                    )}
                    {introLogs.map((log, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <span className="text-indigo-400 shrink-0">❯</span>
                        <span>{log}</span>
                      </div>
                    ))}
                    {matchStep === "connected" && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-emerald-400 font-extrabold flex items-center gap-1 pt-1 border-t border-white/5 mt-2"
                      >
                        <CheckCircle className="h-3 w-3" /> INTRO SHAKE COMPLETE // MATCH SUCCESS!
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "shipyard" && (
              <motion.div
                key="shipyard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid gap-6 md:grid-cols-[1fr_1.1fr] items-center"
              >
                {/* Compiler Terminal Left */}
                <div className="flex flex-col h-64 rounded-2xl border border-white/10 bg-zinc-950/80 p-4 font-mono text-[10px] text-zinc-300">
                  <div className="flex items-center justify-between pb-2 border-b border-white/5 mb-3">
                    <span className="text-zinc-500 font-bold flex items-center gap-1">
                      <Terminal className="h-3 w-3" /> shipyard-console.sh
                    </span>
                    <span className="text-[9px] rounded-full bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-blue-400">
                      Agent Mode
                    </span>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-2 scrollbar-thin">
                    {terminalLogs.length === 0 && (
                      <div className="text-zinc-600 italic">Standby. Trigger AI build process...</div>
                    )}
                    {terminalLogs.map((log, i) => (
                      <div key={i} className="flex items-start gap-1">
                        <span className={`${typeof log === 'string' && log.startsWith("[SYS]") ? "text-blue-400" : "text-amber-400"}`}>❯</span>
                        <span className="leading-normal">{log}</span>
                      </div>
                    ))}
                    {isBuilding && (
                      <div className="flex items-center gap-1">
                        <span className="text-blue-400">❯</span>
                        <span className="h-3 w-1.5 bg-blue-400 animate-pulse" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Console controller right */}
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[9px] font-bold text-amber-400">
                      Next-Gen AI Copilot
                    </span>
                    <h3 className="text-lg font-black text-white">AI Shipyard</h3>
                    <p className="text-xs font-semibold text-zinc-400 leading-relaxed">
                      Harness an autonomous deployment engine that writes, tests, secures, and deploys your core start-up landing frames directly to the ecosystem.
                    </p>
                  </div>

                  <AnimatePresence mode="wait">
                    {pitchText && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 text-[10px] text-zinc-300 font-semibold leading-normal"
                      >
                        {pitchText}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <Button
                    onClick={startAiBuild}
                    disabled={isBuilding}
                    className="btn-shine-effect w-full rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 flex items-center justify-center gap-2 shadow-lg shadow-blue-600/15"
                  >
                    {isBuilding ? "Deploying MVPs on Edge..." : "Simulate Autonomous AI Deploy"}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Meta Stats Bar */}
        <div className="relative pt-4 border-t border-white/5 flex items-center justify-between text-[9px] text-zinc-500 font-bold uppercase tracking-wider">
          <span>Match engine latency: 12ms</span>
          <span className="flex items-center gap-1.5 text-blue-400">
            <Users className="h-3 w-3" /> 2,240 builders currently verifying
          </span>
        </div>
      </div>
    </div>
  );
}
