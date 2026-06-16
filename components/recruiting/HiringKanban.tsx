"use client";

import React, { useState, useTransition } from "react";
import { 
  Sparkles, Mail, Target, MessageSquare, ChevronRight, Briefcase, CheckCircle2, 
  Github, Rocket, Trophy, MoreHorizontal, Check, X, ArrowUpRight, Copy, Loader2
} from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { updatePipelineStage, getAiOutreachDraft } from "@/lib/actions/recruiting.actions";
import { cn } from "@/lib/utils/helpers";
import { AnimatePresence } from "framer-motion";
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

  // Modal States for AI Outreach
  const [activeOutreachItem, setActiveOutreachItem] = useState<any | null>(null);
  const [outreachDraft, setOutreachDraft] = useState("");
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const filteredPipeline = selectedJobId === "all" 
    ? pipeline 
    : pipeline.filter(item => item.job_id === selectedJobId);

  const getStageItems = (stageId: string) => {
    return filteredPipeline.filter(item => item.stage === stageId);
  };

  const handleStageUpdate = async (itemId: string, newStage: any) => {
    // Optimistic Update
    setPipeline(prev => prev.map(item => item.id === itemId ? { ...item, stage: newStage } : item));
    
    startTransition(async () => {
      const res = await updatePipelineStage(itemId, newStage);
      if (res.error) {
        alert("Failed to update candidate pipeline stage: " + res.error);
        // Rollback
        setPipeline(prev => prev.map(item => item.id === itemId ? { ...item, stage: initialPipeline.find(i => i.id === itemId)?.stage } : item));
      }
    });
  };

  const handleOpenOutreach = (item: any) => {
    setActiveOutreachItem(item);
    setOutreachDraft("");
    setLoadingDraft(true);
    setCopiedDraft(false);

    getAiOutreachDraft(item.id).then((res) => {
      setLoadingDraft(false);
      if (res.data) {
        setOutreachDraft(res.data.draft);
      } else {
        alert(res.error || "Failed to generate AI outreach draft.");
        setActiveOutreachItem(null);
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
    // Move to outreach_sent
    await handleStageUpdate(activeOutreachItem.id, "outreach_sent");
    setActiveOutreachItem(null);
  };

  return (
    <div className="flex flex-col gap-6 relative">
      {isPending && (
        <div className="absolute inset-0 bg-background/25 backdrop-blur-xs rounded-2xl flex items-center justify-center z-30">
          <div className="bg-card border p-4 rounded-xl shadow-xl flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            <span className="text-xs font-bold text-muted-foreground">Updating pipeline...</span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => setSelectedJobId("all")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
            selectedJobId === "all" 
              ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20" 
              : "bg-white/50 dark:bg-zinc-900/50 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-indigo-500/50"
          }`}
        >
          All Roles
        </button>
        {activeJobs.map(job => (
          <button
            key={job.id}
            onClick={() => setSelectedJobId(job.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
              selectedJobId === job.id 
                ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20" 
                : "bg-white/50 dark:bg-zinc-900/50 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-indigo-500/50"
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            {job.title}
          </button>
        ))}
      </div>

      {/* Board Columns */}
      <div className="flex gap-6 overflow-x-auto pb-8 snap-x min-h-[600px]">
        {STAGES.map(stage => {
          const items = getStageItems(stage.id);
          
          return (
            <div key={stage.id} className="flex-1 min-w-[340px] max-w-[400px] flex flex-col gap-4 snap-start">
              {/* Column Header */}
              <div className="flex items-center justify-between">
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border ${stage.color}`}>
                  <span className="text-[10px] font-black uppercase tracking-wider">{stage.label}</span>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-background/50 text-[10px]">
                    {items.length}
                  </span>
                </div>
              </div>

              {/* Cards list */}
              <div className="flex flex-col gap-4">
                {items.length === 0 ? (
                  <div className="h-32 rounded-3xl border-2 border-dashed border-slate-200 dark:border-zinc-800 flex items-center justify-center text-xs font-medium text-slate-400 bg-white/10 dark:bg-zinc-900/10 backdrop-blur-sm">
                    No candidates in this stage
                  </div>
                ) : (
                  items.map(item => (
                    <CandidateCard 
                      key={item.id} 
                      item={item} 
                      onStageUpdate={handleStageUpdate}
                      onOpenOutreach={handleOpenOutreach}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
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
                Drafting recruitment query for <strong className="text-foreground">{activeOutreachItem.candidate?.full_name}</strong> regarding the <strong className="text-foreground">{activeOutreachItem.job?.title}</strong> role.
              </p>

              <div className="mt-5 min-h-[160px] flex items-center justify-center bg-slate-50 dark:bg-zinc-900/50 rounded-2xl border p-4">
                {loadingDraft ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
                    <span className="text-xs text-muted-foreground font-bold">Querying AI engine...</span>
                  </div>
                ) : (
                  <textarea
                    value={outreachDraft}
                    onChange={(e) => setOutreachDraft(e.target.value)}
                    rows={8}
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
    </div>
  );
}

function CandidateCard({ 
  item, 
  onStageUpdate, 
  onOpenOutreach 
}: { 
  item: any; 
  onStageUpdate: (id: string, stage: any) => void;
  onOpenOutreach: (item: any) => void;
}) {
  const candidate = item.candidate;
  if (!candidate) return null;

  // Mock telemetry data
  const githubStreak = candidate.id.charCodeAt(0) % 30 + 10;
  const percentile = candidate.id.charCodeAt(1) % 5 + 1;
  const matchScore = item.match_score ? Math.round(item.match_score * 100) : 85 + (candidate.id.charCodeAt(2) % 15);

  const nextStageMap: Record<string, 'shortlisted' | 'outreach_sent' | 'interviewing' | 'hired'> = {
    shortlisted: "outreach_sent",
    outreach_sent: "interviewing",
    interviewing: "hired"
  };

  const nextStage = nextStageMap[item.stage];

  return (
    <div className="group relative rounded-3xl border border-white/50 bg-white/60 p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/10 hover:border-indigo-500/30 dark:border-zinc-800/50 dark:bg-zinc-900/60 overflow-hidden text-left">
      
      {/* Quick Action Hover Overlay */}
      <div className="absolute inset-x-0 top-0 h-0 bg-gradient-to-b from-slate-900/80 to-transparent opacity-0 group-hover:h-16 group-hover:opacity-100 transition-all duration-300 z-10 flex items-start justify-end p-3 gap-2 backdrop-blur-[2px]">
        {item.stage !== "rejected" && (
          <button 
            onClick={() => onStageUpdate(item.id, "rejected")}
            className="h-8 w-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg transform hover:scale-110"
            title="Reject Candidate"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {nextStage && (
          <button 
            onClick={() => onStageUpdate(item.id, nextStage)}
            className="h-8 w-8 rounded-full bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 transition-colors shadow-lg transform hover:scale-110"
            title={`Advance to ${nextStage.replace("_", " ")}`}
          >
            <Check className="h-4 w-4" />
          </button>
        )}
        <button 
          onClick={() => window.open(`/dashboard/founders/${candidate.username}`, '_blank')}
          className="h-8 w-8 rounded-full bg-indigo-500 text-white flex items-center justify-center hover:bg-indigo-600 transition-colors shadow-lg transform hover:scale-110"
          title="View Founder Profile"
        >
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-start justify-between gap-4 relative z-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar src={candidate.avatar_url} name={candidate.full_name} size="md" className="ring-2 ring-white dark:ring-zinc-950 shadow-sm animate-pulse-slow" />
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-zinc-900" />
          </div>
          <div>
            <h3 className="font-display text-sm font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{candidate.full_name}</h3>
            <p className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mt-0.5">{candidate.role || "Founding Engineer"}</p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-black text-sm">
            {matchScore}
          </div>
        </div>
      </div>

      {/* Proof of Work Telemetry */}
      <div className="mt-5 grid grid-cols-2 gap-2">
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-zinc-950/50 border border-slate-100 dark:border-zinc-800/80 px-3 py-2">
          <Github className="h-4 w-4 text-slate-700 dark:text-zinc-300" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-900 dark:text-white leading-none">{githubStreak} Day Streak</span>
            <span className="text-[9px] font-bold text-slate-500 uppercase">Consistency</span>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-zinc-950/50 border border-slate-100 dark:border-zinc-800/80 px-3 py-2">
          <Trophy className="h-4 w-4 text-amber-500" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-900 dark:text-white leading-none">Top {percentile}%</span>
            <span className="text-[9px] font-bold text-slate-500 uppercase">React Builder</span>
          </div>
        </div>
      </div>

      {/* Action triggers */}
      <div className="mt-5 pt-5 border-t border-slate-200/50 dark:border-zinc-800/50">
        <div className="flex items-center justify-between gap-2">
          <Link href="/dashboard/messages" className="w-full">
            <Button variant="outline" size="sm" className="w-full text-xs h-10 rounded-xl border-slate-200 dark:border-zinc-800 font-bold">
              <MessageSquare className="mr-2 h-4 w-4 text-slate-400" /> Message
            </Button>
          </Link>
          {item.stage === "shortlisted" && (
            <Button 
              onClick={() => onOpenOutreach(item)}
              size="sm" 
              className="w-full text-xs h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/20 hover:-translate-y-0.5 transition-all"
            >
              <Sparkles className="mr-2 h-4 w-4" /> AI Outreach
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
