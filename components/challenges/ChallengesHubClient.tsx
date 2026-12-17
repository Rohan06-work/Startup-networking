"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Trophy,
  Target,
  Award,
  Calendar,
  Users,
  ChevronLeft,
  ChevronRight,
  Zap,
  Search,
  Filter,
  Flame,
  Briefcase,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building,
  Video,
  FileText,
  X,
  ExternalLink
} from "lucide-react";
import { MultiRoundChallengeCard, ChallengeRoundStep } from "@/components/cards/MultiRoundChallengeCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/helpers";

export interface ChallengeItem {
  id: string;
  title: string;
  organizationName: string;
  category: string;
  type: "ACCELERATOR" | "GRANT" | "HACK_SPRINT" | "BOUNTY";
  track: "AI_AGENTS" | "FULLSTACK" | "SYSTEMS" | "DESIGN" | "GROWTH";
  totalPrizeUsd: number;
  hasPpoGuarantee?: boolean;
  hasPpiGuarantee?: boolean;
  daysLeft: number;
  registeredCount: number;
  viewerHeatCount?: number;
  description: string;
  rounds: ChallengeRoundStep[];
}

export function ChallengesHubClient({
  dbChallenges = [],
  page = 1,
  hasNextPage = false,
  prevPage = null,
  nextPage = null,
}: {
  dbChallenges?: any[];
  page?: number;
  hasNextPage?: boolean;
  prevPage?: number | null;
  nextPage?: number | null;
}) {
  const [activeTab, setActiveTab] = useState<"ALL" | "ACCELERATOR" | "GRANT" | "HACK_SPRINT" | "BOUNTY">("ALL");
  const [selectedTrack, setSelectedTrack] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChallengeForApply, setSelectedChallengeForApply] = useState<ChallengeItem | null>(null);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  // Form states for application modal
  const [startupName, setStartupName] = useState("");
  const [pitchDeckUrl, setPitchDeckUrl] = useState("");
  const [demoVideoUrl, setDemoVideoUrl] = useState("");
  const [oneLiner, setOneLiner] = useState("");

  // Build exclusively from real database challenges
  const allOpportunities = useMemo(() => {
    const formattedDb: ChallengeItem[] = dbChallenges.map((c: any) => ({
      id: c.id,
      title: c.title,
      organizationName: c.organization_name || "StartupSync Community",
      category: c.category || "Sprint Challenge",
      type: (c.category?.toLowerCase().includes("grant") ? "GRANT" : c.category?.toLowerCase().includes("bounty") ? "BOUNTY" : "HACK_SPRINT") as any,
      track: c.track || "AI_AGENTS",
      totalPrizeUsd: typeof c.reward_amount === "number" ? c.reward_amount : 0,
      hasPpoGuarantee: Boolean(c.has_ppo_guarantee),
      hasPpiGuarantee: Boolean(c.has_ppi_guarantee),
      daysLeft: c.ends_at
        ? Math.max(0, Math.ceil((new Date(c.ends_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
        : 0,
      registeredCount: c.entries?.[0]?.count || 0,
      viewerHeatCount: 0,
      description: c.description || "Active builder opportunity and milestone assessment.",
      rounds: Array.isArray(c.rounds) ? c.rounds : [],
    }));

    return formattedDb;
  }, [dbChallenges]);

  const filteredOpportunities = useMemo(() => {
    return allOpportunities.filter((item) => {
      const matchesTab = activeTab === "ALL" || item.type === activeTab;
      const matchesTrack = selectedTrack === "ALL" || item.track === selectedTrack;
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.organizationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesTrack && matchesSearch;
    });
  }, [allOpportunities, activeTab, selectedTrack, searchQuery]);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setApplicationSubmitted(true);
    setTimeout(() => {
      setSelectedChallengeForApply(null);
      setApplicationSubmitted(false);
      setStartupName("");
      setPitchDeckUrl("");
      setDemoVideoUrl("");
      setOneLiner("");
    }, 2500);
  };

  return (
    <div className="space-y-8 text-left">
      {/* ── Category Segmented Filter Bar (Unstop Pattern) ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: "ALL", label: "All Opportunities", count: allOpportunities.length },
            { id: "ACCELERATOR", label: "Accelerators & Cohorts", count: allOpportunities.filter(i => i.type === "ACCELERATOR").length },
            { id: "GRANT", label: "Non-Dilutive Grants", count: allOpportunities.filter(i => i.type === "GRANT").length },
            { id: "HACK_SPRINT", label: "Hack Sprints", count: allOpportunities.filter(i => i.type === "HACK_SPRINT").length },
            { id: "BOUNTY", label: "Bounty Arena", count: allOpportunities.filter(i => i.type === "BOUNTY").length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-2",
                activeTab === tab.id
                  ? "bg-muted dark:bg-zinc-900 border-border text-foreground font-black"
                  : "border-transparent bg-card text-muted-foreground hover:text-foreground hover:bg-muted/60"
              )}
            >
              <span>{tab.label}</span>
              <span className={cn(
                "px-1.5 py-0.5 rounded-md text-[9px] font-mono",
                activeTab === tab.id ? "bg-amber-500/20 text-amber-300" : "bg-white/[0.06] text-muted-foreground"
              )}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search grants, accelerators, tags..."
            className="w-full rounded-xl border border-border bg-background pl-9 pr-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-blue-500/50"
          />
        </div>
      </div>

      {/* ── Active Opportunities Grid ── */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
              Live Sprints &amp; Open Batches ({filteredOpportunities.length})
            </h2>
          </div>
          <span className="text-xs font-bold text-muted-foreground">
            Fast-track applications open
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {filteredOpportunities.map((opportunity) => (
            <MultiRoundChallengeCard
              key={opportunity.id}
              id={opportunity.id}
              title={opportunity.title}
              organizationName={opportunity.organizationName}
              track={opportunity.track}
              totalPrizeUsd={opportunity.totalPrizeUsd}
              hasPpoGuarantee={opportunity.hasPpoGuarantee}
              hasPpiGuarantee={opportunity.hasPpiGuarantee}
              daysLeft={opportunity.daysLeft}
              registeredCount={opportunity.registeredCount}
              viewerHeatCount={opportunity.viewerHeatCount}
              rounds={opportunity.rounds}
              onRegisterClick={() => setSelectedChallengeForApply(opportunity)}
            />
          ))}
        </div>

        {filteredOpportunities.length === 0 && (
          <div className="rounded-3xl border border-border bg-card p-12 text-center flex flex-col items-center justify-center space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-muted border border-border flex items-center justify-center text-amber-500">
              <Trophy className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-black text-foreground">No matching opportunities found</h3>
            <p className="text-xs text-muted-foreground max-w-sm">
              Try adjusting your search query or selecting a different opportunity category tab.
            </p>
          </div>
        )}
      </div>

      {/* ── Multi-Step Application Modal ── */}
      {selectedChallengeForApply && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
          <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl animate-scale-in text-left">
            <button
              onClick={() => setSelectedChallengeForApply(null)}
              className="absolute right-5 top-5 h-8 w-8 flex items-center justify-center rounded-xl bg-muted border border-border text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            {applicationSubmitted ? (
              <div className="py-8 text-center space-y-3 animate-fade-in">
                <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-black text-foreground font-display">
                  Application Enrolled Successfully!
                </h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Your submission has been queued into <strong>{selectedChallengeForApply.title}</strong>. Reviewer jury feedback will appear in your Dealflow Tracker.
                </p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-5">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      Round 1 Fast-Track
                    </span>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      Closing in {selectedChallengeForApply.daysLeft} days
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-foreground font-display">
                    Apply to {selectedChallengeForApply.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Submit your pitch deck and prototype demo for direct review by the {selectedChallengeForApply.organizationName}.
                  </p>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="text-[11px] font-black uppercase tracking-wider text-muted-foreground mb-1 block">
                      Venture / Startup Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={startupName}
                      onChange={(e) => setStartupName(e.target.value)}
                      placeholder="e.g. Nexus Protocol, Synapse AI"
                      className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-blue-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase tracking-wider text-muted-foreground mb-1 block">
                      One-Liner Mission Thesis *
                    </label>
                    <input
                      required
                      type="text"
                      value={oneLiner}
                      onChange={(e) => setOneLiner(e.target.value)}
                      placeholder="e.g. Sub-second agentic consensus for autonomous fintech workflows"
                      className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-blue-500/50"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-black uppercase tracking-wider text-muted-foreground mb-1 block flex items-center gap-1">
                        <FileText className="h-3 w-3 text-indigo-400" /> Pitch Deck URL *
                      </label>
                      <input
                        required
                        type="url"
                        value={pitchDeckUrl}
                        onChange={(e) => setPitchDeckUrl(e.target.value)}
                        placeholder="https://pitch.com/..."
                        className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-blue-500/50"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-black uppercase tracking-wider text-muted-foreground mb-1 block flex items-center gap-1">
                        <Video className="h-3 w-3 text-amber-400" /> 60s Demo Video
                      </label>
                      <input
                        type="url"
                        value={demoVideoUrl}
                        onChange={(e) => setDemoVideoUrl(e.target.value)}
                        placeholder="https://loom.com/..."
                        className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-blue-500/50"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3 border-t border-white/[0.08]">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedChallengeForApply(null)}
                    className="rounded-xl border-border bg-background text-xs font-bold hover:bg-muted"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-black font-extrabold text-xs px-5 py-2.5 shadow-md shadow-amber-500/20"
                  >
                    Submit Round 1 Application &rarr;
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
