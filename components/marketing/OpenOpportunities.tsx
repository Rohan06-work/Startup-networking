"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Briefcase,
  Coins,
  MapPin,
  Percent,
  DollarSign,
  ShieldCheck,
  Zap,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/helpers";
import type { OpenJobItem, ActiveBountyItem } from "@/lib/queries/landing-queries";
import { useLandingCoordinator } from "@/components/marketing/LandingCoordinator";
import {
  formatCompensationBand,
  projectOpportunityPayout,
} from "@/lib/services/LandingExperienceService";

interface OpenOpportunitiesProps {
  jobs: OpenJobItem[];
  bounties: ActiveBountyItem[];
}

const EXIT_TARGETS = [
  { usdLabel: "$25M Exit", inrLabel: "₹207Cr Exit", valuation: 25_000_000 },
  { usdLabel: "$100M Exit", inrLabel: "₹830Cr Exit", valuation: 100_000_000 },
  { usdLabel: "$250M Exit", inrLabel: "₹2,075Cr Exit", valuation: 250_000_000 },
] as const;

export function OpenOpportunities({ jobs, bounties }: OpenOpportunitiesProps) {
  const { currency, setCurrency } = useLandingCoordinator();
  const [exitValuation, setExitValuation] = useState<number>(100_000_000);
  const [activeTab, setActiveTab] = useState<"all" | "jobs" | "bounties">("all");

  const showJobs = activeTab === "all" || activeTab === "jobs";
  const showBounties = activeTab === "all" || activeTab === "bounties";

  return (
    <section
      className="py-24 bg-slate-50/60 dark:bg-zinc-950/40 border-t border-slate-200/70 dark:border-zinc-800/70 relative scroll-mt-24"
      id="opportunities"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-200/80 dark:border-indigo-900/40 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-3 shadow-sm">
            <Briefcase className="h-3.5 w-3.5 text-indigo-500 animate-pulse" />
            Transparent Value Exchange
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
            High-equity roles &amp; funded bounties
          </h2>
          <p className="mt-4 text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
            Every listing discloses real salary bands, equity ranges, and modeled 4-year exit upside before you apply.
          </p>
        </div>

        {/* Coordinated Controls: Tab Filter + Exit Valuation Modeler + Currency */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/85 p-3 shadow-sm">
          <div className="flex items-center gap-1.5" role="group" aria-label="Opportunity category filter">
            {[
              { id: "all", label: `All (${jobs.length + bounties.length})` },
              { id: "jobs", label: `Equity Roles (${jobs.length})` },
              { id: "bounties", label: `Bounties (${bounties.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as "all" | "jobs" | "bounties")}
                aria-pressed={activeTab === tab.id}
                className={cn(
                  "rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors",
                  activeTab === tab.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
              Simulate Equity Payout at:
            </span>
            <div className="inline-flex rounded-xl border border-border/70 bg-muted/40 p-0.5">
              {EXIT_TARGETS.map((t) => (
                <button
                  key={t.valuation}
                  type="button"
                  onClick={() => setExitValuation(t.valuation)}
                  aria-pressed={exitValuation === t.valuation}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors",
                    exitValuation === t.valuation
                      ? "bg-background text-emerald-600 dark:text-emerald-400 shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {currency === "INR" ? t.inrLabel : t.usdLabel}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-xl border border-border/70 bg-muted/40 p-0.5">
              {(["USD", "INR"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  aria-pressed={currency === code}
                  className={cn(
                    "rounded-lg px-2 py-1 text-[11px] font-black transition-colors",
                    currency === code
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={cn("grid grid-cols-1 gap-8", activeTab === "all" && "lg:grid-cols-2")}>
          {/* Column 1: Open Startup Jobs */}
          {showJobs && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-card p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200/60 dark:border-blue-800/40 shadow-sm">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                        Founding &amp; Core Roles
                        <span className="h-2 w-2 rounded-full bg-blue-500 animate-ping" />
                      </h3>
                      <p className="text-xs text-muted-foreground font-medium">
                        Full-time &amp; equity-heavy positions directly from founders
                      </p>
                    </div>
                  </div>

                  <Button asChild variant="ghost" size="sm" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700">
                    <Link href="/jobs">All Jobs &rarr;</Link>
                  </Button>
                </div>

                {jobs.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground text-sm">
                    <Briefcase className="h-8 w-8 mx-auto text-slate-300 dark:text-zinc-700 mb-2" />
                    <p>No open roles posted right now.</p>
                    <Button asChild variant="link" className="text-xs text-blue-600 font-bold mt-1">
                      <Link href="/dashboard/jobs/new">Post the first role</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {jobs.map((job) => {
                      const exitProjection = projectOpportunityPayout(
                        job.equityMin,
                        job.equityMax,
                        exitValuation,
                        currency,
                      );
                      return (
                        <Link
                          key={job.id}
                          href={`/jobs/${job.id}`}
                          className="group block p-4 rounded-2xl border border-slate-200/70 dark:border-zinc-800/80 bg-background/80 hover:border-blue-500/40 hover:shadow-lg transition-all"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                {job.title}
                              </h4>
                              <div className="text-xs font-semibold text-muted-foreground mt-0.5 flex items-center gap-1.5">
                                <span className="text-slate-800 dark:text-zinc-200 font-bold">
                                  {job.startupName}
                                </span>
                                {job.startupStage && <span>• {job.startupStage}</span>}
                              </div>
                            </div>

                            {job.isRemote && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/60 shadow-sm shrink-0">
                                Remote
                              </span>
                            )}
                          </div>

                          <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-zinc-400 font-medium">
                            <span className="inline-flex items-center gap-1 font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-1 rounded-lg">
                              <DollarSign className="h-3.5 w-3.5 text-emerald-500" />
                              {formatCompensationBand(job.salaryMin, job.salaryMax, currency)}
                            </span>

                            {(job.equityMin || job.equityMax) && (
                              <span className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-300 font-black bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-lg border border-indigo-200/50 dark:border-indigo-800/40">
                                <Percent className="h-3.5 w-3.5 text-indigo-500" />
                                {job.equityMin && job.equityMax
                                  ? `${job.equityMin}% – ${job.equityMax}%`
                                  : `${job.equityMin || job.equityMax}%`}{" "}
                                Equity
                              </span>
                            )}

                            {exitProjection && (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-bold bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-lg border border-emerald-200/50 dark:border-emerald-800/40">
                                ~{exitProjection.formattedPayout} modeled upside
                              </span>
                            )}

                            {job.location && (
                              <span className="inline-flex items-center gap-1 text-muted-foreground text-[11px]">
                                <MapPin className="h-3 w-3" />
                                {job.location}
                              </span>
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-500" />
                  20% future-round dilution modeled automatically
                </span>
                <Button asChild size="sm" variant="outline" className="rounded-full text-xs font-bold">
                  <Link href="/jobs">Explore open roles &rarr;</Link>
                </Button>
              </div>
            </motion.div>
          )}

          {/* Column 2: Active Developer Bounties */}
          {showBounties && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-card p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200/60 dark:border-emerald-800/40 shadow-sm">
                      <Coins className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                        Milestone Engineering Bounties
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                      </h3>
                      <p className="text-xs text-muted-foreground font-medium">
                        Get paid for merged pull requests &amp; scoped architecture tasks
                      </p>
                    </div>
                  </div>

                  <Button asChild variant="ghost" size="sm" className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700">
                    <Link href="/dashboard/bounties">All Bounties &rarr;</Link>
                  </Button>
                </div>

                {bounties.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground text-sm">
                    <Coins className="h-8 w-8 mx-auto text-slate-300 dark:text-zinc-700 mb-2" />
                    <p>No active bounties right now.</p>
                    <Button asChild variant="link" className="text-xs text-emerald-600 font-bold mt-1">
                      <Link href="/startups">View startups looking for builders</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {bounties.map((bounty) => {
                      const symbol = bounty.rewardCurrency === "INR" ? "₹" : "$";
                      return (
                        <Link
                          key={bounty.id}
                          href="/dashboard/bounties"
                          className="group block p-4 rounded-2xl border border-slate-200/70 dark:border-zinc-800/80 bg-background/80 hover:border-emerald-500/40 hover:shadow-lg transition-all"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                                {bounty.title}
                              </h4>
                              <div className="text-xs font-semibold text-muted-foreground mt-0.5">
                                Posted by{" "}
                                <span className="text-slate-800 dark:text-zinc-200 font-bold">
                                  {bounty.startupName}
                                </span>
                              </div>
                            </div>

                            <div className="text-right shrink-0 bg-emerald-50/80 dark:bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-200/60 dark:border-emerald-800/40">
                              <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 block">
                                {symbol}
                                {bounty.rewardAmount.toLocaleString()}
                              </span>
                              <span className="text-[9px] block text-emerald-700 dark:text-emerald-300 uppercase font-black">
                                {bounty.rewardCurrency} Reward
                              </span>
                            </div>
                          </div>

                          {bounty.skills && bounty.skills.length > 0 && (
                            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                              {bounty.skills.slice(0, 3).map((skill) => (
                                <span
                                  key={skill}
                                  className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200/50 dark:border-zinc-700"
                                >
                                  {skill}
                                </span>
                              ))}
                              {bounty.skills.length > 3 && (
                                <span className="text-[10px] text-muted-foreground font-semibold">
                                  +{bounty.skills.length - 3} more
                                </span>
                              )}
                            </div>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5 text-emerald-500" />
                  Milestone payout settled directly on approval
                </span>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="rounded-full text-xs font-bold text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                >
                  <Link href="/dashboard/bounties">Claim bounties &rarr;</Link>
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
