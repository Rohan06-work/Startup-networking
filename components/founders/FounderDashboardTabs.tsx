"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, Activity, Sparkles, Briefcase, Terminal, 
  ArrowUpRight, Award, Flame, Users, Calendar, HelpCircle, Code, Trophy, GitPullRequest 
} from "lucide-react";
import { SynergyWidget } from "./SynergyWidget";
import { CredibilityGauge } from "./CredibilityGauge";
import { MomentumGraph } from "@/components/dashboard/MomentumGraph";
import { Badge } from "@/components/shared/Badge";
import { formatDate } from "@/lib/utils/helpers";
import Link from "next/link";
import { ProfileBadges } from "./ProfileBadges";
import { EndorsementSection } from "./EndorsementSection";
import { PortfolioGallery } from "./PortfolioGallery";
import { ActivityTimeline } from "./ActivityTimeline";
import { ProfileAnalytics } from "./ProfileAnalytics";
import { EducationSection } from "./EducationSection";
import { ProfilePostComposer } from "./ProfilePostComposer";
import { ProofOfVelocityBento } from "./ProofOfVelocityBento";

interface FounderDashboardTabsProps {
  founder: any;
  startups: any[];
  isOwnProfile: boolean;
  scoreData: any;
  momentumDates: any[];
  matchResult: any;
  currentUserProfile: any;
  buildLogs: any[];
  bounties?: any[];
}

