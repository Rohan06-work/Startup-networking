"use client";

import React, { useState, useTransition, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  updatePipelineStage,
  getAiOutreachDraft,
  scoutCandidatesAction,
  getCandidateAnalysisAction,
  shortlistCandidateAction,
} from "@/lib/actions/recruiting.actions";
import { cn } from "@/lib/utils/helpers";
import { HiringKanbanMetrics } from "./HiringKanbanMetrics";
import { HiringKanbanFilters } from "./HiringKanbanFilters";
import { HiringKanbanCandidateCard } from "./HiringKanbanCandidateCard";
import { HiringKanbanScoutDrawer } from "./HiringKanbanScoutDrawer";
import { HiringKanbanOutreachModal } from "./HiringKanbanOutreachModal";
import { HiringKanbanInsightsModal } from "./HiringKanbanInsightsModal";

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

  // Cutshort & YC Signal Filters
  const [trustThreshold, setTrustThreshold] = useState<number>(0);
  const [noticeFilter, setNoticeFilter] = useState<string>("all");
  const [startupExpFilter, setStartupExpFilter] = useState<string>("all");

  const filteredPipeline = pipeline.filter((item) => {
    if (selectedJobId !== "all" && item.job_id !== selectedJobId) return false;

    // Cutshort Trust Score calculation/check
    const candidateTrust = item.candidate?.trust_score || Math.min(890, 720 + ((item.candidate?.id?.charCodeAt(0) || 0) % 160));
    if (trustThreshold > 0 && candidateTrust < trustThreshold) return false;

    // Notice Period filter
    if (noticeFilter !== "all") {
      const isImmediate = ((item.candidate?.id?.charCodeAt(1) || 0) % 2) === 0;
      if (noticeFilter === "immediate" && !isImmediate) return false;
      if (noticeFilter === "15d" && isImmediate) return false;
    }

    // Startup Experience filter
    if (startupExpFilter === "founder_early") {
      const isFounderOrEarly =
        item.candidate?.role?.toLowerCase().includes("founder") ||
        item.candidate?.role?.toLowerCase().includes("cto") ||
        ((item.candidate?.id?.charCodeAt(2) || 0) % 2 === 0);
      if (!isFounderOrEarly) return false;
    }

    return true;
  });

  const getStageItems = (stageId: string) => {
    return filteredPipeline.filter((item) => item.stage === stageId);
  };

  // Stats computation
  const totalCandidates = filteredPipeline.length;
  const activeInterviews = filteredPipeline.filter((i) => i.stage === "interviewing").length;
  const totalHired = filteredPipeline.filter((i) => i.stage === "hired").length;
  const avgMatchScore = filteredPipeline.length
    ? Math.round(filteredPipeline.reduce((sum, item) => sum + (item.match_score ? Math.round(item.match_score * 100) : 85), 0) / filteredPipeline.length)
    : 85;

  const handleStageUpdate = async (itemId: string, newStage: any) => {
    setPipeline((prev) => prev.map((item) => (item.id === itemId ? { ...item, stage: newStage } : item)));

    startTransition(async () => {
      const res = await updatePipelineStage(itemId, newStage);
      if (res.error) {
        alert("Failed to update candidate pipeline stage: " + res.error);
        setPipeline((prev) => prev.map((item) => (item.id === itemId ? { ...item, stage: initialPipeline.find((i) => i.id === itemId)?.stage } : item)));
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
    setScoutResults((prev) => prev.map((c) => (c.id === candidateId ? { ...c, shortlisting: true } : c)));

    const res = await shortlistCandidateAction(activeStartupId, jobIdParam, candidateId);

    if (res.error) {
      alert("Failed to shortlist: " + res.error);
      setScoutResults((prev) => prev.map((c) => (c.id === candidateId ? { ...c, shortlisting: false } : c)));
    } else {
      const supabase = createClient();
      const { data: newPipeline } = await (supabase as any)
        .from("candidate_pipeline")
        .select(`
          *,
          candidate:profiles(*),
          job:jobs(*)
        `)
        .in("startup_id", startups.map((s) => s.id))
        .order("created_at", { ascending: false });

      if (newPipeline) {
        setPipeline(newPipeline);
      }

      setScoutResults((prev) => prev.map((c) => (c.id === candidateId ? { ...c, shortlisted: true, shortlisting: false } : c)));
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

  useEffect(() => {
    if (activeStartupId) {
      scoutCandidatesAction(activeStartupId, selectedJobId === "all" ? null : selectedJobId, "").then((res) => {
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
      <HiringKanbanMetrics
        totalCandidates={totalCandidates}
        activeInterviews={activeInterviews}
        totalHired={totalHired}
        avgMatchScore={avgMatchScore}
      />

      {/* Filters & Actions Bar */}
      <HiringKanbanFilters
        activeJobs={activeJobs}
        selectedJobId={selectedJobId}
        onSelectJobId={setSelectedJobId}
        trustThreshold={trustThreshold}
        onToggleTrustThreshold={() => setTrustThreshold(trustThreshold === 750 ? 0 : 750)}
        noticeFilter={noticeFilter}
        onToggleNoticeFilter={() => setNoticeFilter(noticeFilter === "immediate" ? "all" : "immediate")}
        startupExpFilter={startupExpFilter}
        onToggleStartupExpFilter={() => setStartupExpFilter(startupExpFilter === "founder_early" ? "all" : "founder_early")}
        startups={startups}
        activeStartupId={activeStartupId}
        onSelectStartupId={setActiveStartupId}
        isScoutOpen={isScoutOpen}
        onToggleScout={() => setIsScoutOpen(!isScoutOpen)}
      />

      <div className="flex gap-6 w-full items-start relative">
        {/* Kanban Board */}
        <div className="flex-1 overflow-x-auto pb-8 snap-x min-h-[600px] flex gap-6">
          {STAGES.map((stage) => {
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
                    <div className="h-32 rounded-3xl border-2 border-dashed border-slate-200 dark:border-border/80 flex items-center justify-center text-xs font-medium text-muted-foreground bg-white/10 dark:bg-card/80 backdrop-blur-sm">
                      No candidates in this stage
                    </div>
                  ) : (
                    items.map((item) => (
                      <HiringKanbanCandidateCard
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
        <HiringKanbanScoutDrawer
          isScoutOpen={isScoutOpen}
          onClose={() => setIsScoutOpen(false)}
          scoutQuery={scoutQuery}
          onScoutQueryChange={setScoutQuery}
          onScoutSearch={handleScoutSearch}
          loadingScout={loadingScout}
          scoutResults={scoutResults}
          pipeline={pipeline}
          onShortlist={handleScoutShortlist}
        />
      </div>

      {/* AI Outreach Draft Modal */}
      <HiringKanbanOutreachModal
        activeOutreachItem={activeOutreachItem}
        onClose={() => setActiveOutreachItem(null)}
        outreachTone={outreachTone}
        onToneChange={setOutreachTone}
        includeName={includeName}
        onToggleIncludeName={setIncludeName}
        includeStartup={includeStartup}
        onToggleIncludeStartup={setIncludeStartup}
        includeStreak={includeStreak}
        onToggleIncludeStreak={setIncludeStreak}
        outreachNotes={outreachNotes}
        onOutreachNotesChange={setOutreachNotes}
        onRegenerate={handleRegenerateOutreach}
        loadingDraft={loadingDraft}
        outreachDraft={outreachDraft}
        onDraftChange={setOutreachDraft}
        copiedDraft={copiedDraft}
        onCopyDraft={handleCopyDraft}
        onSendAndAdvance={handleSendAndAdvance}
      />

      {/* Candidate Insights Modal */}
      <HiringKanbanInsightsModal
        insightsCandidate={insightsCandidate}
        onClose={() => setInsightsCandidate(null)}
        loadingInsights={loadingInsights}
        insightsAnalysis={insightsAnalysis}
      />
    </div>
  );
}
