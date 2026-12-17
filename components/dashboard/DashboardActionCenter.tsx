"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Rocket, Users, Clock, Check, X, FileText, 
  ExternalLink, Sparkles, Building, Briefcase, 
  Calendar, Flame, Trophy, ArrowRight
} from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { cn } from "@/lib/utils/helpers";
import { processApplicationAction } from "@/lib/actions/recruiting.actions";
import { toast } from "@/components/ui/use-toast";

interface ApplicantItem {
  id: string;
  name: string;
  avatarUrl?: string | null;
  role: string;
  matchScore: number;
  jobTitle: string;
  appliedDate: string;
}

interface AcceleratorRound {
  id: string;
  name: string;
  organization: string;
  grantPool: string;
  daysLeft: number;
  stageTag: string;
  status: "Open" | "In Review" | "Shortlisted" | "Live Round";
}

interface DashboardActionCenterProps {
  initialApplicants?: ApplicantItem[];
  initialRounds?: AcceleratorRound[];
  userRole?: string;
}

export function DashboardActionCenter({
  initialApplicants = [],
  initialRounds = [],
  userRole = "founder",
}: DashboardActionCenterProps) {
  const [activeTab, setActiveTab] = useState<"founder" | "reviewer">(
    initialApplicants.length > 0 ? "reviewer" : "founder",
  );
  const [triageStatus, setTriageStatus] = useState<Record<string, "shortlisted" | "passed" | "pitch_requested">>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const applicants = initialApplicants;
  const acceleratorRounds = initialRounds;

  const isUuid = (id: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

  const handleTriage = async (applicantId: string, action: "shortlisted" | "passed" | "pitch_requested") => {
    setTriageStatus((prev) => ({ ...prev, [applicantId]: action }));

    if (!isUuid(applicantId) || action === "pitch_requested") {
      toast({
        title:
          action === "shortlisted"
            ? "Candidate shortlisted"
            : action === "passed"
            ? "Candidate marked as passed"
            : "Pitch request queued",
      });
      return;
    }

    setBusyId(applicantId);
    try {
      const res = await processApplicationAction(
        applicantId,
        action === "shortlisted" ? "shortlist" : "reject",
      );
      if (res.error) throw new Error(res.error);
      toast({
        title: action === "shortlisted" ? "Shortlisted to Hiring Pipeline" : "Application passed",
      });
    } catch (err: any) {
      setTriageStatus((prev) => {
        const next = { ...prev };
        delete next[applicantId];
        return next;
      });
      toast({
        title: "Could not update application",
        description: err?.message || "Please try again from the Hiring Room.",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-7 shadow-sm text-left relative overflow-hidden">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/60">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
            Execution &amp; Triage
          </span>
          <h3 className="font-display font-black text-xl text-foreground mt-1.5 tracking-tight">
            Action Center &amp; Triage Pipeline
          </h3>
        </div>

        {/* Dual Tab Switcher */}
        <div className="flex items-center p-1 bg-muted rounded-xl border border-border shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("founder")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors",
              activeTab === "founder"
                ? "bg-background text-foreground shadow-sm border border-border"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Founder Dealflow
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("reviewer")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors",
              activeTab === "reviewer"
                ? "bg-background text-foreground shadow-sm border border-border"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Reviewer Triage
          </button>
        </div>
      </div>

      {/* Tab 1: Founder Dealflow & Accelerator Rounds */}
      {activeTab === "founder" && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              Active Challenges &amp; Milestones
            </h4>
            <Link
              href="/dashboard/challenges"
              className="text-[11px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              View challenges &rarr;
            </Link>
          </div>

          {acceleratorRounds.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/70 bg-card/40 p-6 text-center">
              <p className="text-xs font-bold text-foreground">No active cohorts or challenges published yet.</p>
              <p className="text-[11px] text-muted-foreground mt-1">
                Verified challenges and bounties created on the platform will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              {acceleratorRounds.map((round) => (
                <div
                  key={round.id}
                  className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-4.5 transition-all hover:border-primary/30 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={cn(
                        "px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border",
                        round.status === "Live Round" && "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
                        round.status === "Open" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
                        round.status === "Shortlisted" && "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20"
                      )}>
                        {round.status}
                      </span>
                      <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {round.daysLeft}d left
                      </span>
                    </div>

                    <h5 className="font-display font-black text-sm text-foreground leading-snug">
                      {round.name}
                    </h5>
                    <p className="text-[11px] text-muted-foreground font-medium mt-0.5">{round.organization}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {round.grantPool}
                    </span>
                    <Link
                      href="/dashboard/challenges"
                      className="h-7 px-2.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 transition-colors"
                    >
                      Apply
                      <ArrowRight className="h-2.5 w-2.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Reviewer & Investor Candidate Triage */}
      {activeTab === "reviewer" && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              Candidate Screening &amp; Pitch Requests
            </h4>
            <Link
              href="/dashboard/recruiting?tab=applications"
              className="text-[11px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Open Full Review Room &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {applicants.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/70 bg-card/40 p-6 text-center">
                <p className="text-xs font-bold text-foreground">No candidate applications to triage yet.</p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Real applicants from your open roles will appear here for one-click review.
                </p>
              </div>
            ) : applicants.map((applicant) => {
              const status = triageStatus[applicant.id];

              return (
                <div
                  key={applicant.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md transition-all hover:border-primary/30"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar src={applicant.avatarUrl} name={applicant.name} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h5 className="text-sm font-black text-foreground truncate">{applicant.name}</h5>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          <Sparkles className="h-2.5 w-2.5" />
                          {applicant.matchScore}% Synergy
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground font-medium truncate mt-0.5">
                        {applicant.role} • <span className="text-primary">{applicant.jobTitle}</span>
                      </p>
                    </div>
                  </div>

                  {/* Triage Action Chips */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {status ? (
                      <span className={cn(
                        "px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider border",
                        status === "shortlisted" && "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
                        status === "pitch_requested" && "bg-indigo-500/15 text-indigo-600 border-indigo-500/30",
                        status === "passed" && "bg-rose-500/15 text-rose-600 border-rose-500/30"
                      )}>
                        {status.replace("_", " ")}
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={busyId === applicant.id}
                          onClick={() => handleTriage(applicant.id, "pitch_requested")}
                          className="h-8 px-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 transition-colors disabled:opacity-50"
                        >
                          <FileText className="h-3 w-3" />
                          Request Pitch
                        </button>
                        <button
                          type="button"
                          disabled={busyId === applicant.id}
                          onClick={() => handleTriage(applicant.id, "passed")}
                          className="h-8 px-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 transition-colors disabled:opacity-50"
                        >
                          <X className="h-3 w-3" />
                          Pass
                        </button>
                        <button
                          type="button"
                          disabled={busyId === applicant.id}
                          onClick={() => handleTriage(applicant.id, "shortlisted")}
                          className="h-8 px-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-[10px] uppercase tracking-wider inline-flex items-center gap-1 shadow-xs transition-colors disabled:opacity-50"
                        >
                          <Check className="h-3 w-3 stroke-[2.5]" />
                          Shortlist
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