export function FounderDashboardTabs({
  founder,
  startups,
  isOwnProfile,
  scoreData,
  momentumDates,
  matchResult,
  currentUserProfile,
  buildLogs,
  bounties = []
}: FounderDashboardTabsProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "team" | "milestones" | "synergy" | "execution">("overview");

  interface TabItem {
    id: "overview" | "team" | "milestones" | "synergy" | "execution";
    label: string;
    icon: React.ComponentType<any>;
    badge?: string | number | undefined;
  }

  const TABS: TabItem[] = [
    { id: "overview", label: "Venture Overview", icon: FileText },
    { id: "team", label: "Team & Roles", icon: Users, badge: startups.length > 0 ? startups.length : undefined },
    { id: "milestones", label: "Badges & Milestones", icon: Award, badge: bounties.length > 0 ? bounties.length : undefined },
    { id: "synergy", label: "Synergy Fit", icon: Sparkles, badge: matchResult ? `${Math.round(matchResult.score * 100)}%` : undefined },
    { id: "execution", label: "Execution Logs", icon: Terminal, badge: buildLogs.length > 0 ? buildLogs.length : undefined },
  ];

  return (
    <div className="space-y-6">
      {/* Tab Navigation Menu */}
      <div className="flex overflow-x-auto custom-scrollbar sm:mx-0 sm:px-0 pb-px">
        <div className="flex items-center gap-1 min-w-max p-1 bg-muted/60 rounded-xl border border-border">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? "text-foreground bg-card border border-border shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive 
                      ? "bg-muted text-foreground"
                      : "bg-background/80 text-muted-foreground"
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Contents */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* OVERVIEW & VENTURE TAB */}
            {activeTab === "overview" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  {/* Pitch Deck Preview & One-Liner */}
                  <div className="rounded-2xl p-6 text-left relative overflow-hidden border border-border bg-card">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full border border-border">
                          Pitch Deck &amp; One-Liner
                        </span>
                        <h3 className="font-display font-bold text-lg text-foreground mt-2">
                          {founder.headline || founder.tagline || `${founder.full_name || founder.username}'s Venture Dossier`}
                        </h3>
                        <p className="text-xs text-muted-foreground font-medium mt-1">
                          Venture thesis and portfolio material linked by this builder.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {founder.portfolio_url ? (
                          <a
                            href={founder.portfolio_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-foreground text-background px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Open Pitch Deck
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 rounded-xl bg-muted text-muted-foreground px-3.5 py-2 text-xs font-semibold border border-border">
                            <FileText className="h-3.5 w-3.5" />
                            No deck linked
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* LinkedIn-style Direct Profile Post Composer */}
                  {isOwnProfile && (
                    <ProfilePostComposer
                      currentUserId={founder.id}
                      userName={founder.full_name || founder.username}
                      userAvatarUrl={founder.avatar_url}
                    />
                  )}

                  {/* Founder Narrative */}
                  <div className="premium-glass-card rounded-[2rem] p-6 text-left relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/[0.01] blur-xl rounded-full pointer-events-none" />
                    <h2 className="font-display font-black text-slate-900 dark:text-white text-lg mb-4">
                      Founder Narrative
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400 whitespace-pre-wrap font-semibold font-sans">
                      {founder.bio || "This builder has not documented a dynamic narrative yet."}
                    </p>
                  </div>

                  {/* Looking For */}
                  {founder.looking_for && founder.looking_for.length > 0 && (
                    <div className="premium-glass-card rounded-[2rem] p-6 text-left">
                      <h2 className="font-display font-black text-slate-950 dark:text-white text-base mb-4 flex items-center gap-2">
                        <span className="text-emerald-500">🎯</span> Looking For
                      </h2>
                      <div className="flex flex-wrap gap-2">
                        {founder.looking_for.map((item: string, i: number) => (
                          <Badge
                            key={i}
                            variant="outline"
                            className="px-3.5 py-1.5 bg-emerald-500/5 border-emerald-500/10 font-extrabold text-xs text-emerald-700 dark:bg-background/80 dark:border-white/5 dark:text-emerald-400 rounded-lg"
                          >
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Expertise Stack / Tools */}
                  {((founder.skills && founder.skills.length > 0) || (founder.tags && founder.tags.length > 0)) && (
                    <div className="premium-glass-card rounded-[2rem] p-6 text-left">
                      <h2 className="font-display font-black text-slate-950 dark:text-white text-base mb-4">
                        Expertise & Tools
                      </h2>
                      <div className="flex flex-wrap gap-2">
                        {founder.skills?.map((s: string, i: number) => (
                          <Badge
                            key={`skill-${i}`}
                            variant="outline"
                            className="px-3.5 py-1.5 bg-blue-500/5 border-blue-500/10 font-extrabold text-xs text-slate-700 dark:bg-background/80 dark:border-white/5 dark:text-zinc-300 rounded-lg"
                          >
                            {s}
                          </Badge>
                        ))}
                        {founder.tags?.map((t: any) => (
                          <Badge
                            key={`tag-${t.id || t.name}`}
                            variant="outline"
                            className="px-3.5 py-1.5 bg-blue-500/5 border-blue-500/10 font-extrabold text-xs text-slate-700 dark:bg-background/80 dark:border-white/5 dark:text-zinc-300 rounded-lg"
                          >
                            {t.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Product Portfolio */}
                  <PortfolioGallery userId={founder.id} currentUserId={currentUserProfile?.id || ""} />

                  {/* Skill Endorsements */}
                  <EndorsementSection userId={founder.id} currentUserId={currentUserProfile?.id || ""} skills={founder.skills || []} />

                  {/* Educational Qualifications */}
                  <EducationSection
                    initialEducation={Array.isArray(founder.education_history) ? founder.education_history : []}
                    isOwnProfile={isOwnProfile}
                  />
                </div>

                {/* Right Side: Quick Snapshot */}
                <div className="space-y-6">
                  <div className="premium-glass-card rounded-[2rem] p-6 text-left relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/[0.01] blur-md rounded-full pointer-events-none" />
                    <h3 className="font-display font-black text-muted-foreground dark:text-zinc-500 text-[10px] mb-4 uppercase tracking-widest">
                      Quick Snapshot
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-white/5">
                        <span className="text-xs text-slate-500 dark:text-zinc-500 font-semibold">Primary Role</span>
                        <span className="text-xs font-black uppercase text-indigo-500 dark:text-indigo-400 bg-indigo-500/5 px-2.5 py-1 rounded-full border border-indigo-500/20">
                          {founder.role ?? "founder"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-white/5">
                        <span className="text-xs text-slate-500 dark:text-zinc-500 font-semibold">Ventures Built</span>
                        <span className="text-sm font-black text-slate-800 dark:text-white">
                          {startups.length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <span className="text-xs text-slate-500 dark:text-zinc-500 font-semibold">Status</span>
                        <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                          founder.open_to_connect 
                            ? "bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" 
                            : "bg-slate-100 text-slate-500 border-slate-200 dark:bg-zinc-800 dark:border-white/5"
                        }`}>
                          {founder.open_to_connect ? "Active Catalyst" : "Stealth"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Languages block */}
                  {founder.languages && founder.languages.length > 0 && (
                    <div className="premium-glass-card rounded-[2rem] p-6 text-left">
                      <h3 className="font-display font-black text-slate-950 dark:text-white text-xs mb-3 uppercase tracking-widest text-muted-foreground dark:text-zinc-500">
                        Languages
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {founder.languages.map((lang: string, i: number) => (
                          <Badge
                            key={`lang-${i}`}
                            variant="secondary"
                            className="px-3.5 py-1.5 rounded-lg text-xs font-bold"
                          >
                            {lang}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* EXECUTION & STATS TAB */}
            {activeTab === "execution" && (
              <div className="space-y-6">
                <ProofOfVelocityBento
                  username={founder.username}
                  fullName={founder.full_name || founder.username}
                  trustScore={scoreData?.score ? Math.round(scoreData.score) : 0}
                  buildStreakDays={scoreData?.build_streak_days ?? 0}
                  totalCommitsLast90Days={scoreData?.github_commits_30d ?? 0}
                  skills={Array.isArray(founder.skills) ? founder.skills : []}
                  verificationStatus={founder.verification_status}
                  openToConnect={Boolean(founder.open_to_connect)}
                  pinnedProjects={(startups || []).slice(0, 2).map((s: any) => ({
                    title: s.name,
                    description: s.tagline || s.description || "",
                    liveUrl: s.website || null,
                    repoUrl: null,
                    stack: [s.industry, s.stage].filter(Boolean),
                  }))}
                  bountiesCompleted={bounties?.length || 0}
                />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-6 text-left">
                    <div className="relative z-10">
                      <MomentumGraph dates={momentumDates} />
                    </div>

                  {/* Verified Bounties Milestone Highlight */}
                  {bounties && bounties.length > 0 && (
                    <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.03] p-5">
                      <div className="flex items-center justify-between gap-4 mb-3">
                        <div className="flex items-center gap-2">
                          <GitPullRequest className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                            Verified Bounties Solved ({bounties.length})
                          </h4>
                        </div>
                        <Link
                          href="/dashboard/bounties"
                          className="text-[11px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                        >
                          Bounty Arena <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                      <div className="space-y-2">
                        {bounties.map((sub: any) => (
                          <div
                            key={sub.id}
                            className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-card/60 border border-slate-200/80 dark:border-zinc-800 text-xs"
                          >
                            <span className="font-bold text-foreground">
                              {sub.bounty?.title || "Engineering Bounty"}
                            </span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400 text-[10px] uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded-full">
                              {sub.bounty?.reward_amount
                                ? `${sub.bounty.reward_currency || "USD"} ${sub.bounty.reward_amount.toLocaleString()}`
                                : "Accepted"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dynamic Build Logs Timeline */}
                  <div className="space-y-4">
                    <h3 className="font-display text-lg font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
                      <Terminal className="h-5 w-5 text-blue-500" /> Recent Shipping Log
                    </h3>
                    {buildLogs.length > 0 ? (
                      <div className="space-y-4 relative before:absolute before:inset-y-0 before:left-6 before:w-[2px] before:bg-slate-200/60 dark:before:bg-zinc-800/80">
                        {buildLogs.map((log, idx) => (
                          <motion.div 
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            key={log.id} 
                            className="relative pl-12 group"
                          >
                            <div className="absolute left-4 top-4 h-4 w-4 rounded-full border-2 border-blue-500 bg-white dark:bg-zinc-950 z-10 transition-transform group-hover:scale-125" />
                            <div className="bg-card border border-border hover:border-foreground/20 rounded-2xl p-5 transition-colors">
                              <div className="flex items-center justify-between gap-3 mb-2">
                                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                                  🚀 Stage: {log.stage || 'MVP'}
                                </span>
                                <span className="text-[10px] font-bold text-muted-foreground">
                                  {formatDate(log.created_at)}
                                </span>
                              </div>
                              <h4 className="font-bold text-foreground text-sm">{log.title}</h4>
                              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{log.body}</p>
                              {log.metric_name && (
                                <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-xs font-black text-emerald-600 dark:text-emerald-400">
                                  <Flame className="h-3.5 w-3.5" />
                                  <span>{log.metric_name}: <span className="font-extrabold">{log.metric_value}</span></span>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-card rounded-2xl p-12 text-center border border-dashed border-border">
                        <Code className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                        <p className="text-sm font-bold text-foreground">No public execution logs recorded</p>
                        <p className="text-xs text-muted-foreground mt-1">This founder has not shipped or published code milestones yet.</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  <CredibilityGauge scoreData={scoreData} />
                  <ProfileBadges userId={founder.id} />
                  <ActivityTimeline userId={founder.id} />
                  {isOwnProfile && <ProfileAnalytics userId={founder.id} />}
                </div>
              </div>
            </div>
            )}

            {/* SYNERGY MATCH TAB */}
            {activeTab === "synergy" && (
              <div className="max-w-2xl mx-auto">
                {matchResult && currentUserProfile ? (
                  <SynergyWidget
                    score={matchResult.score}
                    reasons={matchResult.reasons}
                    userRole={currentUserProfile.role}
                    otherRole={founder.role}
                    userTags={currentUserProfile.tags?.map((t: any) => t.name) || []}
                    otherTags={founder.tags?.map((t: any) => t.name) || []}
                    userLocation={currentUserProfile.location}
                    otherLocation={founder.location}
                    otherOpenToConnect={founder.open_to_connect}
                  />
                ) : (
                  <div className="bg-card rounded-2xl p-12 text-center border border-border">
                    <Sparkles className="h-10 w-10 text-amber-500 mx-auto mb-3 animate-pulse" />
                    <p className="text-sm font-bold text-foreground">Synergy Analyzer Locked</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {isOwnProfile 
                        ? "This is your own profile. View other founders to see automated partnership synergy scores!"
                        : "Please complete your tags or sign in to calculate talent compatibility."}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TEAM & ROLES TAB */}
            {activeTab === "team" && (
              <div className="max-w-4xl mx-auto space-y-6 text-left">
                {/* Active startups & Open Roles */}
                <div>
                  <h3 className="font-display text-lg font-black text-foreground mb-4 flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-indigo-500" /> Active Ventures &amp; Key Requisitions
                  </h3>
                  {startups.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {startups.map((startup: any) => (
                        <div
                          key={startup.id}
                          className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-foreground/20 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <h4 className="font-black text-foreground text-base">
                                {startup.name}
                              </h4>
                              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                                {startup.stage || "Pre-Seed"}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground font-medium mt-1 line-clamp-2">
                              {startup.tagline || startup.description || "Active venture in building phase."}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.08] flex items-center justify-between">
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                              Open Roles: {startup.open_jobs_count || 1} available
                            </span>
                            <Link
                              href={`/dashboard/startups/${startup.id}`}
                              className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 inline-flex items-center gap-1"
                            >
                              View Team Room
                              <ArrowUpRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-card rounded-2xl p-8 text-center border border-dashed border-border">
                      <p className="text-xs font-bold text-muted-foreground">No active ventures registered</p>
                    </div>
                  )}
                </div>

                {/* Educational and Professional Credentials */}
                <div className="border-t border-border/60 pt-6">
                  <EducationSection
                    initialEducation={Array.isArray(founder.education_history) ? founder.education_history : []}
                    isOwnProfile={isOwnProfile}
                  />
                </div>

                {/* Historical startups */}
                {founder.previous_startups && founder.previous_startups.length > 0 && (
                  <div className="border-t border-border/60 pt-6">
                    <h3 className="font-display text-lg font-black text-foreground mb-4 flex items-center gap-2">
                      <Award className="h-5 w-5 text-muted-foreground" /> Historical Ventures
                    </h3>
                    <div className="flex flex-col gap-3">
                      {founder.previous_startups.map((prev: string, i: number) => (
                        <div key={i} className="flex items-center gap-3 text-sm font-semibold text-foreground">
                          <div className="w-2 h-2 rounded-full bg-blue-500/70" />
                          {prev}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* BADGES & MILESTONES TAB */}
            {activeTab === "milestones" && (
              <div className="max-w-4xl mx-auto space-y-6 text-left">
                {founder.verification_status === "trusted" && (
                  <div className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
                        <Trophy className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-foreground">Verified Ecosystem Builder</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">Identity and execution signals verified on StartupSync.</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Proof-of-Execution Bounties */}
                <div className="rounded-2xl border border-border bg-card p-6">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                        <GitPullRequest className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-foreground">Proof-of-Execution Bounties</h4>
                        <p className="text-xs text-muted-foreground">Solved engineering challenges and verified PR merges.</p>
                      </div>
                    </div>
                    <Link
                      href="/dashboard/bounties"
                      className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Bounty Arena <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>

                  {bounties && bounties.length > 0 ? (
                    <div className="space-y-3">
                      {bounties.map((sub: any) => (
                        <div
                          key={sub.id}
                          className="flex items-center justify-between p-4 rounded-xl bg-slate-50/80 dark:bg-card/60 border border-slate-200/60 dark:border-border/80"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-black text-xs">
                              PR
                            </div>
                            <div>
                              <span className="font-bold text-foreground text-xs block">
                                {sub.bounty?.title || "Engineering Bounty Solved"}
                              </span>
                              <span className="text-[11px] text-muted-foreground">
                                Verified Pull Request • Earned ${sub.bounty?.reward_amount || 500}
                              </span>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            +250 XP
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-200 dark:border-zinc-800 p-6 text-center bg-slate-50/40 dark:bg-card/20">
                      <p className="text-xs text-muted-foreground font-semibold">
                        No public bounties completed yet. Claim and solve open codebase challenges to showcase proof-of-work.
                      </p>
                      <Link
                        href="/dashboard/bounties"
                        className="mt-3 inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        Explore Open Bounties
                      </Link>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <CredibilityGauge scoreData={scoreData} />
                  <ProfileBadges userId={founder.id} />
                </div>

                <EndorsementSection userId={founder.id} currentUserId={currentUserProfile?.id || ""} skills={founder.skills || []} />
                <ActivityTimeline userId={founder.id} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
