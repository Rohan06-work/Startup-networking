"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import {
  Flame,
  Award,
  Sparkles,
  UserCheck,
  UserX,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  Briefcase,
  Terminal,
  Compass,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import {
  generateWeeklyIntroSuggestions,
  updateWeeklyIntroSuggestionStatus,
} from "@/lib/actions/growth.actions";

interface WeeklySuggestion {
  id: string;
  status: "new" | "contacted" | "dismissed";
  reason: string;
  target: {
    id: string;
    username: string;
    full_name: string;
  };
}

interface InsightsClientProps {
  kpis: {
    founder_score: number;
    build_streak_days: number;
    build_logs_7d: number;
    matches_accepted_7d: number;
    intros_requested_7d: number;
    challenges_joined_30d: number;
    campaigns_created_30d: number;
  };
  weeklySuggestions: WeeklySuggestion[];
  events: Array<{
    id: string;
    event_type: string;
    created_at: string;
    metadata: any;
  }>;
  weekStart: string;
  networkDigest: string;
  profileSuggestions: string[];
}

function renderDigestLine(line: string, index: number) {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const formatInline = (text: string) =>
    text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong key={idx} className="font-black text-foreground">
          {part.slice(2, -2)}
        </strong>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      ),
    );

  if (trimmed.startsWith("### ")) {
    return (
      <h4 key={index} className="font-display text-base font-black text-foreground mt-1 mb-2">
        {formatInline(trimmed.slice(4))}
      </h4>
    );
  }
  if (trimmed.startsWith("- ")) {
    return (
      <li key={index} className="ml-4 list-disc text-sm text-foreground/85 leading-relaxed">
        {formatInline(trimmed.slice(2))}
      </li>
    );
  }
  if (trimmed.startsWith("> ")) {
    return (
      <blockquote
        key={index}
        className="mt-3 rounded-xl border border-blue-500/20 bg-blue-500/[0.06] px-3.5 py-2.5 text-xs text-foreground/90 leading-relaxed"
      >
        {formatInline(trimmed.slice(2))}
      </blockquote>
    );
  }
  return (
    <p key={index} className="text-sm text-foreground/80 leading-relaxed font-medium">
      {formatInline(trimmed)}
    </p>
  );
}

