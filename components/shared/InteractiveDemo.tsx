"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck, 
  Briefcase, 
  Network, 
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  LineChart,
  Code2,
  MessageSquare,
  Users,
  Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const features = [
  {
    id: "profiles",
    title: "Verified Builder Profiles",
    description: "Your proof-of-work is your resume. Sync your repositories, showcase traction, and build a trusted founder score that opens doors.",
    icon: ShieldCheck,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-100 dark:bg-blue-500/10",
    border: "border-blue-200 dark:border-blue-500/20",
  },
  {
    id: "jobs",
    title: "Transparent Job Marketplace",
    description: "No more guessing games. Every startup role requires upfront salary bands, exact equity ranges, and direct founder access.",
    icon: Briefcase,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-100 dark:bg-emerald-500/10",
    border: "border-emerald-200 dark:border-emerald-500/20",
  },
  {
    id: "network",
    title: "Warm Intro Network",
    description: "Skip the cold outreach. Our engine maps mutual connections to generate high-converting warm intros to investors and early hires.",
    icon: Network,
    color: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-100 dark:bg-violet-500/10",
    border: "border-violet-200 dark:border-violet-500/20",
  }
];

export function InteractiveDemo() {
  const [activeFeature, setActiveFeature] = useState(features[0].id);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-rotate features
  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      setActiveFeature((current) => {
        const currentIndex = features.findIndex((f) => f.id === current);
        const nextIndex = (currentIndex + 1) % features.length;
        return features[nextIndex].id;
      });
    }, 8000);
    return () => clearInterval(interval);
  }, [mounted]);

  if (!mounted) return null;

  return (
    <div className="mx-auto w-full max-w-6xl rounded-[2.5rem] border border-border/80 bg-card/60 p-6 sm:p-8 shadow-2xl shadow-blue-900/5 backdrop-blur-2xl">
      <div className="grid gap-12 lg:grid-cols-[400px_1fr] items-center">
        
        {/* Left: SEO-Optimized Content & Navigation */}
        <div className="flex flex-col gap-6">
          <div className="space-y-2 mb-4 text-left">
            <h2 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              The Engine for Startup Growth
            </h2>
            <p className="text-sm font-semibold text-muted-foreground leading-relaxed">
              We've replaced fragmented spreadsheets and cold emails with a unified, transparent ecosystem designed specifically for founders and early-stage operators.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {features.map((feature) => {
              const isActive = activeFeature === feature.id;
              return (
                <button
                  key={feature.id}
                  onClick={() => setActiveFeature(feature.id)}
                  className={cn(
                    "group relative flex items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                    isActive 
                      ? "border-blue-500/30 bg-blue-50/50 shadow-sm dark:bg-blue-500/5" 
                      : "border-transparent hover:bg-muted/50"
                  )}
                  aria-pressed={isActive}
                >
                  {/* Active Indicator Line */}
                  {isActive && (
                    <motion.div
                      layoutId="activeFeatureIndicator"
                      className="absolute left-0 top-1/4 bottom-1/4 w-1 rounded-r-full bg-blue-600 dark:bg-blue-500"
                      initial={false}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  
                  <div className={cn(
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-colors duration-300",
                    isActive ? cn(feature.bg, feature.border, feature.color) : "border-border/50 bg-muted text-muted-foreground group-hover:text-foreground"
                  )}>
                    <feature.icon className="h-5 w-5" />
                  </div>
                  
                  <div>
                    <h3 className={cn(
                      "text-base font-bold transition-colors duration-300",
                      isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                    )}>
                      {feature.title}
                    </h3>
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="mt-2 text-xs font-semibold leading-relaxed text-muted-foreground overflow-hidden"
                        >
                          {feature.description}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </button>
              );
            })}
          </div>
          
          <div className="pt-4">
            <Button variant="gradient" size="lg" className="w-full sm:w-auto rounded-xl">
              Explore the Ecosystem <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Right: Interactive Visual Showcase */}
        <div className="relative h-[450px] w-full rounded-2xl border border-border/50 bg-background/50 p-4 sm:p-8 overflow-hidden flex items-center justify-center shadow-inner">
          {/* Subtle Grid Background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
          
          <AnimatePresence mode="wait">
            
            {/* Visual: Profiles */}
            {activeFeature === "profiles" && (
              <motion.div
                key="profiles"
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="relative z-10 w-full max-w-md rounded-2xl border border-border/80 bg-card p-6 shadow-xl"
              >
                <div className="absolute -top-3 -right-3 rounded-full border border-blue-200 bg-blue-100 p-2 text-blue-600 shadow-sm dark:border-blue-500/30 dark:bg-blue-900/40 dark:text-blue-400">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-4 border-b border-border/50 pb-5">
                  <div className="h-16 w-16 rounded-full bg-muted border-2 border-background shadow-sm overflow-hidden flex items-center justify-center">
                    <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Alex&backgroundColor=transparent" alt="Avatar" className="h-full w-full object-cover" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-foreground">Alex Developer</h4>
                    <p className="text-xs font-semibold text-muted-foreground">Ex-Stripe • Prev. exited $12M SaaS</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> Identity Verified
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 pt-5">
                  <div className="rounded-xl border border-border/50 bg-muted/30 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Founder Score</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xl font-black text-foreground">
                      850 <TrendingUp className="h-4 w-4 text-emerald-500" />
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/50 bg-muted/30 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Commit Streak</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xl font-black text-foreground">
                      24 Wks <Code2 className="h-4 w-4 text-blue-500" />
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-3 dark:border-blue-500/20 dark:bg-blue-500/5">
                  <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                    <span className="font-bold">Top 5%</span> of engineers in the fintech space. High momentum signals detected.
                  </p>
                </div>
              </motion.div>
            )}

            {/* Visual: Jobs */}
            {activeFeature === "jobs" && (
              <motion.div
                key="jobs"
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="relative z-10 w-full max-w-md rounded-2xl border border-border/80 bg-card p-0 shadow-xl overflow-hidden"
              >
                <div className="bg-emerald-50 dark:bg-emerald-500/5 p-5 border-b border-border/50 flex justify-between items-start">
                   <div>
                     <span className="mb-2 inline-block rounded-md bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700 uppercase tracking-widest dark:bg-emerald-500/20 dark:text-emerald-400">
                       Actively Hiring
                     </span>
                     <h4 className="text-lg font-black text-foreground">Founding Full-Stack Eng</h4>
                     <p className="text-xs font-semibold text-muted-foreground">Acme Corp • Remote (US)</p>
                   </div>
                   <div className="h-10 w-10 rounded-xl bg-white dark:bg-zinc-900 border border-border shadow-sm flex items-center justify-center">
                     <div className="h-6 w-6 rounded-full bg-emerald-500" />
                   </div>
                </div>
                
                <div className="p-5 space-y-4">
                  <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3 border border-border/50">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Transparent Salary</p>
                      <p className="text-sm font-black text-foreground mt-0.5">$140k - $160k</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Equity Range</p>
                      <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-0.5">1.5% - 2.0%</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                     <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Required Skills</p>
                     <div className="flex gap-2 flex-wrap">
                       {["React", "Node.js", "PostgreSQL", "AWS"].map(skill => (
                         <span key={skill} className="rounded-md border border-border bg-background px-2 py-1 text-xs font-semibold text-foreground shadow-sm">
                           {skill}
                         </span>
                       ))}
                     </div>
                  </div>
                  
                  <Button className="w-full font-bold shadow-sm" variant="outline">
                     Apply with Builder Profile
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Visual: Network */}
            {activeFeature === "network" && (
              <motion.div
                key="network"
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="relative z-10 w-full max-w-md rounded-2xl border border-border/80 bg-card p-6 shadow-xl"
              >
                 <div className="flex items-center justify-between mb-8 relative">
                    {/* Connection Line */}
                    <div className="absolute left-10 right-10 top-1/2 h-0.5 -translate-y-1/2 bg-border">
                       <motion.div 
                         className="h-full bg-violet-500"
                         initial={{ width: "0%" }}
                         animate={{ width: "100%" }}
                         transition={{ duration: 1.5, repeat: Infinity, repeatType: "loop", ease: "easeInOut" }}
                       />
                    </div>
                    
                    {/* Node 1 */}
                    <div className="relative z-10 flex flex-col items-center gap-2 bg-card">
                       <div className="h-14 w-14 rounded-full border-2 border-violet-200 bg-violet-50 flex items-center justify-center dark:border-violet-500/30 dark:bg-violet-900/20">
                          <Users className="h-6 w-6 text-violet-600 dark:text-violet-400" />
                       </div>
                       <span className="text-[10px] font-bold text-foreground">You</span>
                    </div>
                    
                    {/* Middle Node (Mutual) */}
                    <div className="relative z-10 flex flex-col items-center gap-2 bg-card px-2">
                       <div className="h-10 w-10 rounded-full border border-border bg-muted flex items-center justify-center">
                          <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                       </div>
                       <span className="text-[9px] font-bold text-muted-foreground uppercase">Mutual</span>
                    </div>
                    
                    {/* Node 2 */}
                    <div className="relative z-10 flex flex-col items-center gap-2 bg-card">
                       <div className="h-14 w-14 rounded-full border-2 border-amber-200 bg-amber-50 flex items-center justify-center dark:border-amber-500/30 dark:bg-amber-900/20">
                          <Star className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                       </div>
                       <span className="text-[10px] font-bold text-foreground">Top VC</span>
                    </div>
                 </div>
                 
                 <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-4 dark:border-violet-500/20 dark:bg-violet-500/5">
                    <div className="flex items-start gap-3">
                       <MessageSquare className="h-5 w-5 text-violet-500 mt-0.5 shrink-0" />
                       <div>
                          <p className="text-xs font-bold text-foreground">AI Intro Draft Generated</p>
                          <p className="text-xs font-semibold text-muted-foreground mt-1 leading-relaxed">
                            "Hey Sarah, I saw you're connected to Alex. He has a 950 Founder Score and is building in the AI space. Worth an intro?"
                          </p>
                       </div>
                    </div>
                    <Button size="sm" className="w-full mt-4 bg-violet-600 hover:bg-violet-700 text-white font-bold">
                       Send Warm Request
                    </Button>
                 </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
        
      </div>
    </div>
  );
}
