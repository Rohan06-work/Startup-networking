"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, Activity, Sparkles, Briefcase, Terminal, 
  ArrowUpRight, Award, Flame, Users, Calendar, HelpCircle, Code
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

interface FounderDashboardTabsProps {
  founder: any;
  startups: any[];
  isOwnProfile: boolean;
  scoreData: any;
  momentumDates: any[];
  matchResult: any;
  currentUserProfile: any;
  buildLogs: any[];
}

export function FounderDashboardTabs({
  founder,
  startups,
  isOwnProfile,
  scoreData,
  momentumDates,
  matchResult,
  currentUserProfile,
  buildLogs
}: FounderDashboardTabsProps) {
  const [activeTab, setActiveTab] = useState<"narrative" | "execution" | "synergy" | "ventures">("narrative");

  interface TabItem {
    id: "narrative" | "execution" | "synergy" | "ventures";
    label: string;
    icon: React.ComponentType<any>;
    badge?: string | number | undefined;
  }

  const TABS: TabItem[] = [
    { id: "narrative", label: "Narrative & Stack", icon: FileText },
    { id: "execution", label: "Execution & Stats", icon: Terminal, badge: buildLogs.length > 0 ? buildLogs.length : undefined },
    { id: "synergy", label: "Synergy Fit", icon: Sparkles, badge: matchResult ? `${Math.round(matchResult.score * 100)}%` : undefined },
    { id: "ventures", label: "Ventures", icon: Briefcase, badge: startups.length > 0 ? startups.length : undefined },
  ];

  return (
    <div className="space-y-6">
      {/* Tab Navigation Menu */}
      <div className="flex overflow-x-auto custom-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 border-b border-slate-200/50 dark:border-zinc-800/80 pb-px">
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
                    layoutId="activeFounderTabGlow"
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
            {/* OVERVIEW & NARRATIVE TAB */}
            {activeTab === "narrative" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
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
                            className="px-3.5 py-1.5 bg-emerald-500/5 border-emerald-500/10 font-extrabold text-xs text-emerald-700 dark:bg-zinc-950/20 dark:border-white/5 dark:text-emerald-400 rounded-lg"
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
                            className="px-3.5 py-1.5 bg-blue-500/5 border-blue-500/10 font-extrabold text-xs text-slate-700 dark:bg-zinc-950/20 dark:border-white/5 dark:text-zinc-300 rounded-lg"
                          >
                            {s}
                          </Badge>
                        ))}
                        {founder.tags?.map((t: any) => (
                          <Badge
                            key={`tag-${t.id || t.name}`}
                            variant="outline"
                            className="px-3.5 py-1.5 bg-blue-500/5 border-blue-500/10 font-extrabold text-xs text-slate-700 dark:bg-zinc-950/20 dark:border-white/5 dark:text-zinc-300 rounded-lg"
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
                    <h3 className="font-display font-black text-slate-400 dark:text-zinc-500 text-[10px] mb-4 uppercase tracking-widest">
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
                      <h3 className="font-display font-black text-slate-950 dark:text-white text-xs mb-3 uppercase tracking-widest text-slate-400 dark:text-zinc-500">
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
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6 text-left">
                  <div className="relative z-10">
                    <MomentumGraph dates={momentumDates} />
                  </div>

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
                            <div className="premium-glass-card rounded-2xl p-5 shadow-sm">
                              <div className="flex items-center justify-between gap-3 mb-2">
                                <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">
                                  🚀 Stage: {log.stage || 'MVP'}
                                </span>
                                <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500">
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
                        <Code className="h-10 w-10 text-slate-300 dark:text-zinc-600 mx-auto mb-3" />
                        <p className="text-sm font-bold text-slate-500 dark:text-zinc-400">No public execution logs recorded</p>
                        <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">This founder has not shipped or published code milestones yet.</p>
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
                  <div className="premium-glass-card rounded-[2rem] p-12 text-center">
                    <Sparkles className="h-10 w-10 text-slate-300 dark:text-zinc-600 mx-auto mb-3 animate-pulse" />
                    <p className="text-sm font-bold text-slate-500 dark:text-zinc-400">Synergy Analyzer Locked</p>
                    <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                      {isOwnProfile 
                        ? "This is your own profile. View other founders to see automated partnership synergy scores!"
                        : "Please complete your tags or sign in to calculate talent compatibility."}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* VENTURES TAB */}
            {activeTab === "ventures" && (
              <div className="max-w-4xl mx-auto space-y-6 text-left">
                {/* Active startups */}
                <div>
                  <h3 className="font-display text-lg font-black text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-indigo-500" /> Active Ventures
                  </h3>
                  {startups.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {startups.map((startup: any) => (
                        <Link
                          key={startup.id}
                          href={`/dashboard/startups/${startup.id}`}
                          className="group relative overflow-hidden rounded-2xl border border-slate-200/50 bg-white/40 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/25 hover:bg-white dark:border-white/5 dark:bg-zinc-950/20"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-black text-slate-900 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                                {startup.name}
                              </h4>
                              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500 mt-1.5 font-display">
                                {startup.stage || "Pre-Seed"} stage
                              </p>
                            </div>
                            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-blue-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="premium-glass-card rounded-[2rem] p-8 text-center border border-dashed border-slate-200 dark:border-zinc-800">
                      <p className="text-xs font-bold text-slate-500 dark:text-zinc-500">No active ventures registered</p>
                    </div>
                  )}
                </div>

                {/* Previous startups */}
                {founder.previous_startups && founder.previous_startups.length > 0 && (
                  <div className="border-t border-slate-200/50 dark:border-zinc-800/80 pt-6">
                    <h3 className="font-display text-lg font-black text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                      <Award className="h-5 w-5 text-slate-400" /> Historical Ventures
                    </h3>
                    <div className="flex flex-col gap-3">
                      {founder.previous_startups.map((prev: string, i: number) => (
                        <div key={i} className="flex items-center gap-3 text-sm font-semibold text-slate-650 dark:text-zinc-300">
                          <div className="w-2 h-2 rounded-full bg-blue-500/50" />
                          {prev}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
