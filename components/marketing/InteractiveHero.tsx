"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { motion, useMotionTemplate, useMotionValue, useTransform, AnimatePresence, useSpring, useInView } from "framer-motion";
import { ArrowRight, Orbit, Sparkles, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { Button } from "@/components/ui/button";
import { ParticleField } from "@/components/marketing/ParticleField";
import { createClient } from "@/lib/supabase/client";

interface InteractiveHeroProps {
  jobsCount: number;
  statsChild: React.ReactNode;
}

const ROTATING_PHRASES = [
  "Accelerate your scaling journey",
  "Connect with high-signal founders",
  "Access proven growth playbooks",
  "AI-powered ecosystem intelligence",
];

export function InteractiveHero({ jobsCount, statsChild }: InteractiveHeroProps) {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }: any) => {
      setUser(data?.user || null);
    });
  }, []);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const rotateXSpring = useSpring(rotateX, { stiffness: 120, damping: 20 });
  const rotateYSpring = useSpring(rotateY, { stiffness: 120, damping: 20 });

  function handleContainerMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    const relativeX = (event.clientX - rect.left) / width - 0.5;
    const relativeY = (event.clientY - rect.top) / height - 0.5;
    
    rotateX.set(-relativeY * 18);
    rotateY.set(relativeX * 18);
  }

  function handleContainerMouseLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  // Motion values for absolute dragging offsets
  const node1X = useMotionValue(0);
  const node1Y = useMotionValue(0);
  
  const node2X = useMotionValue(0);
  const node2Y = useMotionValue(0);
  
  const node3X = useMotionValue(0);
  const node3Y = useMotionValue(0);
  
  const node4X = useMotionValue(0);
  const node4Y = useMotionValue(0);

  // Absolute positioning reference in the 350x350 SVG viewBox space
  const absX1 = useTransform(node1X, (val) => 175 + val);
  const absY1 = useTransform(node1Y, (val) => 175 + val);
  
  const absX2 = useTransform(node2X, (val) => 280 + val);
  const absY2 = useTransform(node2Y, (val) => 80 + val);
  
  const absX3 = useTransform(node3X, (val) => 260 + val);
  const absY3 = useTransform(node3Y, (val) => 240 + val);
  
  const absX4 = useTransform(node4X, (val) => 70 + val);
  const absY4 = useTransform(node4Y, (val) => 240 + val);

  const [hoveredNode, setHoveredNode] = useState<number | null>(null);
  const [syncState, setSyncState] = useState<number>(0);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const headlineInView = useInView(headlineRef, { once: true, margin: "-40px" });

  // Cycle the glowing active sync lines
  useEffect(() => {
    const interval = setInterval(() => {
      setSyncState(prev => (prev + 1) % 3);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  // Cycle rotating phrases
  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex(prev => (prev + 1) % ROTATING_PHRASES.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  return (
    <section 
      onMouseMove={handleMouseMove}
      className="relative pb-16 pt-24 lg:pb-24 lg:pt-32 w-full overflow-hidden group/hero text-left bg-slate-50/20 dark:bg-zinc-950/10"
    >
      {/* Interactive particle network background */}
      <ParticleField className="absolute inset-0 z-0" />

      {/* Interactive mouse spotlight grid overlay */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(800px_circle_at_var(--mouse-x)_var(--mouse-y),rgba(59,130,246,0.08),transparent_80%)]"
        style={{
          // @ts-expect-error Custom CSS variables on style object are not typed in default React.CSSProperties
          "--mouse-x": useMotionTemplate`${mouseX}px`,
          "--mouse-y": useMotionTemplate`${mouseY}px`,
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="relative min-h-[680px] lg:min-h-[650px]">
          
          {/* Hero Content */}
          <div className="relative z-20 max-w-3xl space-y-8 pt-4 lg:pt-12">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-blue-500/30 bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 px-4 py-1.5 text-xs font-black text-blue-600 shadow-[0_0_20px_-5px_rgba(59,130,246,0.3)] backdrop-blur-md dark:border-blue-400/30 dark:text-blue-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
              </span>
              <span>✨ StartupSync 2.0 Engine Live • Next-Gen Founder Network</span>
            </div>

            <h1 ref={headlineRef} className="font-display text-slate-900 dark:text-white max-w-2xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {["Accelerate", "your", "startup's"].map((word, i) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 24, filter: "blur(8px)", scale: 0.98 }}
                  animate={headlineInView ? { opacity: 1, y: 0, filter: "blur(0px)", scale: 1 } : {}}
                  transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.1 * i }}
                  className="inline-block mr-[0.28em]"
                >
                  {word}
                </motion.span>
              ))}
              <br className="hidden sm:inline" />
              <motion.span
                initial={{ opacity: 0, y: 24, filter: "blur(8px)", scale: 0.98 }}
                animate={headlineInView ? { opacity: 1, y: 0, filter: "blur(0px)", scale: 1 } : {}}
                transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.35 }}
                className="inline-block mr-[0.28em]"
              >
                growth with
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 24, filter: "blur(8px)", scale: 0.98 }}
                animate={headlineInView ? { opacity: 1, y: 0, filter: "blur(0px)", scale: 1 } : {}}
                transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.45 }}
                className="inline-block bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 dark:from-blue-400 dark:via-indigo-300 dark:to-purple-400 bg-clip-text text-transparent drop-shadow-sm"
              >
                real value.
              </motion.span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-500 dark:text-zinc-400 sm:text-lg font-semibold">
              Get access to actionable playbooks, insights, and a network of top-tier founders. Join {jobsCount ?? 0}+ builders who are already accelerating their execution.
            </p>

            {/* Rotating subtitle phrases */}
            <div className="h-6 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={phraseIndex}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.35, ease: "easeInOut" }}
                  className="text-sm font-bold text-blue-500/70 dark:text-blue-400/70 tracking-wide"
                >
                  {ROTATING_PHRASES[phraseIndex]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Premium CTA Buttons with Animated Shimmers */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              {user ? (
                <>
                  <Link href="/dashboard" className="w-full sm:w-auto">
                    <Button variant="gradient" size="lg" className="w-full relative group">
                      <span className="absolute inset-0 w-1/3 h-full bg-white/20 transform -skew-x-12 -translate-x-full group-hover:animate-shimmer-sweep pointer-events-none" />
                      Go to Dashboard
                      <ArrowRight className="h-4 w-4 ml-2 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                  <Link href="/resources" className="w-full sm:w-auto">
                    <Button variant="outline" size="lg" className="w-full border-slate-200 dark:border-zinc-800 bg-white/40 dark:bg-zinc-950/20 text-slate-700 dark:text-zinc-300 hover:bg-slate-100/50 dark:hover:bg-zinc-900/50">
                      Explore Value Hub
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/resources" className="w-full sm:w-auto">
                    <Button variant="gradient" size="lg" className="w-full relative group">
                      <span className="absolute inset-0 w-1/3 h-full bg-white/20 transform -skew-x-12 -translate-x-full group-hover:animate-shimmer-sweep pointer-events-none" />
                      Explore Value Hub
                      <ArrowRight className="h-4 w-4 ml-2 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                  <Link href="/startups" className="w-full sm:w-auto">
                    <Button variant="outline" size="lg" className="w-full border-slate-200 dark:border-zinc-800 bg-white/40 dark:bg-zinc-950/20 text-slate-700 dark:text-zinc-300 hover:bg-slate-100/50 dark:hover:bg-zinc-900/50">
                      Explore Startups
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Social Proof Avatars */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }} className='flex items-center gap-3 mt-8'>
              <div className='flex items-center -space-x-3'>
                {[
                  { letter: "S", gradient: "from-blue-500 to-indigo-600" },
                  { letter: "M", gradient: "from-emerald-500 to-teal-600" },
                  { letter: "A", gradient: "from-violet-500 to-purple-600" },
                  { letter: "J", gradient: "from-rose-500 to-pink-600" },
                  { letter: "E", gradient: "from-amber-500 to-orange-600" },
                ].map((avatar, i) => (
                  <motion.div
                    key={avatar.letter}
                    initial={{ opacity: 0, scale: 0, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 20,
                      delay: 1.3 + i * 0.1,
                    }}
                    className={`h-10 w-10 rounded-full border-2 border-white dark:border-zinc-900 flex items-center justify-center text-xs font-bold text-white shadow-sm bg-gradient-to-br ${avatar.gradient}`}
                  >
                    {avatar.letter}
                  </motion.div>
                ))}
              </div>
              <span className='text-sm font-bold text-muted-foreground'>Join 2,400+ builders already here</span>
            </motion.div>

            {/* Server-fetched Stats Child */}
            {statsChild}
          </div>

          {/* Floating Connection Simulation Graphic with organic drag & spring physics */}
          <div 
            ref={containerRef}
            onMouseMove={(e) => { handleMouseMove(e); handleContainerMouseMove(e); }}
            onMouseLeave={handleContainerMouseLeave}
            className="relative mt-10 flex aspect-square w-full max-w-[420px] items-center justify-center overflow-hidden rounded-lg border border-slate-200/50 bg-slate-50/30 p-6 shadow-inner backdrop-blur-md [perspective:1200px] dark:border-zinc-800/60 dark:bg-zinc-950/20 lg:absolute lg:right-0 lg:top-2 lg:mt-0 lg:max-w-[560px] lg:opacity-95"
          >
            
            {/* Background grids */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.05)_0%,transparent_70%)]" />

            {/* Ambient pulsing ring behind the graph */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="h-[280px] w-[280px] rounded-full border border-indigo-500/10 animate-sonar-pulse" style={{ animationDuration: '6s' }} />
              <div className="absolute h-[280px] w-[280px] rounded-full border border-blue-500/8 animate-sonar-pulse" style={{ animationDuration: '6s', animationDelay: '2s' }} />
              <div className="absolute h-[280px] w-[280px] rounded-full border border-violet-500/6 animate-sonar-pulse" style={{ animationDuration: '6s', animationDelay: '4s' }} />
            </div>
            
            {/* 3D Perspective Tilt Container wrapper */}
            <motion.div 
              className="w-[350px] h-[350px] relative [transform-style:preserve-3d] shrink-0"
              style={{ 
                rotateX: rotateXSpring, 
                rotateY: rotateYSpring,
                transformStyle: "preserve-3d" 
              }}
            >
              {/* SVG Link Layer using Motion Line coordinates */}
              <svg className="absolute inset-0 h-full w-full pointer-events-none" viewBox="0 0 350 350">
                <defs>
                  <linearGradient id="glow-line-blue" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                  <linearGradient id="glow-line-violet" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#d946ef" />
                  </linearGradient>
                  <linearGradient id="glow-line-emerald" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#14b8a6" />
                  </linearGradient>
                  <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feComponentTransfer in="blur" result="glow">
                      <feFuncA type="linear" slope="0.8" />
                    </feComponentTransfer>
                    <feMerge>
                      <feMergeNode in="glow" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Edge 1-2 (You to CTO) — dashed animated stroke */}
                <motion.line 
                  x1={absX1} y1={absY1} 
                  x2={absX2} y2={absY2} 
                  stroke={syncState === 0 ? "url(#glow-line-blue)" : "currentColor"} 
                  strokeWidth={syncState === 0 ? "4" : "1.2"} 
                  strokeDasharray={syncState === 0 ? "8 4" : "none"}
                  filter={syncState === 0 ? "url(#neon-glow)" : undefined}
                  className="text-slate-200/50 dark:text-zinc-800/60 transition-all duration-300"
                  style={syncState === 0 ? { animation: "dash-flow 1.2s linear infinite" } : undefined}
                />

                {/* Edge 1-3 (You to GTM) — dashed animated stroke */}
                <motion.line 
                  x1={absX1} y1={absY1} 
                  x2={absX3} y2={absY3} 
                  stroke={syncState === 1 ? "url(#glow-line-violet)" : "currentColor"} 
                  strokeWidth={syncState === 1 ? "4" : "1.2"} 
                  strokeDasharray={syncState === 1 ? "8 4" : "none"}
                  filter={syncState === 1 ? "url(#neon-glow)" : undefined}
                  className="text-slate-200/50 dark:text-zinc-800/60 transition-all duration-300"
                  style={syncState === 1 ? { animation: "dash-flow 1.2s linear infinite" } : undefined}
                />

                {/* Edge 1-4 (You to UX/UI) — dashed animated stroke */}
                <motion.line 
                  x1={absX1} y1={absY1} 
                  x2={absX4} y2={absY4} 
                  stroke={syncState === 2 ? "url(#glow-line-emerald)" : "currentColor"} 
                  strokeWidth={syncState === 2 ? "4" : "1.2"} 
                  strokeDasharray={syncState === 2 ? "8 4" : "none"}
                  filter={syncState === 2 ? "url(#neon-glow)" : undefined}
                  className="text-slate-200/50 dark:text-zinc-800/60 transition-all duration-300"
                  style={syncState === 2 ? { animation: "dash-flow 1.2s linear infinite" } : undefined}
                />
              </svg>

              {/* Node 1: Founder (Center) */}
              <motion.div
                drag
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                dragElastic={0.8}
                style={{ x: node1X, y: node1Y, left: 175, top: 175, position: "absolute", transform: "translate(-50%, -50%)" }}
                className="z-25 [transform-style:preserve-3d] select-none cursor-grab active:cursor-grabbing"
              >
                {/* Breathing glow halo around center node */}
                <div className="absolute inset-0 -m-3 rounded-full animate-ring-halo bg-blue-500/10 blur-xl pointer-events-none" />
                <div className="absolute inset-0 -m-5 rounded-full animate-ring-halo bg-indigo-500/5 blur-2xl pointer-events-none" style={{ animationDelay: "0.8s" }} />

                {/* Floating Parallax Container */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="[transform:translateZ(65px)]"
                >
                  <div className="p-3 w-[150px] rounded-lg border border-blue-500/40 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl shadow-[0_10px_25px_-8px_rgba(59,130,246,0.25)] flex flex-col gap-2">
                    {/* Top Row: Avatar & Progress Ring */}
                    <div className="flex items-center justify-between">
                      <div className="relative">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold ring-2 ring-blue-500/20">
                          AR
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-zinc-950 rounded-full flex items-center justify-center">
                          <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                        </span>
                      </div>
                      
                      {/* Founder Score Progress Ring */}
                      <div className="relative w-8 h-8 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="2" className="text-slate-100 dark:text-zinc-800" fill="transparent" />
                          <circle 
                            cx="16" cy="16" r="12" 
                            stroke="#3b82f6" strokeWidth="2" 
                            strokeDasharray={2 * Math.PI * 12} 
                            strokeDashoffset={2 * Math.PI * 12 * (1 - 0.98)} 
                            fill="transparent" 
                          />
                        </svg>
                        <span className="absolute text-[8px] font-black text-blue-600 dark:text-blue-400">98%</span>
                      </div>
                    </div>

                    {/* Name and Title */}
                    <div className="text-left">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] font-black text-slate-900 dark:text-zinc-100 leading-none">Alex Rivera</span>
                        <CheckCircle2 className="h-2.5 w-2.5 text-blue-500 dark:text-blue-400 fill-blue-500/10" />
                      </div>
                      <span className="text-[8px] font-bold text-slate-400 dark:text-zinc-500 leading-none">Founder, VibePay</span>
                    </div>

                    {/* Connection Status */}
                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-zinc-800/50 pt-1.5 mt-0.5">
                      <span className="text-[7px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Status</span>
                      <span className="text-[7px] font-black text-blue-600 dark:text-blue-400 flex items-center gap-0.5 uppercase tracking-wider">
                        <span className="h-1 w-1 rounded-full bg-blue-500 animate-pulse" /> Active Sync
                      </span>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              {/* Node 2: CTO (Top Right) */}
              <motion.div
                drag
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                dragElastic={0.8}
                onHoverStart={() => setHoveredNode(2)}
                onHoverEnd={() => setHoveredNode(null)}
                style={{ x: node2X, y: node2Y, left: 280, top: 80, position: "absolute", transform: "translate(-50%, -50%)" }}
                className="z-20 [transform-style:preserve-3d] select-none cursor-grab active:cursor-grabbing"
              >
                {/* Floating Parallax Container */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="[transform:translateZ(45px)]"
                >
                  <div className={cn(
                    "p-3 w-[145px] rounded-lg border bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl transition-all duration-300 flex flex-col gap-1.5",
                    syncState === 0 
                      ? "border-indigo-500/40 dark:border-indigo-500/40 shadow-[0_10px_25px_-8px_rgba(99,102,241,0.25)] ring-1 ring-indigo-500/20"
                      : "border-slate-200/80 dark:border-zinc-800/80 shadow-[0_4px_15px_rgba(0,0,0,0.05)]"
                  )}>
                    <div className="flex items-center justify-between">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white text-[10px] font-black uppercase">
                        SC
                      </div>
                      <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[8px] font-black px-1.5 py-0.5 rounded-full border border-emerald-500/20">
                        94% Match
                      </div>
                    </div>
                    
                    <div className="text-left">
                      <span className="text-[10px] font-black text-slate-900 dark:text-zinc-100 leading-none">Sarah Chen</span>
                      <p className="text-[8px] font-semibold text-slate-400 dark:text-zinc-500 leading-none mt-0.5">Growth Strategist</p>
                    </div>

                    <div className="flex flex-wrap gap-1 mt-1">
                      <span className="text-[7px] font-black bg-slate-100 dark:bg-zinc-800/60 text-slate-600 dark:text-zinc-400 px-1 rounded">Growth</span>
                      <span className="text-[7px] font-black bg-slate-100 dark:bg-zinc-800/60 text-slate-600 dark:text-zinc-400 px-1 rounded">GTM</span>
                      <span className="text-[7px] font-black bg-slate-100 dark:bg-zinc-800/60 text-slate-600 dark:text-zinc-400 px-1 rounded">Scale</span>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-zinc-800/50 pt-1 mt-0.5">
                      <span className="text-[7px] font-bold text-slate-400 dark:text-zinc-500">Ex-Stripe</span>
                      <span className="text-[7px] font-black text-emerald-500 flex items-center gap-0.5">
                        <span className="h-1 w-1 rounded-full bg-emerald-500" /> Active
                      </span>
                    </div>
                  </div>
                </motion.div>

                <AnimatePresence>
                  {hoveredNode === 2 && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9, y: 5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 5 }}
                      className="absolute bottom-full mb-2 bg-slate-950 border border-white/10 text-[8px] font-black uppercase tracking-wider text-indigo-400 px-2 py-1 rounded-lg whitespace-nowrap z-30 shadow-md"
                    >
                      Skills: Strategy • PLG • Analytics
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Node 3: GTM Founder (Bottom Right) */}
              <motion.div
                drag
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                dragElastic={0.8}
                onHoverStart={() => setHoveredNode(3)}
                onHoverEnd={() => setHoveredNode(null)}
                style={{ x: node3X, y: node3Y, left: 260, top: 240, position: "absolute", transform: "translate(-50%, -50%)" }}
                className="z-20 [transform-style:preserve-3d] select-none cursor-grab active:cursor-grabbing"
              >
                {/* Floating Parallax Container */}
                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 4.0, repeat: Infinity, ease: "easeInOut" }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="[transform:translateZ(35px)]"
                >
                  <div className={cn(
                    "p-3 w-[145px] rounded-lg border bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl transition-all duration-300 flex flex-col gap-1.5",
                    syncState === 1 
                      ? "border-violet-500/40 dark:border-violet-500/40 shadow-[0_10px_25px_-8px_rgba(139,92,246,0.25)] ring-1 ring-violet-500/20"
                      : "border-slate-200/80 dark:border-zinc-800/80 shadow-[0_4px_15px_rgba(0,0,0,0.05)]"
                  )}>
                    <div className="flex items-center justify-between">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-violet-500 to-purple-600 flex items-center justify-center text-white text-[10px] font-black uppercase">
                        MV
                      </div>
                      <div className="bg-violet-500/10 text-violet-600 dark:text-violet-400 text-[8px] font-black px-1.5 py-0.5 rounded-full border border-violet-500/20">
                        96% Match
                      </div>
                    </div>
                    
                    <div className="text-left">
                      <span className="text-[10px] font-black text-slate-900 dark:text-zinc-100 leading-none">Marcus Vance</span>
                      <p className="text-[8px] font-semibold text-slate-400 dark:text-zinc-500 leading-none mt-0.5">Capital Partner</p>
                    </div>

                    <div className="flex flex-wrap gap-1 mt-1">
                      <span className="text-[7px] font-black bg-slate-100 dark:bg-zinc-800/60 text-slate-600 dark:text-zinc-400 px-1 rounded">Seed Funding</span>
                      <span className="text-[7px] font-black bg-slate-100 dark:bg-zinc-800/60 text-slate-600 dark:text-zinc-400 px-1 rounded">Advisory</span>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-zinc-800/50 pt-1 mt-0.5">
                      <span className="text-[7px] font-bold text-slate-400 dark:text-zinc-500">Ex-Vercel</span>
                      <span className="text-[7px] font-black text-violet-500 flex items-center gap-0.5">
                        <span className="h-1 w-1 rounded-full bg-violet-500" /> Active
                      </span>
                    </div>
                  </div>
                </motion.div>

                <AnimatePresence>
                  {hoveredNode === 3 && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9, y: 5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 5 }}
                      className="absolute bottom-full mb-2 bg-slate-950 border border-white/10 text-[8px] font-black uppercase tracking-wider text-indigo-400 px-2 py-1 rounded-lg whitespace-nowrap z-30 shadow-md"
                    >
                      Focus: Seed • Fintech • Advisory
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Node 4: Job Card (Bottom Left) */}
              <motion.div
                drag
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                dragElastic={0.8}
                onHoverStart={() => setHoveredNode(4)}
                onHoverEnd={() => setHoveredNode(null)}
                style={{ x: node4X, y: node4Y, left: 70, top: 240, position: "absolute", transform: "translate(-50%, -50%)" }}
                className="z-20 [transform-style:preserve-3d] select-none cursor-grab active:cursor-grabbing"
              >
                {/* Floating Parallax Container */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="[transform:translateZ(55px)]"
                >
                  <div className={cn(
                    "p-3 w-[155px] rounded-lg border bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl transition-all duration-300 flex flex-col gap-1.5",
                    syncState === 2 
                      ? "border-amber-500/40 dark:border-amber-500/40 shadow-[0_10px_25px_-8px_rgba(245,158,11,0.25)] ring-1 ring-amber-500/20"
                      : "border-slate-200/80 dark:border-zinc-800/80 shadow-[0_4px_15px_rgba(0,0,0,0.05)]"
                  )}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-md bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                          <Sparkles className="h-3 w-3 text-amber-500" />
                        </div>
                        <span className="text-[9px] font-black text-slate-900 dark:text-zinc-100 leading-none">AI Insight Hub</span>
                      </div>
                      <div className="bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[7px] font-black px-1 py-0.5 rounded">
                        Resource
                      </div>
                    </div>

                    <div className="text-left mt-0.5">
                      <p className="text-[9px] font-black text-slate-900 dark:text-zinc-100">Playbook Series</p>
                      <p className="text-[7px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider mt-0.5">Updated Today</p>
                    </div>

                    <div className="border-t border-slate-100 dark:border-zinc-800/50 pt-1.5 mt-1 flex items-center justify-between">
                      <span className="text-[7px] font-bold text-slate-400 dark:text-zinc-500">Value Hub</span>
                      <button className="bg-amber-500 hover:bg-amber-600 text-white text-[7px] font-black uppercase tracking-wider px-2 py-1 rounded-lg transition-all shadow-sm">
                        View Now
                      </button>
                    </div>
                  </div>
                </motion.div>

                <AnimatePresence>
                  {hoveredNode === 4 && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9, y: 5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 5 }}
                      className="absolute bottom-full mb-2 bg-slate-950 border border-white/10 text-[8px] font-black uppercase tracking-wider text-indigo-400 px-2 py-1 rounded-lg whitespace-nowrap z-30 shadow-md"
                    >
                      Insights: Market • Product • GTM
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>

            {/* Floating decoration indicator */}
            <div className="absolute bottom-4 right-4 bg-slate-950/70 border border-white/10 px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest text-indigo-400 flex items-center gap-1 backdrop-blur-md">
              <Orbit className="h-3 w-3 animate-spin" /> Drag nodes to stretch sync
            </div>
          </div>

        </div>
      </div>

      {/* CSS Animation Keyframes for shimmer light sweep */}
      <style jsx global>{`
        @keyframes shimmer-sweep {
          0% { transform: skewX(-12deg) translateX(-150%); }
          100% { transform: skewX(-12deg) translateX(350%); }
        }
        .animate-shimmer-sweep {
          animation: shimmer-sweep 1.8s infinite ease-out;
        }
        @keyframes dash-flow {
          0% { stroke-dashoffset: 24; }
          100% { stroke-dashoffset: 0; }
        }
      `}</style>
    </section>
  );
}