export function InsightsClient({
  kpis,
  weeklySuggestions,
  events,
  weekStart,
  networkDigest,
  profileSuggestions,
}: InsightsClientProps) {
  const [suggestions, setSuggestions] = useState<WeeklySuggestion[]>(
    weeklySuggestions.filter((s) => s.status === "new")
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleUpdateStatus = (id: string, newStatus: "contacted" | "dismissed") => {
    // Optimistic UI update
    setSuggestions((prev) => prev.filter((s) => s.id !== id));
    
    startTransition(async () => {
      try {
        await updateWeeklyIntroSuggestionStatus(id, newStatus);
      } catch (err: any) {
        setActionError(err.message || "Failed to update suggestion status");
        // Revert local state
        const item = weeklySuggestions.find((s) => s.id === id);
        if (item) {
          setSuggestions((prev) => [...prev, item]);
        }
      }
    });
  };

  const handleGenerateSuggestions = () => {
    setActionError(null);
    startTransition(async () => {
      const res = await generateWeeklyIntroSuggestions();
      if (res.error) {
        setActionError(res.error);
      } else if (res.data) {
        // Refresh page/suggestions will be handled by next.js server components revalidation
        window.location.reload();
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Message */}
      {actionError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-950/20 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-red-800 dark:text-red-300">Action Failed</p>
            <p className="mt-0.5 text-xs text-red-700/85 dark:text-red-400/85 font-semibold">{actionError}</p>
          </div>
        </div>
      )}

      {/* KPI grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Founder Score"
          value={kpis.founder_score}
          icon={Award}
        />
        <StatCard
          label="Build Streak"
          value={kpis.build_streak_days}
          icon={Flame}
          trend={kpis.build_streak_days > 0 ? { value: kpis.build_streak_days, label: "active streak days", direction: "up" } : undefined}
        />
        <StatCard
          label="Build Logs (7d)"
          value={kpis.build_logs_7d}
          icon={TrendingUp}
        />
        <StatCard
          label="Intros Requested (7d)"
          value={kpis.intros_requested_7d}
          icon={MessageSquare}
        />
      </section>

      {/* Toolbar actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-border/50 py-4">
        <div>
          <h2 className="text-lg font-black text-foreground">AI Action Station</h2>
          <p className="text-xs text-muted-foreground font-semibold">Generate new introduction paths based on your ecosystem matching scores.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="gradient"
            onClick={handleGenerateSuggestions}
            disabled={isPending}
            loading={isPending}
            className="shadow-md h-10 px-4 text-xs font-bold"
          >
            Generate Weekly Suggestions
          </Button>
          <Link href="/dashboard/warm-intros">
            <Button variant="outline" className="h-10 px-4 text-xs font-bold">
              View Warm Intros
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Insights Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        
        {/* Left Column: Network Coach & Profile Audit */}
        <div className="space-y-6">
          
          {/* AI Weekly Network Coach */}
          <Card variant="glass" className="p-6">
            <CardHeader className="p-0 mb-4 flex flex-row items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">Weekly Summary</span>
                <CardTitle className="mt-1 font-display text-xl font-black">AI Network Coach</CardTitle>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 shadow-sm">
                <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400 animate-pulse" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="rounded-2xl border border-blue-500/15 bg-blue-500/[0.03] dark:bg-blue-950/[0.06] p-5 space-y-2">
                {networkDigest.split("\n").map((line, i) => renderDigestLine(line, i))}
              </div>
            </CardContent>
          </Card>

          {/* AI Profile Optimization Suggestions */}
          <Card variant="glass" className="p-6">
            <CardHeader className="p-0 mb-4">
              <span className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">Growth Optimization</span>
              <CardTitle className="mt-1 font-display text-xl font-black flex items-center gap-2">
                <Compass className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                Profile Completion Audit
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-3">
              {profileSuggestions.map((suggestion, i) => (
                <div
                  key={i}
                  className="group flex items-start gap-3 rounded-xl border border-border/80 bg-background/50 p-3.5 transition-all hover:border-emerald-500/20 hover:bg-card"
                >
                  <Lightbulb className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-foreground leading-relaxed">
                      {suggestion}
                    </p>
                  </div>
                  <Link href="/dashboard/settings" className="text-[10px] font-black text-blue-600 dark:text-blue-400 group-hover:underline flex items-center gap-0.5">
                    Fix <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Weekly Suggestions & Terminal Log */}
        <div className="space-y-6">
          
          {/* Weekly Intro Suggestions */}
          <Card variant="glass" className="p-6 min-w-0 overflow-hidden">
            <CardHeader className="p-0 mb-4">
              <span className="text-[10px] font-black uppercase tracking-[0.18em] text-purple-600 dark:text-purple-400">Ecosystem recommendations</span>
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <CardTitle className="mt-1 font-display text-lg sm:text-xl font-black truncate min-w-0">Weekly Recommendations</CardTitle>
                <span className="shrink-0 rounded-full bg-purple-500/10 border border-purple-500/20 px-2.5 py-0.5 text-[10px] font-bold text-purple-600 dark:text-purple-400">
                  Week: {weekStart}
                </span>
              </div>
            </CardHeader>
            
            <CardContent className="p-0 space-y-4">
              <AnimatePresence initial={false}>
                {suggestions.map((suggestion) => (
                  <motion.div
                    key={suggestion.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="relative rounded-2xl border border-border bg-card/60 p-4 hover:border-blue-500/20 transition-all shadow-sm"
                  >
                    <div className="flex flex-col gap-1">
                      <p className="text-sm font-black text-foreground">
                        {suggestion.target?.full_name || suggestion.target?.username || "Suggested Builder"}
                      </p>
                      <p className="text-xs text-muted-foreground leading-normal mt-1 font-semibold">
                        {suggestion.reason}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between gap-4">
                      <Link
                        href={`/dashboard/founders/${suggestion.target?.username}`}
                        className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5"
                      >
                        Inspect Profile <ArrowRight className="h-3 w-3" />
                      </Link>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(suggestion.id, "contacted")}
                          title="Mark as contacted"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                        >
                          <UserCheck className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(suggestion.id, "dismissed")}
                          title="Dismiss"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                        >
                          <UserX className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {suggestions.length === 0 && (
                <div className="rounded-2xl border border-dashed border-border bg-background/50 p-6 text-center text-sm font-semibold text-muted-foreground">
                  No pending recommendations for this week. Trigger the weekly generator above to find matching co-founders!
                </div>
              )}
            </CardContent>
          </Card>

          {/* Activity Events (Terminal Log style) */}
          <Card variant="glass" className="p-6">
            <CardHeader className="p-0 mb-4 flex flex-row items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Platform Telemetry</span>
                <CardTitle className="mt-1 font-display text-base font-black flex items-center gap-2">
                  <Terminal className="h-4.5 w-4.5 text-muted-foreground" />
                  Recent Activity Stream
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="rounded-2xl border border-border/80 bg-card dark:bg-slate-950 p-4 font-mono text-[10px] text-zinc-400 space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                {events.map((event) => (
                  <div key={event.id} className="flex items-start gap-2 leading-relaxed">
                    <span className="text-emerald-500 font-bold shrink-0">&gt;</span>
                    <div className="flex-1">
                      <span className="text-zinc-500">[{new Date(event.created_at).toISOString().slice(11, 19)} UTC]</span>{" "}
                      <span className="text-zinc-200 uppercase font-black">{event.event_type.replaceAll("_", " ")}</span>
                    </div>
                  </div>
                ))}
                {events.length === 0 && (
                  <div className="text-zinc-600 italic">No telemetry data recorded yet.</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

interface ChevronRightProps extends React.SVGProps<SVGSVGElement> {}
function ChevronRight(props: ChevronRightProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2.5}
      stroke="currentColor"
      className={props.className}
      {...props}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  );
}
