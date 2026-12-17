"use client";

import { useState, useTransition, useEffect } from "react";
import Link from "next/link";
import { 
  Sparkles, Search, UserCheck, UserPlus, Copy, Check, 
  ArrowRight, Cpu, User, MapPin, Compass, AlertCircle
} from "lucide-react";
import { queryAiMatchmaker, type MatchmakerResponse } from "@/lib/actions/ai.actions";
import { sendConnectionRequest } from "@/lib/actions/profile.actions";
import { getUserKeysState } from "@/lib/actions/key.actions";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils/helpers";
import { PaywallModal } from "@/components/shared/PaywallModal";

const SUGGESTIONS = [
  "React developer in SF open to seed startups",
  "Technical co-founder with Rust and AI expertise",
  "Fintech founder looking to connect with PMs",
  "Vibe coder building public web tools"
];

const PHASES = [
  "Ingesting query intent...",
  "Querying network graph and tags...",
  "Executing compatibility algorithm...",
  "Engaging Gemini to draft warm intros..."
];

export function AiMatchmaker() {
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const [results, setResults] = useState<MatchmakerResponse["matches"]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [connectionStates, setConnectionStates] = useState<Record<string, "idle" | "sending" | "sent">>({});
  const [phase, setPhase] = useState(0);
  const [hasKeys, setHasKeys] = useState<boolean | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    getUserKeysState().then((res) => {
      if (res.data) {
        setHasKeys(res.data.hasGeminiKey || res.data.hasOpenaiKey);
      }
    });
  }, []);

  const triggerSearch = (searchQuery: string) => {
    setError(null);
    let interval: NodeJS.Timeout;
    setPhase(0);
    
    interval = setInterval(() => {
      setPhase((p) => (p + 1) % PHASES.length);
    }, 1100);

    startTransition(async () => {
      const res = await queryAiMatchmaker(searchQuery);
      clearInterval(interval);
      if (res.success) {
        setResults(res.matches);
      } else {
        if (res.error?.includes("LIMIT_REACHED")) {
          setShowPaywall(true);
        } else {
          setError(res.error || "Failed to find matches");
        }
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    triggerSearch(query);
  };

  const handleSuggestionClick = (sug: string) => {
    setQuery(sug);
    triggerSearch(sug);
  };

  const handleConnect = async (profileId: string) => {
    setConnectionStates((prev) => ({ ...prev, [profileId]: "sending" }));
    const res = await sendConnectionRequest(profileId);
    if (res.error) {
      alert(res.error);
      setConnectionStates((prev) => ({ ...prev, [profileId]: "idle" }));
    } else {
      setConnectionStates((prev) => ({ ...prev, [profileId]: "sent" }));
    }
  };

  const handleCopyIntro = (text: string, idx: number) => {
    if (typeof window !== "undefined" && navigator?.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 2000);
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      // Avoid scrolling to bottom
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.position = "fixed";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand("copy");
        setCopiedIndex(idx);
        setTimeout(() => setCopiedIndex(null), 2000);
      } catch (err) {
        console.error("Fallback: Copying text failed", err);
      }
      document.body.removeChild(textArea);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      className="glow-card-container rounded-3xl border border-border/80 bg-card/75 p-6 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.28)] backdrop-blur-xl text-left"
    >
      <div className="glow-card-bg" />
      <div className="relative z-10">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
              <Sparkles className="h-5.5 w-5.5 text-blue-600 animate-pulse" />
              AI Matchmaker Agent
            </h2>
            <p className="text-xs text-muted-foreground font-semibold">
              Ask our AI agent to query candidate profiles and write custom warm intros.
            </p>
          </div>
          {hasKeys !== null && (
            <div className="shrink-0">
              {hasKeys ? (
                <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-emerald-500 flex items-center gap-1 shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Live
                </span>
              ) : (
                <Link
                  href="/dashboard/settings"
                  className="rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-amber-500 hover:bg-amber-500/20 transition-all flex items-center gap-1 shadow-sm"
                  title="Configure API Key in settings"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Sandbox
                </Link>
              )}
            </div>
          )}
        </div>

      <form onSubmit={handleSubmit} className="relative mb-6">
        <label className="flex h-13 items-center gap-3 rounded-2xl border border-border/80 bg-white/70 px-4.5 shadow-inner dark:bg-card/50 focus-within:border-blue-500/45 focus-within:ring-4 focus-within:ring-blue-500/5 transition-all">
          <Search className="h-5 w-5 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={isPending}
            placeholder="Search co-founders (e.g. 'React developer in SF'...)"
            className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:text-muted-foreground/75"
          />
          <button
            type="submit"
            disabled={isPending || !query.trim()}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white shadow hover:bg-blue-700 transition-colors disabled:opacity-40"
          >
            <ArrowRight className="h-4.5 w-4.5" />
          </button>
        </label>
      </form>

      {/* Suggestion tags */}
      {results.length === 0 && !isPending && (
        <div className="mb-6">
          <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-2.5">Suggested Queries</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => handleSuggestionClick(sug)}
                className="rounded-xl border border-border/60 bg-white/50 px-3 py-1.5 text-xs font-bold text-slate-800 hover:border-blue-500/20 hover:bg-blue-50/50 transition-all dark:bg-card/30 dark:text-zinc-300 dark:hover:bg-muted/30"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Status Indicators */}
      <AnimatePresence mode="wait">
        {isPending && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-3xl border border-blue-500/10 bg-blue-500/[0.01] p-10 text-center flex flex-col items-center justify-center"
          >
            {/* Concentric Sweep Radar Animation */}
            <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-blue-500/10 bg-blue-500/5 overflow-hidden">
              <div className="absolute inset-2 rounded-full border border-blue-500/15 animate-ping [animation-duration:2.5s]" />
              <div className="absolute inset-6 rounded-full border border-blue-500/10 animate-ping [animation-duration:1.8s] [animation-delay:0.4s]" />
              <div className="absolute inset-10 rounded-full border border-blue-500/5 animate-ping [animation-duration:1.2s] [animation-delay:0.8s]" />
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-transparent rounded-full animate-spin [animation-duration:3s] origin-center" />
              
              <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]">
                <Cpu className="h-5.5 w-5.5 animate-pulse" />
              </div>
            </div>

            <p className="text-sm font-black text-foreground">Querying AI Matchmaker...</p>
            <p className="mt-1 text-xs text-muted-foreground font-semibold animate-pulse">{PHASES[phase]}</p>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-950/20 flex items-start gap-3"
          >
            <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-red-800 dark:text-red-300">Matchmaker Error</p>
              <p className="mt-0.5 text-xs text-red-700/85 dark:text-red-400/85 font-semibold">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results grid */}
      <div className="space-y-4">
        {results.length > 0 && !isPending && (
          <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Top Scored Synergy Matches</p>
        )}
        
        <AnimatePresence>
          {results.map((match, idx) => {
            const connectState = connectionStates[match.id] || "idle";
            return (
              <div
                key={match.id}
                className={cn(
                  "group relative rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:border-blue-500/20 hover:shadow-lg animate-card-in",
                  idx === 0 && "stagger-1",
                  idx === 1 && "stagger-2",
                  idx === 2 && "stagger-3",
                  idx === 3 && "stagger-4",
                  idx === 4 && "stagger-5",
                  idx === 5 && "stagger-6",
                  idx === 6 && "stagger-7",
                  idx === 7 && "stagger-8"
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-11 w-11 rounded-xl border border-border bg-muted flex items-center justify-center font-bold text-foreground overflow-hidden">
                      {match.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={match.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <User className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-foreground hover:text-blue-600 transition-colors flex items-center gap-2 flex-wrap">
                        <Link href={`/dashboard/founders/${match.username}`}>{match.full_name}</Link>
                        {match.tier && (
                          <span className="inline-flex items-center text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded-md border border-border bg-white/70 dark:bg-card/70 shadow-sm">
                            <span className="mr-1">{match.tier.emoji}</span>
                            <span className={cn(
                              match.tier.tier === "diamond" && "tier-diamond",
                              match.tier.tier === "gold" && "tier-gold",
                              match.tier.tier === "silver" && "tier-silver",
                              match.tier.tier === "bronze" && "tier-bronze",
                              match.tier.tier === "newcomer" && "text-emerald-500"
                            )}>
                              {match.tier.label}
                            </span>
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5 font-semibold flex items-center gap-1.5">
                        <span className="capitalize">{match.role || "Builder"}</span>
                        {match.location && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-0.5">
                              <MapPin className="h-3 w-3 text-muted-foreground/80" /> {match.location}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Synergy pill with explaining tooltip */}
                  <div className="relative group/tooltip flex items-center gap-1 rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 text-xs font-black text-blue-600 dark:text-blue-400 cursor-help select-none">
                    💡 {match.synergyScore}% Synergy
                    
                    <div className="absolute right-0 bottom-full mb-2 w-52 bg-card dark:bg-background/80 text-foreground text-[10px] rounded-xl p-3 shadow-2xl border border-border/80 opacity-0 pointer-events-none group-hover/tooltip:opacity-100 transition-opacity duration-200 z-50 text-left leading-relaxed font-semibold">
                      <p className="font-black text-blue-600 dark:text-blue-400 flex items-center gap-1">
                        Synergy Parameters
                      </p>
                      <p className="text-zinc-400 mt-1 border-t border-zinc-900 pt-1">
                        Calculated by comparing tag overlaps, complementary developer/founder roles, and active build streaks inside the network.
                      </p>
                    </div>
                  </div>
                </div>

                {/* HSL color-coded reason tags */}
                {match.reasons && match.reasons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {match.reasons.map((reason, rIdx) => {
                      const colorIndex = reason.charCodeAt(0) % 4;
                      const colors = [
                        "bg-blue-550/10 border-blue-550/20 text-blue-600 dark:text-blue-400",
                        "bg-violet-550/10 border-violet-550/20 text-violet-600 dark:text-violet-400",
                        "bg-emerald-550/10 border-emerald-550/20 text-emerald-600 dark:text-emerald-400",
                        "bg-amber-550/10 border-amber-550/20 text-amber-600 dark:text-amber-400",
                      ];
                      return (
                        <span 
                          key={rIdx} 
                          className={cn(
                            "rounded-lg border px-2.5 py-0.5 text-[9.5px] font-black uppercase tracking-wider",
                            colors[colorIndex]
                          )}
                        >
                          {reason}
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Personality & Alignment Bars */}
                {match.personality_scores && (
                  <div className="mt-3.5 border-t border-border/85 pt-3 space-y-2 text-left">
                    <div className="flex items-center justify-between text-[11px] font-bold text-foreground">
                      <span className="text-muted-foreground/90 uppercase tracking-widest text-[9px] font-black">Work-Style Archetype</span>
                      <span className="text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-500/20 text-[10px] font-extrabold uppercase">{match.personality_type || "Sovereign Builder"}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 pt-0.5">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-black text-muted-foreground uppercase tracking-wider">
                          <span>Risk Tolerance</span>
                          <span>{Math.round((match.personality_scores as any).risk_tolerance * 100)}%</span>
                        </div>
                        <div className="h-1 w-full bg-muted dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full bg-rose-500 rounded-full transition-all duration-500" style={{ width: `${Math.round((match.personality_scores as any).risk_tolerance * 100)}%` }} />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-black text-muted-foreground uppercase tracking-wider">
                          <span>Execution Pace</span>
                          <span>{Math.round((match.personality_scores as any).execution_pace * 100)}%</span>
                        </div>
                        <div className="h-1 w-full bg-muted dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-500 rounded-full transition-all duration-500" style={{ width: `${Math.round((match.personality_scores as any).execution_pace * 100)}%` }} />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-black text-muted-foreground uppercase tracking-wider">
                          <span>Comm Style</span>
                          <span>{Math.round((match.personality_scores as any).communication_style * 100)}%</span>
                        </div>
                        <div className="h-1 w-full bg-muted dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${Math.round((match.personality_scores as any).communication_style * 100)}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* AI Rationale */}
                <div className="mt-3.5 rounded-xl bg-blue-500/[0.015] dark:bg-blue-950/[0.02] border border-blue-500/10 p-3.5">
                  <p className="text-xs font-semibold text-slate-800 dark:text-zinc-300 leading-relaxed">
                    <span className="font-black text-blue-600 dark:text-blue-400">AI Match Details:</span> {match.aiAnalysis}
                  </p>
                </div>

                {/* Warm Intro Starter */}
                <div className="mt-3.5 rounded-xl border border-border bg-white/50 p-3.5 dark:bg-card/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">Suggested Warm Intro Message</span>
                    <button
                      type="button"
                      onClick={() => handleCopyIntro(match.suggestedIntro, idx)}
                      className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                    >
                      {copiedIndex === idx ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy Template
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs font-medium text-slate-700 dark:text-zinc-400 italic">
                    "{match.suggestedIntro}"
                  </p>
                </div>

                {/* Action Row */}
                <div className="mt-4 pt-3.5 border-t border-border/60 flex items-center justify-between gap-4">
                  <Link 
                    href={`/dashboard/founders/${match.username}`}
                    className="text-xs font-bold text-muted-foreground hover:text-foreground flex items-center gap-1"
                  >
                    View details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    disabled={connectState !== "idle"}
                    onClick={() => handleConnect(match.id)}
                    className={cn(
                      "inline-flex h-9 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-black shadow-sm transition-all",
                      connectState === "sent"
                        ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600"
                        : "bg-blue-600 hover:bg-blue-700 text-white font-bold hover:scale-[1.02]"
                    )}
                  >
                    {connectState === "sending" ? (
                      <span className="flex items-center gap-1">
                        <svg className="animate-spin h-3.5 w-3.5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Sending...
                      </span>
                    ) : connectState === "sent" ? (
                      <>
                        <UserCheck className="h-4 w-4" /> Invited
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" /> Send Warm Intro
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </AnimatePresence>
      </div>
      </div>
      <PaywallModal
        open={showPaywall}
        onOpenChange={setShowPaywall}
        featureRequested="AI Matchmaker"
        title="Upgrade to search more candidates"
        description="Free tier users can run at most 3 AI Matchmaker queries. Upgrade to Founder or Recruiter to get unlimited AI matches!"
      />
    </section>
  );
}
