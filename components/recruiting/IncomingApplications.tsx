"use client";

import React, { useState, useTransition } from "react";
import { 
  FileText, Check, X, MessageSquare, AlertCircle, 
  ExternalLink, HelpCircle, Briefcase, Calendar,
  Flame, Rocket, Terminal, Sparkles
} from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { processApplicationAction } from "@/lib/actions/recruiting.actions";
import { startConversation } from "@/lib/actions/message.actions";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils/helpers";

interface IncomingApplicationsProps {
  initialApplications: any[];
  startups: any[];
}

export function IncomingApplications({ initialApplications, startups }: IncomingApplicationsProps) {
  const [apps, setApps] = useState(initialApplications);
  const [selectedStartupId, setSelectedStartupId] = useState<string>(startups[0]?.id || "all");
  const [, startTransition] = useTransition();
  const router = useRouter();

  // Filter applications by selected startup
  const filteredApps = apps.filter((app) => {
    if (selectedStartupId === "all") return true;
    return app.job?.startup_id === selectedStartupId;
  });

  const handleAction = async (appId: string, action: "shortlist" | "reject") => {
    // Optimistic state update
    setApps((prev) => prev.filter((a) => a.id !== appId));

    startTransition(async () => {
      const res = await processApplicationAction(appId, action);
      if (res.error) {
        alert(`Failed to ${action} application: ${res.error}`);
        // Restore application
        const restored = initialApplications.find((a) => a.id === appId);
        if (restored) setApps((prev) => [restored, ...prev]);
      }
    });
  };

  const handleMessage = async (candidateId: string) => {
    startTransition(async () => {
      const res = await startConversation(candidateId);
      if (res.data?.threadId) {
        router.push(`/dashboard/messages?thread=${res.data.threadId}`);
      } else {
        alert(res.error || "Failed to start conversation.");
      }
    });
  };

  return (
    <div className="flex flex-col gap-6 text-left">
      {/* Filters and Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white/40 dark:bg-card/30 p-5 rounded-2xl border border-slate-200/50 dark:border-border/50">
        <div>
          <h3 className="font-display font-black text-slate-900 dark:text-white text-lg">Direct Applications</h3>
          <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mt-1">
            Screen candidate pitches, technical telemetry, and questionnaire responses.
          </p>
        </div>
        {startups.length > 1 && (
          <select
            value={selectedStartupId}
            onChange={(e) => setSelectedStartupId(e.target.value)}
            className="px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-card/50 text-slate-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All Startups</option>
            {startups.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        )}
      </div>

      {/* Applications List */}
      <div className="grid gap-6">
        {filteredApps.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-border/80 p-12 text-center flex flex-col items-center justify-center min-h-[250px] bg-white/10 dark:bg-card/80 backdrop-blur-sm">
            <div className="h-16 w-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-4">
              <FileText className="h-8 w-8 text-indigo-500" />
            </div>
            <p className="text-base font-black text-slate-900 dark:text-white mb-1">No pending applications</p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 font-semibold max-w-xs">
              Applicant cards and compatibility reviews will display here when developers apply.
            </p>
          </div>
        ) : (
          filteredApps.map((app) => {
            const candidate = app.applicant;
            const answers = Array.isArray(app.answers) ? app.answers : [];

            return (
              <div 
                key={app.id} 
                className="rounded-3xl border border-slate-200/50 dark:border-border/50 bg-white/50 dark:bg-card/40 p-6 md:p-8 backdrop-blur-3xl shadow-xl relative overflow-hidden transition-all duration-300 hover:shadow-2xl flex flex-col gap-6"
              >
                {/* Header Block */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-200/50 dark:border-border/50 pb-5">
                  <div className="flex items-start gap-4 min-w-0">
                    <Avatar src={candidate.avatar_url} name={candidate.full_name || candidate.username} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-base font-black text-slate-900 dark:text-white leading-tight">
                          {candidate.full_name || `@${candidate.username}`}
                        </h4>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-widest bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/25 uppercase">
                          <Briefcase className="h-3 w-3" />
                          {app.job?.title || "Role"}
                        </span>
                      </div>
                      <p className="text-[11px] font-bold text-muted-foreground dark:text-zinc-500 uppercase tracking-wider mt-1">
                        {candidate.role || "Developer"} • @{candidate.username}
                      </p>
                      {candidate.location && (
                        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                          Based in {candidate.location}
                        </p>
                      )}
                    </div>
                  </div>

                    {/* Synergy Match & Actions */}
                  <div className="flex flex-col items-end gap-3 shrink-0 self-end sm:self-start">
                    <div className="flex items-center gap-2 flex-wrap justify-end">
                      {app.matchScore && (
                        <div className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black tracking-wider border shadow-sm backdrop-blur-md uppercase",
                          app.matchScore >= 85
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 shadow-emerald-500/10"
                            : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25 shadow-blue-500/10"
                        )}>
                          <Sparkles className="h-3.5 w-3.5" />
                          {app.matchScore}% Synergy Match
                        </div>
                      )}
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                        Round 1: Screening
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => handleMessage(candidate.id)}
                        variant="outline"
                        size="sm"
                        className="rounded-xl font-bold border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-xs px-3 h-9.5 flex items-center gap-1.5 transition-all shadow-sm"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-indigo-500" />
                        Message
                      </Button>
                      <Button
                        onClick={() => handleAction(app.id, "reject")}
                        variant="outline"
                        size="sm"
                        className="rounded-xl font-bold border-rose-200 dark:border-rose-900/50 bg-rose-50/20 dark:bg-rose-950/20 hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs px-3 h-9.5 flex items-center gap-1.5 transition-all"
                      >
                        <X className="h-3.5 w-3.5 text-rose-500" />
                        Decline
                      </Button>
                      <Button
                        onClick={() => handleAction(app.id, "shortlist")}
                        size="sm"
                        className="rounded-xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs px-4 h-9.5 flex items-center gap-1.5 shadow-md shadow-violet-500/25 transition-all hover:scale-[1.02] active:scale-95"
                      >
                        <Check className="h-3.5 w-3.5 text-white stroke-[2.5]" />
                        Shortlist to Sync
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Techstars/YC Candidate Evaluation Rubric Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-500/[0.03] dark:bg-background/80 p-3.5 rounded-2xl border border-slate-200/50 dark:border-border/50 text-xs">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500">
                      Technical Velocity
                    </span>
                    <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-zinc-200">
                      {app.buildStreak > 0 ? (
                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                          <Flame className="h-3.5 w-3.5 fill-amber-500" /> {app.buildStreak}d streak
                        </span>
                      ) : (
                        <span className="text-muted-foreground dark:text-zinc-500">Standard</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500">
                      Shipped Products
                    </span>
                    <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-zinc-200">
                      {app.launchesCount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400">
                          <Rocket className="h-3.5 w-3.5" /> {app.launchesCount} launch{app.launchesCount > 1 ? "es" : ""}
                        </span>
                      ) : (
                        <span className="text-muted-foreground dark:text-zinc-500">0 launches</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500">
                      Open Source Proof
                    </span>
                    <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-zinc-200">
                      {app.openSourcePoints > 0 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <Terminal className="h-3.5 w-3.5" /> {app.openSourcePoints} pts
                        </span>
                      ) : (
                        <span className="text-muted-foreground dark:text-zinc-500">Verified</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500">
                      Selection Recommendation
                    </span>
                    <div className="flex items-center gap-1 font-black text-[11px] uppercase tracking-wide text-violet-600 dark:text-violet-400">
                      {app.matchScore && app.matchScore >= 80 ? "Strong Advance" : "Screen & Interview"}
                    </div>
                  </div>
                </div>

                {/* Skill and Competency Chips */}
                {app.applicantTags?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500 mr-1">
                      Matched Skills:
                    </span>
                    {app.applicantTags.map((t: string) => (
                      <span 
                        key={t} 
                        className="bg-slate-100 dark:bg-zinc-800/70 text-slate-700 dark:text-zinc-300 px-2.5 py-0.5 rounded-lg text-[10px] border border-slate-200 dark:border-zinc-700/60 font-bold"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {/* Pitch / Cover Letter */}
                {app.cover_letter && (
                  <div className="space-y-2">
                    <h5 className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500 flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-indigo-500" /> Candidate Pitch & Motivation
                    </h5>
                    <div className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed font-medium bg-slate-50/60 dark:bg-card/30 p-4 rounded-2xl border border-slate-200/50 dark:border-border/50">
                      {app.cover_letter}
                    </div>
                  </div>
                )}

                {/* Questionnaire Answers */}
                {answers.length > 0 && (
                  <div className="space-y-3">
                    <h5 className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500 flex items-center gap-1.5">
                      <HelpCircle className="h-3.5 w-3.5 text-indigo-500" /> Screening Questionnaire
                    </h5>
                    <div className="grid gap-2.5 bg-slate-50/40 dark:bg-card/20 p-4 rounded-2xl border border-slate-200/40 dark:border-border/60">
                      {answers.map((ans: any, idx: number) => (
                        <div key={idx} className="space-y-1">
                          <p className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                            Q: {ans.question}
                          </p>
                          <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400 bg-white/70 dark:bg-card/60 p-2.5 rounded-xl border border-slate-200/50 dark:border-border/50">
                            {ans.answer}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottom Resume / Date */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-200/50 dark:border-border/50 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5" />
                    Applied {new Date(app.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  </div>
                  {app.resume_url && (
                    <a
                      href={app.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors font-black"
                    >
                      <FileText className="h-3 w-3" />
                      View Full Dossier / Resume
                      <ExternalLink className="h-3 w-3 ml-0.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
