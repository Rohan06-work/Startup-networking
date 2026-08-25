"use client";

import React, { useState, useEffect, useRef, useTransition, useMemo, useCallback } from "react";
import {
  Mic, MicOff, Send, MessageSquare, AlertCircle, Bot, User,
  Sparkles, RotateCcw, TrendingUp, TrendingDown, Minus, ChevronDown, Lightbulb,
  CheckCircle2, XCircle, AlertTriangle, ZapOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/helpers";
import {
  initiatePitchSimulation,
  submitSimulatorAnswer,
  resetPitchSimulation,
} from "@/lib/actions/pitch-simulator.actions";
import { SYNDICATE_MEMBERS, type ChatMessage, type CoachingSession } from "@/lib/data/pitch-simulator.data";

interface PitchSimulatorPanelProps {
  validationId: string;
}

// ─── Quick-reply chips by agent domain ───────────────────────────────────────
const QUICK_REPLY_CHIPS: Record<string, string[]> = {
  pmf: [
    "We've spoken to 10+ customers...",
    "Our 30-day retention is...",
    "Users previously used...",
    "Our NPS score is...",
  ],
  finance: [
    "Our gross margin is approximately...",
    "CAC is $X with a payback period of...",
    "Current MRR is...",
    "Our 18-month burn rate is...",
  ],
  tech: [
    "Our proprietary data advantage is...",
    "The system scales by...",
    "We own the IP because...",
    "We're SOC 2 compliant and...",
  ],
  gtm: [
    "Our primary channel is... with X% conversion.",
    "The sales cycle averages X days.",
    "We use product-led growth, activation rate is...",
    "Top 3 pipeline sources are...",
  ],
  risk: [
    "The biggest competitor is X, but we differ by...",
    "We've stress-tested this assumption by...",
    "Regulatory review confirmed...",
    "We've already seen one player fail — here's why we're different:",
  ],
};

// ─── Answer quality display config ─────────────────────────────────────────────
const QUALITY_CONFIG = {
  excellent: {
    label: "Excellent",
    icon: CheckCircle2,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  },
  good: {
    label: "Good",
    icon: TrendingUp,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-500/10 border-blue-500/20",
  },
  weak: {
    label: "Weak",
    icon: AlertTriangle,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/20",
  },
  deflected: {
    label: "Deflected",
    icon: ZapOff,
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-500/10 border-rose-500/20",
  },
};

// ─── Likelihood meter label ─────────────────────────────────────────────────────
function getLikelihoodLabel(score: number): { label: string; color: string } {
  if (score >= 75) return { label: "Strong Interest", color: "text-emerald-500" };
  if (score >= 55) return { label: "Cautious Interest", color: "text-blue-500" };
  if (score >= 35) return { label: "Needs More Evidence", color: "text-amber-500" };
  return { label: "Significant Concerns", color: "text-rose-500" };
}

// ─── Typing animation dots ──────────────────────────────────────────────────────
function TypingDots() {
  return (
    <div className="flex items-center gap-1">
      <span className="h-1.5 w-1.5 bg-violet-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
      <span className="h-1.5 w-1.5 bg-violet-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
      <span className="h-1.5 w-1.5 bg-violet-500 rounded-full animate-bounce" />
    </div>
  );
}

// ─── Answer quality live indicator ────────────────────────────────────────────
function AnswerQualityIndicator({ text }: { text: string }) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const hasNumbers = /\d/.test(text);
  const hasSpecifics = words >= 30 && hasNumbers;

  let label = "Keep going...";
  let color = "text-slate-400";
  let barWidth = "10%";

  if (words === 0) {
    label = "Start typing...";
    barWidth = "0%";
  } else if (words < 10) {
    label = "Too short — add detail";
    color = "text-rose-500";
    barWidth = "15%";
  } else if (words < 20) {
    label = "Getting there — add numbers";
    color = "text-amber-500";
    barWidth = "35%";
  } else if (words >= 20 && !hasNumbers) {
    label = "Good — add a metric";
    color = "text-blue-500";
    barWidth = "55%";
  } else if (hasSpecifics) {
    label = "Strong answer";
    color = "text-emerald-500";
    barWidth = "90%";
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className={cn("text-[10px] font-bold transition-colors duration-300", color)}>{label}</span>
        <span className="text-[10px] text-slate-400 font-medium">{words} words</span>
      </div>
      <div className="h-0.5 w-full rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            words === 0 ? "bg-transparent"
              : words < 10 ? "bg-rose-500"
              : words < 20 ? "bg-amber-500"
              : !hasNumbers ? "bg-blue-500"
              : "bg-emerald-500"
          )}
          style={{ width: barWidth }}
        />
      </div>
    </div>
  );
}

