"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Globe, MapPin, Users, Calendar, Briefcase, ExternalLink, Play, 
  Sparkles, Trophy, ArrowUpRight, BadgeCheck, FileText, Activity, 
  TrendingUp, Terminal, Code, Award, Link2, Share2, MessageSquare, Flame, Handshake
} from "lucide-react";
import { TractionRoadmap } from "./TractionRoadmap";
import { StartupSynergyWidget } from "./StartupSynergyWidget";
import { StartupMetricsGrid } from "./StartupMetricsGrid";
import { StartupPartnershipSection } from "./StartupPartnershipSection";
import { Avatar } from "@/components/shared/Avatar";
import { formatDate } from "@/lib/utils/helpers";
import Link from "next/link";
import Image from "next/image";

interface StartupDashboardTabsProps {
  startup: any;
  jobs: any[];
  milestones: any[];
  isOwner: boolean;
  matchResult: any;
  currentUserProfile: any;
  buildLogs: any[];
}

export function StartupDashboardTabs({
  startup,
  jobs,
  milestones,
  isOwner,
  matchResult,
  currentUserProfile,
  buildLogs
}: StartupDashboardTabsProps) {
  const [activeTab, setActiveTab] = useState<"about" | "execution" | "roadmap" | "synergy" | "jobs" | "partnerships">("about");
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);

  interface TabItem {
    id: "about" | "execution" | "roadmap" | "synergy" | "jobs" | "partnerships";
    label: string;
    icon: React.ComponentType<any>;
    badge?: string | number | undefined;
  }

  const TABS: TabItem[] = [
    { id: "about", label: "About & Pitch", icon: FileText },
    { id: "execution", label: "Execution Logs", icon: Terminal, badge: buildLogs.length > 0 ? buildLogs.length : undefined },
    { id: "roadmap", label: "Traction Roadmap", icon: Activity },
    { id: "synergy", label: "Venture Fit", icon: Sparkles, badge: matchResult ? `${Math.round(matchResult.score * 100)}%` : undefined },
    { id: "jobs", label: "Open Roles", icon: Briefcase, badge: jobs.length > 0 ? jobs.length : undefined },
    { id: "partnerships", label: "Partnerships", icon: Handshake },
  ];

  return (
    <div className="space-y-6">
      {/* Tab Navigation Menu */}
      <div className="flex overflow-x-auto custom-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 border-b border-slate-200/50 dark:border-border/80 pb-px">
        <div className="flex gap-1 min-w-max pb-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-black uppercase tracking-wider transition-all duration-300 ${
                  isActive
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeTabGlow"
                    className="absolute inset-0 bg-blue-500/5 dark:bg-blue-500/10 rounded-xl border border-blue-500/20 dark:border-blue-500/10 -z-10"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className={`ml-1 rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                    isActive 
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                      : "bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400"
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
            {/* ABOUT & PITCH TAB */}
            {activeTab === "about" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  {/* Financial & Traction Metrics Tiles */}
                  <StartupMetricsGrid
                    mrr={startup.mrr}
                    mau={startup.mau}
                    funding={startup.funding}
                    velocityScore={94}
                  />

                  {/* Interactive Demo Sandbox */}
                  <div className="premium-glass-card rounded-[2rem] p-6 relative overflow-hidden text-left">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/[0.02] blur-xl rounded-full pointer-events-none" />
                    <h2 className="font-display text-lg font-black text-slate-800 dark:text-white tracking-tight mb-4 flex items-center gap-2">
                      <Sparkles className="h-4.5 w-4.5 text-blue-500" /> Interactive Demo Sandbox
                    </h2>
                    
                    {!isPlayingDemo ? (
                      <div 
                        onClick={() => setIsPlayingDemo(true)}
                        className="relative aspect-video w-full rounded-2xl overflow-hidden bg-card dark:bg-zinc-950 border border-slate-200/50 dark:border-white/5 group cursor-pointer shadow-lg hover:shadow-xl transition-all duration-500"
                      >
                        <div className="absolute inset-0 bg-blue-900/5 dark:bg-blue-900/10 mix-blend-overlay group-hover:opacity-60 transition-opacity" />
                        <div className="absolute inset-0 flex items-center justify-center z-10">
                          <span className="absolute h-16 w-16 rounded-full bg-blue-500/20 opacity-75 animate-ping pointer-events-none" />
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-transform duration-300 group-hover:scale-110 active:scale-95">
                            <Play className="h-5 w-5 fill-current ml-0.5" />
                          </div>
                        </div>
                        <div className="absolute inset-0 flex flex-col justify-end p-5 bg-gradient-to-t from-black/80 via-black/30 to-transparent">
                          <p className="text-sm font-black text-white">60s Elevator Walkthrough</p>
                          <p className="text-xs text-zinc-300 font-semibold mt-1">Explore our core features, live sockets, and value proposition.</p>
                        </div>
                      </div>
                    ) : (
                      <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-slate-200/50 dark:border-white/5">
                        {/* Interactive Sandbox Embed Mock */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-card dark:bg-zinc-950">
                          <Terminal className="h-10 w-10 text-blue-500 animate-pulse mb-3" />
                          <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Live Sandbox Initializing...</h3>
                          <p className="text-xs text-zinc-400 mt-2 max-w-sm">Connecting socket stream and provisioning client dashboard variables.</p>
                          <button 
                            onClick={() => setIsPlayingDemo(false)}
                            className="mt-6 rounded-lg bg-card/80 dark:bg-zinc-900 px-4 py-2 text-xs font-black text-foreground hover:bg-zinc-800 border border-white/5 transition-all"
                          >
                            Return to Poster
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* About Section */}
                  {startup.description && (
                    <div className="premium-glass-card rounded-[2rem] p-6 text-left relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/[0.01] blur-2xl rounded-full pointer-events-none" />
                      <h2 className="font-display text-lg font-black text-slate-800 dark:text-white tracking-tight">Mission & Vision</h2>
                      <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-zinc-400 whitespace-pre-wrap font-semibold font-sans">
                        {startup.description}
                      </p>
                    </div>
                  )}
                </div>

                {/* Right Side Info Cards */}
                <div className="space-y-6">
                  {/* Active Founder block */}
                  <div className="premium-glass-card rounded-[2rem] p-6 text-left relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/[0.01] blur-md rounded-full pointer-events-none" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-zinc-500">Venture Owner</span>
                    <div className="mt-4 flex items-center gap-3">
                      <Avatar src={startup.owner?.avatar_url} name={startup.owner?.full_name} size="md" className="border-2 border-white/20 dark:border-white/10" />
                      <div>
                        <p className="font-black text-slate-800 dark:text-white text-sm">{startup.owner?.full_name}</p>
                        <Link 
                          href={`/dashboard/founders/${startup.owner?.username}`} 
                          className="text-xs font-bold text-blue-500 hover:text-blue-600 transition-colors mt-0.5 block"
                        >
                          @{startup.owner?.username}
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Metric highlights */}
                  <div className="premium-glass-card rounded-[2rem] p-6 text-left space-y-4">
                    <h3 className="font-display text-sm font-black text-slate-800 dark:text-white tracking-tight">Venture Stats</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-200/50 bg-slate-50/50 dark:border-zinc-800 dark:bg-card/30 p-3">
                        <Users className="h-4 w-4 text-indigo-500 mb-1" />
                        <p className="text-lg font-black text-slate-800 dark:text-white">{startup.team_size || 1}</p>
                        <p className="text-[10px] font-bold text-muted-foreground dark:text-zinc-500">TEAM MEMBERS</p>
                      </div>
                      <div className="rounded-xl border border-slate-200/50 bg-slate-50/50 dark:border-zinc-800 dark:bg-card/30 p-3">
                        <Briefcase className="h-4 w-4 text-blue-500 mb-1" />
                        <p className="text-lg font-black text-slate-800 dark:text-white">{jobs.length}</p>
                        <p className="text-[10px] font-bold text-muted-foreground dark:text-zinc-500">OPEN OPPORTUNITIES</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* EXECUTION LOGS TAB */}
            {activeTab === "execution" && (
              <div className="max-w-3xl mx-auto space-y-6 text-left">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
                      <Terminal className="h-5 w-5 text-blue-500" /> Proof of Execution Feed
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">Live, verified product builds and shipping velocity logged by this startup.</p>
                  </div>
                  {isOwner && (
                    <Link href="/dashboard/build-log">
                      <button className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 shadow-md transition-colors">
                        Log Milestone
                      </button>
                    </Link>
                  )}
                </div>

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
                        {/* Timeline dot */}
                        <div className="absolute left-4 top-4 h-4 w-4 rounded-full border-2 border-blue-500 bg-white dark:bg-zinc-950 z-10 transition-transform group-hover:scale-125" />

                        <div className="premium-glass-card rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
                          <div className="flex items-center justify-between gap-3 mb-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">
                              🚀 Stage: {log.stage || 'MVP'}
                            </span>
                            <span className="text-[10px] font-bold text-muted-foreground dark:text-zinc-500">
                              {formatDate(log.created_at)}
                            </span>
                          </div>
                          <h4 className="font-bold text-slate-800 dark:text-zinc-150 text-sm">{log.title}</h4>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 leading-relaxed">{log.body}</p>

                          {log.metric_name && (
                            <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20 px-2.5 py-1 text-xs font-black text-emerald-600 dark:text-emerald-400">
                              <Flame className="h-3.5 w-3.5" />
                              <span>{log.metric_name}: <span className="font-extrabold">{log.metric_value}</span></span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="premium-glass-card rounded-[2rem] p-12 text-center border border-dashed border-slate-200 dark:border-zinc-800">
                    <Code className="h-10 w-10 text-muted-foreground dark:text-zinc-600 mx-auto mb-3" />
                    <p className="text-sm font-bold text-slate-500 dark:text-zinc-400">No public execution logs recorded</p>
                    <p className="text-xs text-muted-foreground dark:text-zinc-500 mt-1">Check back later or invite the founder to publish milestones.</p>
                  </div>
                )}
              </div>
            )}

            {/* TRACTION ROADMAP TAB */}
            {activeTab === "roadmap" && (
              <TractionRoadmap
                startupId={startup.id}
                initialMilestones={milestones}
                isOwner={isOwner}
                currentStage={startup.stage}
              />
            )}

            {/* VENTURE FIT / SYNERGY TAB */}
            {activeTab === "synergy" && (
              <div className="max-w-2xl mx-auto">
                {matchResult && currentUserProfile ? (
                  <StartupSynergyWidget
                    score={matchResult.score}
                    reasons={matchResult.reasons}
                    userRole={currentUserProfile.role}
                    userTags={currentUserProfile.tags?.map((t: any) => t.name) || []}
                    startupTags={startup.tags?.map((t: any) => t.name) || []}
                    startupStage={startup.stage}
                    startupLocation="Remote"
                    userLocation={currentUserProfile.location}
                    openJobsCount={jobs.length}
                  />
                ) : (
                  <div className="premium-glass-card rounded-[2rem] p-12 text-center">
                    <Sparkles className="h-10 w-10 text-muted-foreground dark:text-zinc-600 mx-auto mb-3 animate-pulse" />
                    <p className="text-sm font-bold text-slate-500 dark:text-zinc-400">Unlock Venture Fit Matchmaking</p>
                    <p className="text-xs text-muted-foreground dark:text-zinc-500 mt-1">Please sign in or complete your profile tags to see real-time compatibility fit metrics.</p>
                  </div>
                )}
              </div>
            )}

            {/* OPEN ROLES TAB */}
            {activeTab === "jobs" && (
              <div className="max-w-2xl mx-auto space-y-4 text-left">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h2 className="font-display text-lg font-black text-slate-800 dark:text-white tracking-tight">Open Opportunities</h2>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">Explore job openings, contract opportunities, and core team positions.</p>
                  </div>
                </div>

                {jobs.length > 0 ? (
                  <div className="space-y-3">
                    {jobs.filter((j) => j.status === "open").map((job) => (
                      <Link 
                        key={job.id} 
                        href={`/dashboard/jobs/${job.id}`} 
                        className="group flex items-center justify-between rounded-2xl border border-slate-200/50 bg-white/40 p-5 hover:border-blue-500/20 hover:bg-white dark:border-zinc-800 dark:bg-card/30 dark:hover:bg-card/80 dark:bg-card/60 transition-all text-left shadow-sm"
                      >
                        <div>
                          <p className="font-black text-slate-800 dark:text-zinc-200 text-sm group-hover:text-blue-500 dark:group-hover:text-blue-600 dark:text-blue-400 transition-colors">
                            {job.title}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-zinc-500 font-bold mt-1.5 uppercase tracking-wider flex items-center gap-2">
                            <span className="rounded bg-slate-100 dark:bg-zinc-800 px-1.5 py-0.5">{job.type}</span>
                            <span>{job.is_remote ? "Remote" : job.location}</span>
                          </p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-blue-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[2rem] border border-dashed border-slate-200 dark:border-zinc-800 p-12 text-center bg-white/10 dark:bg-black/10">
                    <Briefcase className="h-10 w-10 text-muted-foreground dark:text-zinc-600 mx-auto mb-3" />
                    <p className="text-sm font-bold text-slate-500 dark:text-zinc-400">No active hiring openings</p>
                    <p className="text-xs text-muted-foreground dark:text-zinc-500 mt-1">This startup is currently fully staffed.</p>
                  </div>
                )}
              </div>
            )}

            {/* PARTNERSHIPS & NETWORK TAB */}
            {activeTab === "partnerships" && (
              <div className="max-w-4xl mx-auto space-y-6 text-left">
                <StartupPartnershipSection
                  startupId={startup.id}
                  startupName={startup.name}
                  isOwner={isOwner}
                  myStartups={isOwner ? [startup] : []}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
