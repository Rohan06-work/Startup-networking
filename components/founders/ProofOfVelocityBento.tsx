"use client";

import React from "react";
import {
  Flame,
  ExternalLink,
  ShieldCheck,
  Code2,
  Globe,
  CheckCircle2,
} from "lucide-react";

interface ProofOfVelocityBentoProps {
  username: string;
  fullName: string;
  trustScore?: number;
  buildStreakDays?: number;
  totalCommitsLast90Days?: number;
  skills?: string[];
  verificationStatus?: string | null;
  openToConnect?: boolean;
  pinnedProjects?: {
    title: string;
    description: string;
    liveUrl?: string | null;
    repoUrl?: string | null;
    stack: string[];
  }[];
  bountiesCompleted?: number;
}

export function ProofOfVelocityBento({
  trustScore = 0,
  buildStreakDays = 0,
  totalCommitsLast90Days = 0,
  skills = [],
  verificationStatus = null,
  openToConnect = false,
  pinnedProjects = [],
  bountiesCompleted = 0,
}: ProofOfVelocityBentoProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-muted border border-border text-muted-foreground mb-1.5">
            Verified Execution Telemetry
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
            Proof of Execution
          </h2>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card border border-border text-foreground">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          <span className="text-xs font-bold tabular-nums">{trustScore}</span>
          <span className="text-[10px] font-semibold text-muted-foreground">/ 100 Score</span>
        </div>
      </div>

      {/* Real Telemetry Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 rounded-2xl border border-border bg-card p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-muted text-foreground border border-border flex items-center justify-center">
                  <Code2 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Build &amp; Shipping Activity</h3>
                  <p className="text-[11px] text-muted-foreground font-medium">Recorded platform telemetry</p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-muted text-foreground border border-border">
                <Flame className="h-3 w-3 text-amber-500" />
                {buildStreakDays}d Streak
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3.5 rounded-xl bg-background/60 border border-border">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">30-Day Commits</span>
                <p className="text-2xl font-bold tabular-nums text-foreground mt-0.5">{totalCommitsLast90Days}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-background/60 border border-border">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Bounties Solved</span>
                <p className="text-2xl font-bold tabular-nums text-foreground mt-0.5">{bountiesCompleted}</p>
              </div>
            </div>

            {skills.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground mb-2">Declared Stack &amp; Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {skills.slice(0, 8).map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-lg border border-border bg-background/60 text-[11px] font-semibold text-foreground"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Account Status Card */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-8 w-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground">Network Standing</h3>
                <p className="text-[11px] text-muted-foreground font-medium">Account verification state</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-background/60 border border-border">
                <span className="text-muted-foreground font-medium">Verification</span>
                <span className="font-bold text-foreground capitalize">
                  {verificationStatus || "Standard"}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-background/60 border border-border">
                <span className="text-muted-foreground font-medium">Availability</span>
                <span className="font-bold text-foreground">
                  {openToConnect ? "Open to Connect" : "Focused"}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-border flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            Derived strictly from live records
          </div>
        </div>
      </div>

      {/* Real Pinned Ventures / Projects if present */}
      {pinnedProjects.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pinnedProjects.map((proj) => (
            <div key={proj.title} className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <h4 className="font-bold text-sm text-foreground">{proj.title}</h4>
                </div>
                {proj.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-3">
                    {proj.description}
                  </p>
                )}
                {proj.stack.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {proj.stack.map((tech) => (
                      <span key={tech} className="px-2 py-0.5 rounded text-[10px] font-semibold bg-muted text-foreground">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {(proj.liveUrl || proj.repoUrl) && (
                <div className="flex items-center gap-3 pt-2 border-t border-border text-xs font-semibold">
                  {proj.liveUrl && (
                    <a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                    >
                      <ExternalLink className="h-3 w-3" /> Visit
                    </a>
                  )}
                  {proj.repoUrl && (
                    <a
                      href={proj.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                    >
                      <Code2 className="h-3 w-3" /> Code
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