// ─── Session Summary panel ─────────────────────────────────────────────────────
function SessionSummary({
  session,
  investmentLikelihood,
  onReset,
}: {
  session: CoachingSession;
  investmentLikelihood: number;
  onReset: () => void;
}) {
  const { label, color } = getLikelihoodLabel(investmentLikelihood);
  const totalRounds = session.round;
  const unresolvedCount = session.unresolvedObjections.length;

  return (
    <div className="rounded-2xl border border-border/80 bg-white/60 dark:bg-zinc-950/60 p-5 space-y-4 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-500" />
          Session Summary
        </h4>
        <Button
          size="sm"
          variant="outline"
          onClick={onReset}
          className="h-7 rounded-lg text-[10px] font-black gap-1 px-2.5"
        >
          <RotateCcw className="h-3 w-3" /> New Run
        </Button>
      </div>

      {/* Overall verdict */}
      <div className="rounded-xl border border-border/60 bg-slate-50/80 dark:bg-zinc-900/50 p-4 text-center space-y-2">
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Committee Verdict</p>
        <p className={cn("text-2xl font-black", color)}>{investmentLikelihood}%</p>
        <p className={cn("text-xs font-bold", color)}>{label}</p>
      </div>

      {/* Per-agent sentiment */}
      <div className="space-y-2">
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Individual Verdicts</p>
        <div className="space-y-1.5">
          {SYNDICATE_MEMBERS.map((m) => {
            const s = session.perAgentSentiment[m.id] || "skeptical";
            const icon = s === "bullish" ? CheckCircle2 : s === "bearish" ? XCircle : Minus;
            const Icon = icon;
            return (
              <div key={m.id} className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">{m.name}</span>
                <span
                  className={cn(
                    "flex items-center gap-1 text-[10px] font-black uppercase tracking-wide px-2 py-0.5 rounded-full border",
                    s === "bullish" ? "text-emerald-600 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-400"
                      : s === "bearish" ? "text-rose-600 bg-rose-500/10 border-rose-500/20 dark:text-rose-400"
                      : "text-amber-600 bg-amber-500/10 border-amber-500/20 dark:text-amber-400"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {s}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-xl border border-border/50 bg-card p-2.5">
          <p className="text-lg font-black text-foreground">{totalRounds}</p>
          <p className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">Rounds</p>
        </div>
        <div className="rounded-xl border border-border/50 bg-card p-2.5">
          <p className="text-lg font-black text-rose-500">{unresolvedCount}</p>
          <p className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">Open Objections</p>
        </div>
      </div>
    </div>
  );
}


// ─── Main Component ─────────────────────────────────────────────────────────────
export function PitchSimulatorPanel({ validationId }: PitchSimulatorPanelProps) {
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [session, setSession] = useState<CoachingSession | null>(null);
  const [investmentLikelihood, setInvestmentLikelihood] = useState(30);
  const [inputVal, setInputVal] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isResetting, startResetTransition] = useTransition();
  const [showSummary, setShowSummary] = useState(false);
  const [expandedTip, setExpandedTip] = useState<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Load simulation on mount
  useEffect(() => {
    startTransition(async () => {
      setError(null);
      const res = await initiatePitchSimulation(validationId);
      if (res.error) {
        setError(res.error);
      } else if (res.data) {
        setChat(res.data.chat);
        setSession(res.data.session);
        setInvestmentLikelihood(res.data.investmentLikelihood);
      }
    });
  }, [validationId]);

  // Auto-scroll chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, isPending]);

  // Show summary after enough rounds
  useEffect(() => {
    if (session && session.round >= 6) setShowSummary(true);
  }, [session]);

  // Speech recognition setup
  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    setSpeechSupported(true);
    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (event: any) => {
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) final += event.results[i][0].transcript;
      }
      if (final) setInputVal((prev) => (prev ? `${prev} ${final}` : final));
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    recognitionRef.current = rec;
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) return;
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setError(null);
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || isPending) return;

    const answer = inputVal.trim();
    setInputVal("");
    setError(null);
    setExpandedTip(null);

    if (isRecording && recognitionRef.current) recognitionRef.current.stop();

    // Optimistic update
    setChat((prev) => [...prev, { role: "founder", content: answer }]);

    startTransition(async () => {
      const res = await submitSimulatorAnswer(validationId, answer);
      if (res.error) {
        setError(res.error);
      } else if (res.data) {
        setChat(res.data.chat);
        setSession(res.data.session);
        setInvestmentLikelihood(res.data.investmentLikelihood);
      }
    });
  };

  const handleReset = useCallback(() => {
    startResetTransition(async () => {
      setError(null);
      const res = await resetPitchSimulation(validationId);
      if (res.error) { setError(res.error); return; }
      setChat([]);
      setSession(null);
      setInvestmentLikelihood(30);
      setShowSummary(false);
      setInputVal("");

      // Re-initiate
      const init = await initiatePitchSimulation(validationId);
      if (init.data) {
        setChat(init.data.chat);
        setSession(init.data.session);
        setInvestmentLikelihood(init.data.investmentLikelihood);
      }
    });
  }, [validationId]);

  // Derive active agent from last VC message
  const activeAgent = useMemo(() => {
    const lastVc = chat.findLast((msg) => msg.role === "vc");
    return SYNDICATE_MEMBERS.find((m) => m.id === lastVc?.agentId) || SYNDICATE_MEMBERS[0];
  }, [chat]);

  // Per-agent sentiments from chat history
  const partnerSentiments = useMemo(() => {
    const sentiments: Record<string, "bullish" | "skeptical" | "bearish"> = {
      gp_elena: "skeptical", finance_marcus: "skeptical",
      tech_evelyn: "skeptical", gtm_jared: "skeptical", critic_silas: "skeptical",
    };
    chat.forEach((msg) => {
      if (msg.role === "vc" && msg.agentId && msg.sentiment) {
        sentiments[msg.agentId] = msg.sentiment;
      }
    });
    return sentiments;
  }, [chat]);

  // Quick-reply chips for the current active agent's domain
  const quickReplies = useMemo(() => {
    return QUICK_REPLY_CHIPS[activeAgent.domain] || QUICK_REPLY_CHIPS.pmf;
  }, [activeAgent]);

  const { label: likelihoodLabel, color: likelihoodColor } = getLikelihoodLabel(investmentLikelihood);

  return (
    <div className="rounded-[2.5rem] border border-border bg-white/40 dark:bg-zinc-900/40 backdrop-blur-3xl p-0 shadow-2xl relative overflow-hidden flex flex-col text-left">
      {/* Sound wave keyframes */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes soundwave-bar { 0%,100%{transform:scaleY(0.25)} 50%{transform:scaleY(1)} }
        .sw1{animation:soundwave-bar .7s ease-in-out infinite}
        .sw2{animation:soundwave-bar .9s ease-in-out infinite}
        .sw3{animation:soundwave-bar .6s ease-in-out infinite}
        .sw4{animation:soundwave-bar .8s ease-in-out infinite}
        .sw5{animation:soundwave-bar .5s ease-in-out infinite}
        @keyframes slide-in-up { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .msg-in { animation: slide-in-up 0.28s ease-out both; }
      `}} />

      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between border-b border-border/60 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400">
            <MessageSquare className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
              Local VC Investor Syndicate
            </h3>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-0.5">
              Interactive Pitch Committee · 5 Offline Coaching Agents
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={isResetting || isPending}
            className="h-8 rounded-lg text-[10px] font-black gap-1 px-2.5 text-muted-foreground hover:text-foreground"
            title="Reset simulation"
          >
            <RotateCcw className={cn("h-3.5 w-3.5", isResetting && "animate-spin")} />
            <span className="hidden sm:inline">Reset</span>
          </Button>
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3.5 py-1 text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 shadow-inner">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
            Committee Active
          </div>
        </div>
      </div>

      {/* ── INVESTMENT LIKELIHOOD METER ────────────────────────────────────── */}
      <div className="px-5 pt-4 pb-2 sm:px-6 border-b border-border/40">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Investment Likelihood</span>
          <span className={cn("text-[11px] font-black", likelihoodColor)}>
            {investmentLikelihood}% — {likelihoodLabel}
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-700 ease-out",
              investmentLikelihood >= 75 ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                : investmentLikelihood >= 55 ? "bg-gradient-to-r from-blue-500 to-indigo-400"
                : investmentLikelihood >= 35 ? "bg-gradient-to-r from-amber-500 to-amber-400"
                : "bg-gradient-to-r from-rose-500 to-rose-400"
            )}
            style={{ width: `${investmentLikelihood}%` }}
          />
        </div>
        <div className="flex justify-between mt-0.5">
          {["Bearish", "Skeptical", "Interested", "Bullish"].map((l, i) => (
            <span key={l} className="text-[8px] font-black text-slate-400 uppercase tracking-wider">{l}</span>
          ))}
        </div>
      </div>

      {/* ── SYNDICATE HUD ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-5 gap-2 bg-slate-50/50 dark:bg-zinc-950/45 px-4 pt-3 pb-3 border-b border-border/40">
        {SYNDICATE_MEMBERS.map((member) => {
          const sentiment = partnerSentiments[member.id] || "skeptical";
          const isActive = activeAgent.id === member.id;
          const supportValue = sentiment === "bullish" ? 85 : sentiment === "bearish" ? 15 : 50;

          return (
            <div
              key={member.id}
              className={cn(
                "flex flex-col items-center text-center p-2 rounded-xl transition-all relative group cursor-help border",
                isActive
                  ? "bg-white dark:bg-zinc-900/90 shadow-md border-violet-500/30"
                  : "border-transparent hover:bg-slate-100/50 dark:hover:bg-zinc-900/15"
              )}
            >
              <div className="relative">
                {/* Avatar with sentiment ring */}
                <div className={cn(
                  "rounded-full p-0.5 transition-all duration-500",
                  isActive && "ring-2 ring-violet-500/40 ring-offset-1 ring-offset-transparent",
                  sentiment === "bullish" ? "bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                    : sentiment === "bearish" ? "bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_0_12px_rgba(244,63,94,0.3)]"
                    : "bg-gradient-to-br from-amber-400 to-amber-600 shadow-[0_0_10px_rgba(245,158,11,0.25)]"
                )}>
                  <div className="rounded-full bg-card p-0.5">
                    <div className="h-9 w-9 rounded-full overflow-hidden border border-border bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold relative">
                      {member.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const p = e.currentTarget.parentElement;
                            if (p) p.innerText = member.name.charAt(0);
                          }}
                        />
                      ) : (
                        member.name.charAt(0)
                      )}
                    </div>
                  </div>
                </div>

                {/* Speaking pulse */}
                {isActive && isPending && (
                  <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-violet-500 animate-ping border-2 border-white dark:border-zinc-950" />
                )}

                {/* Sentiment badge */}
                <span className={cn(
                  "absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[7px] font-black text-white border border-white dark:border-zinc-950 shadow-sm uppercase",
                  sentiment === "bullish" ? "bg-emerald-500" : sentiment === "bearish" ? "bg-rose-500" : "bg-amber-500"
                )}>
                  {sentiment[0]}
                </span>

                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-52 bg-zinc-950/95 text-white text-[10.5px] rounded-xl p-3.5 shadow-2xl border border-zinc-800 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 text-left leading-relaxed">
                  <p className="font-black flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-violet-400" /> {member.name}
                  </p>
                  <p className="text-zinc-500 font-bold uppercase tracking-wider text-[8px] mt-0.5">{member.role}</p>
                  <p className="mt-2 font-bold text-zinc-400">Focus: <span className="text-zinc-200">{member.focus}</span></p>
                  <p className="mt-1 font-bold text-zinc-400">Sentiment: <span className={cn(
                    "capitalize font-black",
                    sentiment === "bullish" ? "text-emerald-400" : sentiment === "bearish" ? "text-rose-400" : "text-amber-400"
                  )}>{sentiment} ({supportValue}% support)</span></p>
                  <p className="mt-2 text-[9px] font-semibold text-zinc-500 border-t border-zinc-800 pt-2 leading-relaxed">{member.tone}</p>
                </div>
              </div>

              {/* Name + support bar */}
              <div className="min-w-0 px-0.5 mt-2 w-full hidden sm:block">
                <p className="text-[9px] font-black truncate text-foreground/90 leading-tight">{member.name.split(" ")[0]}</p>
                <div className="h-0.5 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden mt-1 w-full">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-700",
                      sentiment === "bullish" ? "bg-emerald-500" : sentiment === "bearish" ? "bg-rose-500" : "bg-amber-500"
                    )}
                    style={{ width: `${supportValue}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── CHAT AREA ──────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 sm:p-5 custom-scrollbar min-h-[320px] max-h-[420px]">
        {chat.map((msg, idx) => {
          const isVc = msg.role === "vc";
          const partner = SYNDICATE_MEMBERS.find((m) => m.id === msg.agentId);
          const name = msg.agentName || partner?.name || "VC Partner";
          const avatar = msg.agentAvatar || partner?.avatar;
          const role = msg.agentRole || partner?.role || "Investor";
          const sentiment = msg.sentiment || "skeptical";
          const quality = msg.answerQuality;
          const tipVisible = expandedTip === idx;

          return (
            <div
              key={idx}
              className={cn(
                "flex items-start gap-3 max-w-[88%] msg-in",
                isVc ? "" : "ml-auto flex-row-reverse"
              )}
            >
              {/* Avatar */}
              <div className={cn(
                "h-8 w-8 rounded-full flex items-center justify-center shrink-0 border overflow-hidden shadow-sm",
                isVc
                  ? sentiment === "bullish" ? "border-emerald-500 bg-emerald-500/10 text-emerald-600"
                    : sentiment === "bearish" ? "border-rose-500 bg-rose-500/10 text-rose-600"
                    : "border-amber-500 bg-amber-500/10 text-amber-600"
                  : "bg-gradient-to-br from-blue-500 to-indigo-600 border-blue-600 text-white"
              )}>
                {isVc && avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatar} alt={name} className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      const p = e.currentTarget.parentElement;
                      if (p) p.innerText = name.charAt(0);
                    }}
                  />
                ) : isVc ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>

              <div className="space-y-1 flex-1 min-w-0">
                {/* VC meta row */}
                {isVc && (
                  <div className="flex items-center gap-2 px-1 flex-wrap">
                    <span className="text-xs font-black text-slate-800 dark:text-zinc-200">{name}</span>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{role}</span>
                    <span className={cn(
                      "text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border leading-none",
                      sentiment === "bullish" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                        : sentiment === "bearish" ? "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
                        : "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
                    )}>
                      {sentiment}
                    </span>
                  </div>
                )}

                {/* Founder answer quality badge */}
                {!isVc && quality && (() => {
                  const cfg = QUALITY_CONFIG[quality];
                  const Icon = cfg.icon;
                  return (
                    <div className="flex justify-end px-1">
                      <span className={cn("flex items-center gap-1 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border", cfg.bg, cfg.color)}>
                        <Icon className="h-2.5 w-2.5" /> {cfg.label}
                      </span>
                    </div>
                  );
                })()}

                {/* Message bubble */}
                <div className={cn(
                  "rounded-[1.3rem] px-4 py-3 text-xs font-semibold leading-relaxed shadow-sm",
                  isVc
                    ? "bg-white dark:bg-zinc-950 border border-border/70 text-slate-800 dark:text-zinc-200 rounded-tl-none"
                    : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none shadow-blue-500/10 shadow-lg"
                )}>
                  {msg.content}
                </div>

                {/* Coaching tip — collapsible */}
                {isVc && msg.coachingTip && (
                  <button
                    onClick={() => setExpandedTip(tipVisible ? null : idx)}
                    className="flex items-center gap-1.5 text-[9px] font-black text-violet-600 dark:text-violet-400 px-2 hover:underline transition-opacity opacity-70 hover:opacity-100"
                  >
                    <Lightbulb className="h-3 w-3" />
                    {tipVisible ? "Hide coaching tip" : "Show coaching tip"}
                    <ChevronDown className={cn("h-3 w-3 transition-transform", tipVisible && "rotate-180")} />
                  </button>
                )}
                {isVc && msg.coachingTip && tipVisible && (
                  <div className="rounded-xl border border-violet-200 dark:border-violet-900/40 bg-violet-50/80 dark:bg-violet-950/20 px-3 py-2 text-[10px] font-semibold text-violet-800 dark:text-violet-300 leading-relaxed msg-in">
                    {msg.coachingTip}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {isPending && (
          <div className="flex items-start gap-3 max-w-[85%] msg-in">
            <div className="h-8 w-8 rounded-full bg-violet-100 border border-violet-200 dark:bg-violet-950/40 dark:border-violet-900 flex items-center justify-center text-violet-600 shrink-0">
              <Bot className="h-4 w-4 animate-pulse" />
            </div>
            <div className="space-y-1 flex-1">
              <span className="text-[9px] font-black text-muted-foreground px-1 uppercase tracking-widest animate-pulse">
                {activeAgent.name} is evaluating...
              </span>
              <div className="rounded-[1.3rem] rounded-tl-none px-4 py-3 bg-white dark:bg-zinc-950 border border-border/70 flex items-center gap-2 shadow-sm w-fit">
                <TypingDots />
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900/30 p-3.5 flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-xs text-red-800 dark:text-red-300 font-semibold">{error}</p>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* ── SESSION SUMMARY (after 6+ rounds) ──────────────────────────────── */}
      {showSummary && session && (
        <div className="px-4 pb-3 sm:px-5">
          <SessionSummary
            session={session}
            investmentLikelihood={investmentLikelihood}
            onReset={handleReset}
          />
        </div>
      )}

      {/* ── QUICK REPLY CHIPS ───────────────────────────────────────────────── */}
      {!isPending && chat.length > 0 && (
        <div className="px-4 pb-2 sm:px-5">
          <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1.5">Starter Phrases</p>
          <div className="flex flex-wrap gap-1.5">
            {quickReplies.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setInputVal((prev) => prev ? `${prev} ${chip}` : chip)}
                className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 border border-border/60 text-slate-600 dark:text-zinc-400 hover:bg-violet-100 dark:hover:bg-violet-950/40 hover:border-violet-300 hover:text-violet-700 dark:hover:text-violet-300 transition-all"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── INPUT FORM ─────────────────────────────────────────────────────── */}
      <div className="border-t border-border/60 px-4 pb-4 pt-3 sm:px-5 space-y-2">
        <AnswerQualityIndicator text={inputVal} />
        <form onSubmit={handleSend} className="flex gap-2.5 items-center">
          {speechSupported && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={toggleRecording}
              className={cn(
                "h-11 w-11 rounded-xl shrink-0 transition-all shadow-sm border-border/80",
                isRecording
                  ? "bg-rose-500/10 text-rose-500 border-rose-500/30 hover:bg-rose-500/20 animate-pulse shadow-md shadow-rose-500/10"
                  : "text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800"
              )}
              title={isRecording ? "Stop recording" : "Start voice input"}
            >
              {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
          )}

          <div className="relative flex-1 flex items-center min-w-0">
            <Input
              required
              placeholder={isRecording ? "Listening… speak clearly" : "Answer the investor — be specific and cite evidence..."}
              value={inputVal}
              onChange={(e: any) => setInputVal(e.target.value)}
              className="h-11 rounded-xl flex-1 bg-white/70 dark:bg-zinc-950/70 border-border/80 pl-4 pr-16 font-semibold text-xs transition-all focus-visible:ring-violet-500/15 focus-visible:border-violet-500/50"
              disabled={isPending}
            />
            {isRecording && (
              <div className="absolute right-3.5 flex items-end gap-0.5 h-4">
                <span className="w-[2.5px] h-3.5 bg-rose-500 rounded-full sw1 origin-bottom" />
                <span className="w-[2.5px] h-4 bg-rose-500 rounded-full sw2 origin-bottom" />
                <span className="w-[2.5px] h-2.5 bg-rose-500 rounded-full sw3 origin-bottom" />
                <span className="w-[2.5px] h-5 bg-rose-500 rounded-full sw4 origin-bottom" />
                <span className="w-[2.5px] h-3 bg-rose-500 rounded-full sw5 origin-bottom" />
              </div>
            )}
          </div>

          <Button
            type="submit"
            disabled={!inputVal.trim() || isPending}
            className="h-11 w-11 rounded-xl bg-blue-600 text-white hover:bg-blue-700 font-black shrink-0 transition-all shadow-lg hover:shadow-blue-500/25 active:scale-[0.98]"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
