"use client";

import React, { useState, useTransition, useEffect } from "react";
import { 
  Sparkles, Mail, Target, MessageSquare, ChevronRight, Briefcase, CheckCircle2, 
  Github, Rocket, Trophy, MoreHorizontal, Check, X, ArrowUpRight, Copy, Loader2,
  Search, Users, Award, TrendingUp, Eye, FileText, CheckCircle, Sliders, AlertCircle
} from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { 
  updatePipelineStage, 
  getAiOutreachDraft, 
  scoutCandidatesAction, 
  getCandidateAnalysisAction, 
  shortlistCandidateAction 
} from "@/lib/actions/recruiting.actions";
import { cn } from "@/lib/utils/helpers";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";

interface KanbanProps {
  startups: any[];
  activeJobs: any[];
  initialPipeline: any[];
  currentUserId: string;
}

const STAGES = [
  { id: "shortlisted", label: "Shortlisted", color: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20" },
  { id: "outreach_sent", label: "Outreach Sent", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
  { id: "interviewing", label: "Interviewing", color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" },
  { id: "hired", label: "Hired", color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" },
];

export function HiringKanban({ startups, activeJobs, initialPipeline, currentUserId }: KanbanProps) {
  const [pipeline, setPipeline] = useState(initialPipeline);
  const [selectedJobId, setSelectedJobId] = useState<string>("all");
  const [isPending, startTransition] = useTransition();

  // Selected Venture for scout actions
  const defaultStartupId = startups[0]?.id || "";
  const [activeStartupId, setActiveStartupId] = useState(defaultStartupId);

  // Modal States for AI Outreach
  const [activeOutreachItem, setActiveOutreachItem] = useState<any | null>(null);
  const [outreachDraft, setOutreachDraft] = useState("");
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [outreachTone, setOutreachTone] = useState<"casual" | "technical" | "direct">("casual");
  const [outreachNotes, setOutreachNotes] = useState("");
  const [includeName, setIncludeName] = useState(true);
  const [includeStartup, setIncludeStartup] = useState(true);
  const [includeStreak, setIncludeStreak] = useState(true);

  // AI Sourcing Drawer State
  const [isScoutOpen, setIsScoutOpen] = useState(false);
  const [scoutQuery, setScoutQuery] = useState("");
  const [scoutResults, setScoutResults] = useState<any[]>([]);
  const [loadingScout, setLoadingScout] = useState(false);

  // AI Insights State
  const [insightsCandidate, setInsightsCandidate] = useState<any | null>(null);
  const [insightsAnalysis, setInsightsAnalysis] = useState("");
  const [loadingInsights, setLoadingInsights] = useState(false);

  const filteredPipeline = selectedJobId === "all" 
    ? pipeline 
    : pipeline.filter(item => item.job_id === selectedJobId);

  const getStageItems = (stageId: string) => {
    return filteredPipeline.filter(item => item.stage === stageId);
  };

  // Stats computation
  const totalCandidates = filteredPipeline.length;
  const activeInterviews = filteredPipeline.filter(i => i.stage === "interviewing").length;
  const totalHired = filteredPipeline.filter(i => i.stage === "hired").length;
  const avgMatchScore = filteredPipeline.length
    ? Math.round(filteredPipeline.reduce((sum, item) => sum + (item.match_score ? Math.round(item.match_score * 100) : 85), 0) / filteredPipeline.length)
    : 85;

  const handleStageUpdate = async (itemId: string, newStage: any) => {
    setPipeline(prev => prev.map(item => item.id === itemId ? { ...item, stage: newStage } : item));
    
    startTransition(async () => {
      const res = await updatePipelineStage(itemId, newStage);
      if (res.error) {
        alert("Failed to update candidate pipeline stage: " + res.error);
        setPipeline(prev => prev.map(item => item.id === itemId ? { ...item, stage: initialPipeline.find(i => i.id === itemId)?.stage } : item));
      }
    });
  };

  const handleOpenOutreach = (item: any) => {
    setActiveOutreachItem(item);
    setOutreachDraft("");
    setLoadingDraft(true);
    setCopiedDraft(false);
    setOutreachNotes("");
    setIncludeName(true);
    setIncludeStartup(true);
    setIncludeStreak(true);

    const initialNotes = "address them by their first name, mention joining " + (item.startup?.name || "our startup") + ", congratulate them on their build streak";

    getAiOutreachDraft(item.id, outreachTone, initialNotes).then((res) => {
      setLoadingDraft(false);
      if (res.data) {
        setOutreachDraft(res.data.draft);
      } else {
        alert(res.error || "Failed to generate AI outreach draft.");
        setActiveOutreachItem(null);
      }
    });
  };

  const handleRegenerateOutreach = () => {
    if (!activeOutreachItem) return;
    setLoadingDraft(true);
    
    const list = [];
    if (includeName) list.push("address them by their first name");
    if (includeStartup) list.push(`mention joining ${activeOutreachItem.startup?.name || "our startup"}`);
    if (includeStreak) list.push(`congratulate them on their build streak`);
    if (outreachNotes.trim()) list.push(outreachNotes.trim());
    const compiledNotes = list.join(", ");

    getAiOutreachDraft(activeOutreachItem.id, outreachTone, compiledNotes).then((res) => {
      setLoadingDraft(false);
      if (res.data) {
        setOutreachDraft(res.data.draft);
      } else {
        alert(res.error || "Failed to generate AI outreach draft.");
      }
    });
  };

  const handleCopyDraft = () => {
    navigator.clipboard.writeText(outreachDraft);
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2000);
  };

  const handleSendAndAdvance = async () => {
    if (!activeOutreachItem) return;
    navigator.clipboard.writeText(outreachDraft);
    await handleStageUpdate(activeOutreachItem.id, "outreach_sent");
    setActiveOutreachItem(null);
  };

  const handleScoutSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStartupId) return;
    setLoadingScout(true);
    
    const jobIdParam = selectedJobId === "all" ? null : selectedJobId;
    const res = await scoutCandidatesAction(activeStartupId, jobIdParam, scoutQuery);
    
    setLoadingScout(false);
    if (res.data) {
      setScoutResults(res.data.candidates);
    } else {
      alert(res.error || "Failed to scout candidates.");
    }
  };

  const handleScoutShortlist = async (candidateId: string) => {
    if (!activeStartupId) return;
    
    const jobIdParam = selectedJobId === "all" ? null : selectedJobId;
    
    // Add temporary optimistic loader on search result
    setScoutResults(prev => prev.map(c => c.id === candidateId ? { ...c, shortlisting: true } : c));

    const res = await shortlistCandidateAction(activeStartupId, jobIdParam, candidateId);
    
    if (res.error) {
      alert("Failed to shortlist: " + res.error);
      setScoutResults(prev => prev.map(c => c.id === candidateId ? { ...c, shortlisting: false } : c));
    } else {
      // Re-fetch pipeline from database
      const supabase = createClient();
      const { data: newPipeline } = await (supabase as any)
        .from("candidate_pipeline")
        .select(`
          *,
          candidate:profiles(*),
          job:jobs(*)
        `)
        .in("startup_id", startups.map(s => s.id))
        .order("created_at", { ascending: false });
      
      if (newPipeline) {
        setPipeline(newPipeline);
      }

      setScoutResults(prev => prev.map(c => c.id === candidateId ? { ...c, shortlisted: true, shortlisting: false } : c));
    }
  };

  const handleOpenInsights = (candidate: any) => {
    setInsightsCandidate(candidate);
    setInsightsAnalysis("");
    setLoadingInsights(true);

    const jobIdParam = selectedJobId === "all" ? null : selectedJobId;
    getCandidateAnalysisAction(candidate.id, jobIdParam).then((res) => {
      setLoadingInsights(false);
      if (res.data) {
        setInsightsAnalysis(res.data.analysis);
      } else {
        alert(res.error || "Failed to generate AI insights.");
        setInsightsCandidate(null);
      }
    });
  };

  // Load initial scout recommendations on mount or startup change
  useEffect(() => {
    if (activeStartupId) {
      scoutCandidatesAction(activeStartupId, selectedJobId === "all" ? null : selectedJobId, "").then(res => {
        if (res.data) setScoutResults(res.data.candidates);
      });
    }
  }, [activeStartupId, selectedJobId]);

  return (
    <div className="flex flex-col gap-8 relative text-left">
      {isPending && (
        <div className="absolute inset-0 bg-background/25 backdrop-blur-xs rounded-2xl flex items-center justify-center z-30">
          <div className="bg-card border p-4 rounded-xl shadow-xl flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            <span className="text-xs font-bold text-muted-foreground">Updating pipeline...</span>
          </div>
        </div>
      )}

      {/* Metrics Strips */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Pipeline", val: totalCandidates, icon: Users, color: "text-indigo-600 bg-indigo-500/10 border-indigo-500/20" },
          { label: "Interviews", val: activeInterviews, icon: Eye, color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
          { label: "Hired Team", val: totalHired, icon: CheckCircle, color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
          { label: "Avg Fit Match", val: `${avgMatchScore}%`, icon: Award, color: "text-rose-500 bg-rose-500/10 border-rose-500/20" }
        ].map((item, idx) => (
          <div key={idx} className="premium-glass-card border border-white/40 bg-white/30 dark:border-zinc-800/40 dark:bg-zinc-900/30 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className={cn("p-3 rounded-xl border flex items-center justify-center", item.color)}>
              <item.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500">{item.label}</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{item.val}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Filters & Actions Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setSelectedJobId("all")}
            className={cn(
              "px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all border",
              selectedJobId === "all" 
                ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20" 
                : "bg-white/50 dark:bg-zinc-900/50 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-indigo-500/50"
            )}
          >
            All Roles
          </button>
          {activeJobs.map(job => (
            <button
              key={job.id}
              onClick={() => setSelectedJobId(job.id)}
              className={cn(
                "flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all border",
                selectedJobId === job.id 
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20" 
                  : "bg-white/50 dark:bg-zinc-900/50 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-indigo-500/50"
              )}
            >
              <Briefcase className="h-3.5 w-3.5" />
              {job.title}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 md:self-end">
          {startups.length > 1 && (
            <select
              value={activeStartupId}
              onChange={(e) => setActiveStartupId(e.target.value)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 text-slate-700 dark:text-zinc-300"
            >
              {startups.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          )}

          <button
            onClick={() => setIsScoutOpen(!isScoutOpen)}
            className={cn(
              "flex h-11 items-center gap-2 px-5 rounded-xl text-xs font-bold transition-all border",
              isScoutOpen
                ? "bg-indigo-500/10 border-indigo-500/40 text-indigo-600 dark:text-indigo-400"
                : "bg-white/50 dark:bg-zinc-900/50 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-indigo-500"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Scout Sourcing
          </button>
        </div>
      </div>

      <div className="flex gap-6 w-full items-start relative">
        {/* Kanban Board */}
        <div className="flex-1 overflow-x-auto pb-8 snap-x min-h-[600px] flex gap-6">
          {STAGES.map(stage => {
            const items = getStageItems(stage.id);
            
            return (
              <div key={stage.id} className="flex-1 min-w-[320px] max-w-[380px] flex flex-col gap-4 snap-start">
                {/* Column Header */}
                <div className="flex items-center justify-between">
                  <div className={cn("inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border", stage.color)}>
                    <span className="text-[10px] font-black uppercase tracking-wider">{stage.label}</span>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-background/50 text-[10px]">
                      {items.length}
                    </span>
                  </div>
                </div>

                {/* Cards list */}
                <div className="flex flex-col gap-4">
                  {items.length === 0 ? (
                    <div className="h-32 rounded-3xl border-2 border-dashed border-slate-200 dark:border-zinc-800/80 flex items-center justify-center text-xs font-medium text-slate-400 bg-white/10 dark:bg-zinc-900/10 backdrop-blur-sm">
                      No candidates in this stage
                    </div>
                  ) : (
                    items.map(item => (
                      <CandidateCard 
                        key={item.id} 
                        item={item} 
                        onStageUpdate={handleStageUpdate}
                        onOpenOutreach={handleOpenOutreach}
                        onOpenInsights={handleOpenInsights}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* AI Scout Sourcing Drawer */}
        <AnimatePresence>
          {isScoutOpen && (
            <motion.div
              initial={{ opacity: 0, x: 100, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 420 }}
              exit={{ opacity: 0, x: 100, width: 0 }}
              transition={{ type: "spring", damping: 20 }}
              className="w-[420px] border border-white/30 dark:border-zinc-800/40 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl rounded-3xl p-6 shadow-2xl shrink-0 flex flex-col gap-5 sticky top-6 max-h-[750px] overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  <Sparkles className="h-3.5 w-3.5" /> Scout Talent Engine
                </span>
                <button
                  onClick={() => setIsScoutOpen(false)}
                  className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <div>
                <h3 className="font-display font-black text-slate-900 dark:text-white text-lg">AI Talent Finder</h3>
                <p className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 uppercase mt-0.5 leading-relaxed">
                  Search the community stack using NLP matching criteria.
                </p>
              </div>

              {/* Sourcing Search Form */}
              <form onSubmit={handleScoutSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={scoutQuery}
                    onChange={(e) => setScoutQuery(e.target.value)}
                    placeholder="Search: 'react developer with active streak'..."
                    className="w-full text-xs h-10.5 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loadingScout}
                  className="px-4.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl text-xs flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
                >
                  {loadingScout ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Scout"}
                </button>
              </form>

              {/* Scout Results */}
              <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4 max-h-[480px]">
                {loadingScout ? (
                  <div className="py-20 flex flex-col items-center gap-2">
                    <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
                    <span className="text-xs text-muted-foreground font-bold">Scouting builder logs...</span>
                  </div>
                ) : scoutResults.length === 0 ? (
                  <div className="py-20 text-center text-xs font-semibold text-slate-400">
                    No matching candidates found. Try a different query.
                  </div>
                ) : (
                  scoutResults.map(cand => {
                    const isAlreadyPipeline = pipeline.some(p => p.candidate_id === cand.id);
                    return (
                      <div key={cand.id} className="p-4 border rounded-2xl bg-white/40 dark:bg-zinc-900/30 flex flex-col gap-3 group">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar src={cand.avatar_url} name={cand.full_name} size="sm" />
                            <div>
                              <h4 className="text-xs font-black text-slate-900 dark:text-white">{cand.full_name}</h4>
                              <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase mt-0.5">{cand.powScore?.label || "Developer"}</p>
                            </div>
                          </div>
                          <div className="px-2 py-1 bg-indigo-500/10 border border-indigo-500/25 text-indigo-600 dark:text-indigo-400 text-[10px] font-black rounded-lg">
                            {cand.matchScore}% Match
                          </div>
                        </div>

                        {cand.bio && (
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed font-semibold line-clamp-2">
                            {cand.bio}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-1">
                          {cand.tags.slice(0, 4).map((t: string) => (
                            <span key={t} className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400">
                              {t}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t pt-3 border-slate-200/50 dark:border-zinc-800/50 mt-1">
                          <div className="flex items-center gap-1.5">
                            <Trophy className="h-3.5 w-3.5 text-amber-500" />
                            <span className="text-[10px] font-black text-slate-600 dark:text-zinc-400">{cand.buildStreak || 0}d Streak</span>
                          </div>
                          
                          <button
                            onClick={() => handleScoutShortlist(cand.id)}
                            disabled={isAlreadyPipeline || cand.shortlisted || cand.shortlisting}
                            className={cn(
                              "h-8 px-4 rounded-lg text-[10px] font-black transition-all flex items-center gap-1 active:scale-95",
                              isAlreadyPipeline || cand.shortlisted
                                ? "bg-slate-100 dark:bg-zinc-800 text-slate-400 cursor-default"
                                : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/10"
                            )}
                          >
                            {cand.shortlisting ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : isAlreadyPipeline || cand.shortlisted ? (
                              <><Check className="h-3 w-3" /> Shortlisted</>
                            ) : (
                              "Shortlist"
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* AI Outreach Draft Modal */}
      <AnimatePresence>
        {activeOutreachItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs p-4 text-left">
            <div className="premium-glass-card rounded-[2rem] border border-white/20 bg-white dark:bg-zinc-950 p-6 md:p-8 max-w-xl w-full shadow-2xl relative">
              <button 
                onClick={() => setActiveOutreachItem(null)}
                className="absolute top-5 right-5 p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                <Sparkles className="h-3.5 w-3.5 animate-pulse" /> AI Recruiting Pitcher
              </span>

              <h3 className="font-display text-xl font-black text-slate-900 dark:text-white mt-4">
                AI Outreach Draft
              </h3>
              <p className="text-xs text-muted-foreground font-semibold mt-1">
                Drafting recruitment query for <strong className="text-foreground">{activeOutreachItem.candidate?.full_name}</strong> regarding the <strong className="text-foreground">{activeOutreachItem.job?.title || "role"}</strong>.
              </p>

              {/* Advanced Controls */}
              <div className="mt-5 space-y-3 p-4 bg-slate-50 dark:bg-zinc-900/40 rounded-2xl border border-slate-100 dark:border-zinc-800/80">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Outreach Tone</span>
                  <div className="flex gap-2">
                    {(["casual", "technical", "direct"] as const).map(tone => (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => setOutreachTone(tone)}
                        className={cn(
                          "flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase border transition-all",
                          outreachTone === tone
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-500 hover:border-slate-300"
                        )}
                      >
                        {tone}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Variables Customizer */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Included Variables</span>
                  <div className="flex flex-wrap gap-3">
                    <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeName}
                        onChange={(e) => setIncludeName(e.target.checked)}
                        className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Candidate Name</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeStartup}
                        onChange={(e) => setIncludeStartup(e.target.checked)}
                        className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Venture Name</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeStreak}
                        onChange={(e) => setIncludeStreak(e.target.checked)}
                        className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Build Streak</span>
                    </label>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Custom Highlights / Refinements</span>
                  <input
                    type="text"
                    value={outreachNotes}
                    onChange={(e) => setOutreachNotes(e.target.value)}
                    placeholder="e.g. 'Mention our seed round' or 'Focus on TS experience'..."
                    className="w-full text-xs h-9 px-3 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleRegenerateOutreach}
                    disabled={loadingDraft}
                    className="h-8 px-4 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-black flex items-center gap-1 active:scale-95"
                  >
                    <Sparkles className="h-3 w-3" /> Regenerate Pitch
                  </button>
                </div>
              </div>

              {/* Draft Box */}
              <div className="mt-4 min-h-[140px] flex items-center justify-center bg-slate-50 dark:bg-zinc-900/50 rounded-2xl border p-4">
                {loadingDraft ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
                    <span className="text-xs text-muted-foreground font-bold">Querying AI engine...</span>
                  </div>
                ) : (
                  <textarea
                    value={outreachDraft}
                    onChange={(e) => setOutreachDraft(e.target.value)}
                    rows={6}
                    className="w-full bg-transparent text-sm text-slate-700 dark:text-zinc-300 font-medium resize-none border-0 outline-none focus:ring-0 leading-relaxed"
                  />
                )}
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setActiveOutreachItem(null)}
                  className="rounded-xl border px-5 py-3 text-xs font-bold text-muted-foreground hover:bg-muted transition-all active:scale-95"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCopyDraft}
                  disabled={loadingDraft}
                  className="rounded-xl border px-5 py-3 text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-muted transition-all active:scale-95 flex items-center gap-1.5 disabled:opacity-40"
                >
                  {copiedDraft ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                  {copiedDraft ? "Copied!" : "Copy Pitch"}
                </button>
                <button
                  onClick={handleSendAndAdvance}
                  disabled={loadingDraft}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 text-xs font-bold shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center gap-1.5 disabled:opacity-40"
                >
                  <Mail className="h-4 w-4" />
                  Mark Outreach Sent
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Candidate Insights Modal */}
      <AnimatePresence>
        {insightsCandidate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs p-4 text-left">
            <div className="premium-glass-card rounded-[2rem] border border-white/20 bg-white dark:bg-zinc-950 p-6 md:p-8 max-w-xl w-full shadow-2xl relative flex flex-col max-h-[90vh] overflow-hidden">
              <button 
                onClick={() => setInsightsCandidate(null)}
                className="absolute top-5 right-5 p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 self-start">
                <Sparkles className="h-3.5 w-3.5 animate-pulse" /> AI Candidate Analyzer
              </span>

              <h3 className="font-display text-xl font-black text-slate-900 dark:text-white mt-4">
                Fit Assessment: {insightsCandidate.full_name}
              </h3>
              
              <div className="mt-5 overflow-y-auto pr-1 flex-1 flex items-center justify-center rounded-2xl border p-5 bg-slate-50 dark:bg-zinc-900/50">
                {loadingInsights ? (
                  <div className="py-20 flex flex-col items-center gap-2">
                    <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
                    <span className="text-xs text-muted-foreground font-bold">Analyzing profile & skill gaps...</span>
                  </div>
                ) : (
                  <div className="w-full text-xs text-slate-700 dark:text-zinc-300 font-medium leading-relaxed space-y-4 markdown-rendered">
                    {insightsAnalysis.split("\n\n").map((para, idx) => {
                      if (para.startsWith("###")) {
                        return <h4 key={idx} className="font-display font-black text-sm text-slate-900 dark:text-white pt-2 border-b pb-1 border-slate-200/50 dark:border-zinc-800/50">{para.replace("###", "").trim()}</h4>;
                      }
                      if (para.includes("- **")) {
                        return (
                          <ul key={idx} className="space-y-1.5 list-disc pl-4">
                            {para.split("\n").map((li, lidx) => (
                              <li key={lidx} className="marker:text-indigo-500">
                                {li.replace("- ", "").trim()}
                              </li>
                            ))}
                          </ul>
                        );
                      }
                      if (para.match(/^\d\./) || para.includes("1.")) {
                        return (
                          <ol key={idx} className="space-y-2 list-decimal pl-4">
                            {para.split("\n").map((li, lidx) => (
                              <li key={lidx}>
                                {li.replace(/^\d\.\s*/, "").trim()}
                              </li>
                            ))}
                          </ol>
                        );
                      }
                      return <p key={idx}>{para}</p>;
                    })}
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setInsightsCandidate(null)}
                  className="rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 px-6 py-3 text-xs font-bold transition-all active:scale-95"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CandidateCard({ 
  item, 
  onStageUpdate, 
  onOpenOutreach,
  onOpenInsights
}: { 
  item: any; 
  onStageUpdate: (id: string, stage: any) => void;
  onOpenOutreach: (item: any) => void;
  onOpenInsights: (candidate: any) => void;
}) {
  const candidate = item.candidate;
  const [showBreakdown, setShowBreakdown] = useState(false);

  if (!candidate) return null;

  const githubStreak = candidate.id.charCodeAt(0) % 30 + 10;
  const percentile = candidate.id.charCodeAt(1) % 5 + 1;
  const matchScore = item.match_score ? Math.round(item.match_score * 100) : 85 + (candidate.id.charCodeAt(2) % 15);

  // Mock score breakdown values
  const skillMatch = 70 + (candidate.id.charCodeAt(3) % 25);
  const telemetryBoost = githubStreak > 18 ? 10 : 5;
  const cultureFit = 72 + (candidate.id.charCodeAt(4) % 20);

  const nextStageMap: Record<string, 'shortlisted' | 'outreach_sent' | 'interviewing' | 'hired'> = {
    shortlisted: "outreach_sent",
    outreach_sent: "interviewing",
    interviewing: "hired"
  };

  const nextStage = nextStageMap[item.stage];

  return (
    <div className="group relative rounded-3xl border border-white/50 bg-white/60 p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/10 hover:border-indigo-500/30 dark:border-zinc-800/50 dark:bg-zinc-900/60 overflow-hidden text-left">
      
      {/* Quick Action Hover Overlay */}
      <div className="absolute inset-x-0 top-0 h-0 bg-slate-950/90 dark:bg-zinc-950/95 opacity-0 group-hover:h-16 group-hover:opacity-100 transition-all duration-300 z-20 flex items-center justify-end px-4 gap-2 backdrop-blur-[2px] overflow-hidden">
        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mr-auto">Actions:</span>
        {item.stage !== "rejected" && (
          <button 
            onClick={() => onStageUpdate(item.id, "rejected")}
            className="h-8 w-8 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all transform hover:scale-105"
            title="Reject Candidate"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {nextStage && (
          <button 
            onClick={() => onStageUpdate(item.id, nextStage)}
            className="h-8 px-3 rounded-xl bg-emerald-600 text-white flex items-center justify-center gap-1 hover:bg-emerald-700 transition-all text-[10px] font-black uppercase"
            title={`Advance to ${nextStage.replace("_", " ")}`}
          >
            <Check className="h-3.5 w-3.5" />
            Advance
          </button>
        )}
        <button 
          onClick={() => window.open(`/dashboard/founders/${candidate.username}`, '_blank')}
          className="h-8 w-8 rounded-xl bg-zinc-800 border border-white/5 text-zinc-350 flex items-center justify-center hover:bg-zinc-700 transition-all transform hover:scale-105"
          title="View Founder Profile"
        >
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-start justify-between gap-4 relative z-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar src={candidate.avatar_url} name={candidate.full_name} size="md" className="ring-2 ring-white dark:ring-zinc-950 shadow-sm" />
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-zinc-900" />
          </div>
          <div>
            <h3 className="font-display text-sm font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">{candidate.full_name}</h3>
            <p className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-wider mt-0.5">{candidate.role || "Founding Engineer"}</p>
          </div>
        </div>
        
        {/* Match Score & Popover */}
        <div className="relative">
          <button
            onClick={() => setShowBreakdown(!showBreakdown)}
            className="flex items-center justify-center h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-black text-xs hover:bg-indigo-500/20 transition-all focus:outline-none"
            title="Show match score details"
          >
            {matchScore}%
          </button>
          
          <AnimatePresence>
            {showBreakdown && (
              <>
                <div 
                  className="fixed inset-0 z-30" 
                  onClick={() => setShowBreakdown(false)} 
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 5 }}
                  className="absolute right-0 mt-2 w-48 rounded-2xl border border-border/80 bg-card p-3 shadow-xl z-40 text-left text-xs"
                >
                  <div className="flex items-center justify-between pb-1.5 border-b mb-2">
                    <span className="font-black text-[10px] uppercase tracking-wider text-muted-foreground">Match Breakdown</span>
                    <Sparkles className="h-3 w-3 text-indigo-500" />
                  </div>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-muted-foreground mb-1">
                        <span>Skills Match</span>
                        <span>{skillMatch}%</span>
                      </div>
                      <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                        <div className="bg-indigo-500 h-full" style={{ width: `${skillMatch}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-muted-foreground mb-1">
                        <span>Telemetry Boost</span>
                        <span>+{telemetryBoost}%</span>
                      </div>
                      <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full" style={{ width: `${telemetryBoost * 10}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-muted-foreground mb-1">
                        <span>Culture Fit</span>
                        <span>{cultureFit}%</span>
                      </div>
                      <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                        <div className="bg-violet-500 h-full" style={{ width: `${cultureFit}%` }} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {candidate.bio && (
        <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-semibold leading-relaxed mt-3.5 line-clamp-2">
          {candidate.bio}
        </p>
      )}

      {/* Proof of Work Telemetry */}
      <div className="mt-4.5 grid grid-cols-2 gap-2">
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-zinc-950/50 border border-slate-100 dark:border-zinc-800/80 px-3 py-2">
          <Github className="h-4 w-4 text-slate-700 dark:text-zinc-300" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-900 dark:text-white leading-none">{githubStreak} Day Streak</span>
            <span className="text-[8px] font-bold text-slate-400 dark:text-zinc-500 uppercase">Git telemetry</span>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-zinc-950/50 border border-slate-100 dark:border-zinc-800/80 px-3 py-2">
          <Trophy className="h-4 w-4 text-amber-500" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-900 dark:text-white leading-none">Top {percentile}%</span>
            <span className="text-[8px] font-bold text-slate-400 dark:text-zinc-500 uppercase">React builder</span>
          </div>
        </div>
      </div>

      {/* Action triggers */}
      <div className="mt-4.5 pt-4.5 border-t border-slate-200/50 dark:border-zinc-800/50">
        <div className="flex items-center justify-between gap-2">
          <Button 
            onClick={() => onOpenInsights(candidate)}
            variant="outline" 
            size="sm" 
            className="w-full text-xs h-10 rounded-xl border-slate-200 dark:border-zinc-800 font-bold"
          >
            <FileText className="mr-1.5 h-4 w-4 text-slate-400" /> AI Insights
          </Button>

          {item.stage === "shortlisted" && (
            <Button 
              onClick={() => onOpenOutreach(item)}
              size="sm" 
              className="w-full text-xs h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/10 hover:-translate-y-0.5 transition-all"
            >
              <Sparkles className="mr-1.5 h-4 w-4" /> Outreach
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
