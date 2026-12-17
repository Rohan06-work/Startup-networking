"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface WorkflowItem {
  step: string;
  title: string;
  description: string;
}

interface WorkflowTimelineProps {
  items: WorkflowItem[];
}

export function WorkflowTimeline({ items }: WorkflowTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div ref={containerRef} className="relative grid gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-center" style={{ position: "relative" }}>
      <div>
        <span className="mb-3.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-display shadow-sm">
          Operating Loop
        </span>
        <h2 className="font-display text-slate-900 dark:text-white text-4xl font-black tracking-tight sm:text-5xl leading-tight text-balance">
          Turn invisible progress into active momentum.
        </h2>
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground font-semibold">
          Ecosystem networks thrive on velocity, not static profiles. We connect your team, traction, milestones, and hiring demands directly in the social loops.
        </p>
        <div className="mt-8 flex items-center gap-4 rounded-3xl border border-white/10 bg-white/60 dark:bg-card/45 p-5 shadow-inner backdrop-blur-xl">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 shadow-sm border border-amber-500/20">
            <TrendingUp className="h-5 w-5 animate-pulse" />
          </div>
          <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400 leading-relaxed text-left">
            Engineered around repeat visibility loops: publish, index momentum, interact, and invite matches.
          </p>
        </div>
      </div>

      <div className="relative pl-6 lg:pl-10 text-left">
        {/* Shading vertical track */}
        <div className="absolute left-6 lg:left-10 top-6 bottom-6 w-[2px] bg-slate-200 dark:bg-zinc-800/80 pointer-events-none" />
        
        {/* Dynamic active scroll timeline track */}
        <motion.div 
          style={{ height: lineHeight }}
          className="absolute left-6 lg:left-10 top-6 w-[2px] bg-gradient-to-b from-blue-500 via-emerald-500 to-indigo-500 pointer-events-none z-10 origin-top shadow-[0_0_10px_rgba(59,130,246,0.5)]" 
        />

        <div className="space-y-8 relative">
          {items.map((item, idx) => (
            <div key={item.step} className="group relative flex gap-6 sm:gap-8 items-start pl-8">
              {/* Step bubble */}
              <div className="absolute -left-3.5 top-0 flex h-7 w-7 items-center justify-center rounded-full bg-muted/60 dark:bg-slate-900 dark:bg-zinc-950 border-2 border-indigo-500 text-indigo-500 font-display text-[10px] font-black group-hover:scale-110 group-hover:border-indigo-400 group-hover:text-indigo-400 transition-all duration-300 z-20 shadow-md">
                {item.step}
                {/* Micro outer pulsing ring */}
                <div className="absolute inset-0 rounded-full border border-indigo-500/30 scale-125 opacity-0 group-hover:opacity-100 group-hover:scale-150 transition-all duration-500" />
              </div>

              {/* Step Card with Mouse Perspective Tilt */}
              <motion.div 
                whileHover={{ y: -3, scale: 1.005 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="rounded-[1.8rem] border border-white/10 bg-white/60 dark:bg-card/45 group-hover:border-indigo-500/25 p-6 flex-1 text-left relative overflow-hidden transition-all duration-300 shadow-sm group-hover:shadow-[0_20px_40px_-25px_rgba(99,102,241,0.2)]"
              >
                {/* Ambient glow inside card */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-br from-indigo-500/[0.03] to-transparent transition-opacity duration-300 pointer-events-none" />
                
                <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs text-muted-foreground font-semibold leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
