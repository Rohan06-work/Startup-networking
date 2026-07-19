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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white/40 dark:bg-zinc-900/30 p-5 rounded-2xl border border-slate-200/50 dark:border-zinc-800/50">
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
            className="px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 text-slate-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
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
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-zinc-800/80 p-12 text-center flex flex-col items-center justify-center min-h-[250px] bg-white/10 dark:bg-zinc-900/10 backdrop-blur-sm">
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
                className="rounded-3xl border border-slate-200/50 dark:border-zinc-800/50 bg-white/50 dark:bg-zinc-900/40 p-6 md:p-8 backdrop-blur-3xl shadow-xl relative overflow-hidden transition-all duration-300 hover:shadow-2xl flex flex-col gap-6"
              >
                {/* Header Block */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-200/50 dark:border-zinc-800/50 pb-5">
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
                      <p className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mt-1">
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
                    {app.matchScore && (
                      <div className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black tracking-wider border shadow-sm backdrop-blur-md uppercase",
                        app.matchScore >= 85
                          ? "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20 shadow-violet-500/5"
                          : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 shadow-blue-500/5"
                      )}>
                        <Sparkles className="h-3.5 w-3.5" />
                        {app.matchScore}% Synergy Match
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => handleMessage(candidate.id)}
                        variant="outline"
                        size="sm"
                        className="rounded-xl font-bold border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/20 dark:bg-indigo-950/20 hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs px-3 h-10 flex items-center gap-1.5 transition-all duration-200"
                      >
                        <MessageSquare className="h-4 w-4 text-indigo-500" />
                        Message
                      </Button>
                      <Button
                        onClick={() => handleAction(app.id, "reject")}
                        variant="outline"
                        size="sm"
                        className="rounded-xl font-bold border-rose-200 dark:border-rose-900/50 bg-rose-50/20 dark:bg-rose-950/20 hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs px-3 h-10 flex items-center gap-1.5 transition-all duration-200"
                      >
                        <X className="h-4 w-4 text-rose-500" />
                        Decline
                      </Button>
                      <Button
                        onClick={() => handleAction(app.id, "shortlist")}
                        size="sm"
                        className="rounded-xl font-bold bg-violet-600 hover:bg-violet-700 text-white text-xs px-4 h-10 flex items-center gap-1.5 shadow-md shadow-violet-500/20 transition-all duration-200 hover:-translate-y-0.5"
                      >
                        <Check className="h-4 w-4 text-white" />
                        Approve
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Telemetry Stats Strip */}
                <div className="flex flex-wrap items-center gap-2 bg-slate-500/[0.03] dark:bg-zinc-950/40 p-3 rounded-2xl border border-slate-200/40 dark:border-zinc-800/40">
                  {app.buildStreak > 0 ? (
                    <div className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-700 dark:text-amber-400 px-3 py-1 rounded-xl text-xs font-bold border border-amber-500/20">
                      <Flame className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                      {app.buildStreak}d streak
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 bg-slate-500/5 text-slate-500 dark:text-zinc-500 px-3 py-1 rounded-xl text-xs font-bold border border-slate-200/20">
                      <Flame className="h-3.5 w-3.5 text-slate-400" />
                      No streak
                    </div>
                  )}
                  {app.launchesCount > 0 && (
                    <div className="inline-flex items-center gap-1.5 bg-sky-500/10 text-sky-700 dark:text-sky-400 px-3 py-1 rounded-xl text-xs font-bold border border-sky-500/20">
                      <Rocket className="h-3.5 w-3.5 text-sky-500" />
                      {app.launchesCount} launch{app.launchesCount > 1 ? "es" : ""}
                    </div>
                  )}
                  {app.openSourcePoints > 0 && (
                    <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-3 py-1 rounded-xl text-xs font-bold border border-emerald-500/20">
                      <Terminal className="h-3.5 w-3.5 text-emerald-500" />
                      {app.openSourcePoints} OS points
                    </div>
                  )}
                  
                  {app.applicantTags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 ml-auto items-center">
                      {app.applicantTags.slice(0, 4).map((t: string) => (
                        <span 
                          key={t} 
                          className="bg-slate-500/5 dark:bg-zinc-800/40 text-slate-600 dark:text-zinc-400 px-2.5 py-1 rounded-lg text-[10px] border border-slate-200/50 dark:border-zinc-800/50 font-bold uppercase tracking-wider"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Cover Letter */}
                {app.cover_letter && (
                  <div className="space-y-2">
                    <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500 flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" /> Pitch
                    </h5>
                    <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed font-semibold bg-slate-500/[0.01] dark:bg-zinc-900/20 p-4.5 rounded-2xl border border-slate-200/40 dark:border-zinc-800/40">
                      {app.cover_letter}
                    </p>
                  </div>
                )}

                {/* Questionnaire Answers */}
                {answers.length > 0 && (
                  <div className="space-y-4">
                    <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500 flex items-center gap-1.5">
                      <HelpCircle className="h-3.5 w-3.5" /> Screening Answers
                    </h5>
                    <div className="grid gap-3 bg-slate-500/[0.01] dark:bg-zinc-900/10 p-4.5 rounded-2xl border border-slate-200/30 dark:border-zinc-800/30">
                      {answers.map((ans: any, idx: number) => (
                        <div key={idx} className="space-y-1">
                          <p className="text-xs font-black text-slate-700 dark:text-zinc-300">
                            Q: {ans.question}
                          </p>
                          <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400 bg-white/40 dark:bg-black/10 p-2.5 rounded-xl border border-slate-200/35 dark:border-zinc-800/35">
                            {ans.answer}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottom Resume / Date */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200/50 dark:border-zinc-800/50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5" />
                    Applied {new Date(app.created_at).toLocaleDateString()}
                  </div>
                  {app.resume_url && (
                    <a
                      href={app.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                    >
                      View Resume
                      <ExternalLink className="h-3 w-3" />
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
