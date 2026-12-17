"use client";

import React, { useState, useEffect, useRef, useTransition, useMemo, useCallback } from "react";
import { Mic, MicOff, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/helpers";
import {
  initiatePitchSimulation,
  submitSimulatorAnswer,
  resetPitchSimulation,
} from "@/lib/actions/pitch-simulator.actions";
import { SYNDICATE_MEMBERS, type ChatMessage, type CoachingSession, type SyndicateMember } from "@/lib/data/pitch-simulator.data";
import { QUICK_REPLY_CHIPS, getLikelihoodLabel } from "./simulator/simulator-types";
import { AnswerQualityIndicator } from "./simulator/AnswerQualityIndicator";
import { SessionSummary } from "./simulator/SessionSummary";
import { PartnerDetailModal } from "./simulator/PartnerDetailModal";
import { SyndicateHud } from "./simulator/SyndicateHud";
import { SimulatorChatList } from "./simulator/SimulatorChatList";
import { SimulatorHeader } from "./simulator/SimulatorHeader";
import { SimulatorLikelihoodMeter } from "./simulator/SimulatorLikelihoodMeter";
import { SimulatorQuickReplies } from "./simulator/SimulatorQuickReplies";

interface PitchSimulatorPanelProps {
  validationId: string;
}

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

  // Audio & Voice Mode state
  const [voiceMode, setVoiceMode] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [copiedTranscript, setCopiedTranscript] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<SyndicateMember | null>(null);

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

  // Voice synthesis player
  const speakVcMessage = useCallback((text: string, agentId?: string, idx?: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    if (speakingIndex === idx) {
      setSpeakingIndex(null);
      return;
    }

    const cleanText = text.replace(/💡 Tip:.*$/i, "").trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const member = SYNDICATE_MEMBERS.find((m) => m.id === agentId);

    if (member?.voiceProfile) {
      utterance.pitch = member.voiceProfile.pitch;
      utterance.rate = member.voiceProfile.rate;
    }

    const voices = window.speechSynthesis.getVoices();
    if (member?.voiceProfile?.preferredVoiceNames && voices.length > 0) {
      const match = voices.find((v) =>
        member.voiceProfile?.preferredVoiceNames.some((name) =>
          v.name.toLowerCase().includes(name.toLowerCase())
        )
      );
      if (match) utterance.voice = match;
    }

    utterance.onend = () => setSpeakingIndex(null);
    utterance.onerror = () => setSpeakingIndex(null);
    setSpeakingIndex(idx ?? null);
    window.speechSynthesis.speak(utterance);
  }, [speakingIndex]);

  // Cancel speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Speak new VC message if voiceMode is on
  useEffect(() => {
    if (!voiceMode || chat.length === 0) return;
    const lastIdx = chat.length - 1;
    const lastMsg = chat[lastIdx];
    if (lastMsg.role === "vc") {
      speakVcMessage(lastMsg.content, lastMsg.agentId, lastIdx);
    }
  }, [chat, voiceMode, speakVcMessage]);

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
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
    }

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
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setSpeakingIndex(null);
      }
      const res = await resetPitchSimulation(validationId);
      if (res.error) { setError(res.error); return; }
      setChat([]);
      setSession(null);
      setInvestmentLikelihood(30);
      setShowSummary(false);
      setInputVal("");

      const init = await initiatePitchSimulation(validationId);
      if (init.data) {
        setChat(init.data.chat);
        setSession(init.data.session);
        setInvestmentLikelihood(init.data.investmentLikelihood);
      }
    });
  }, [validationId]);

  const handleExportTranscript = () => {
    if (chat.length === 0) return;
    const lines = chat.map((msg) => {
      if (msg.role === "vc") {
        return `[${msg.agentName || "Investor"} (${msg.agentRole || "Partner"}) - Sentiment: ${msg.sentiment || "skeptical"}]\n${msg.content}\n${msg.coachingTip ? `${msg.coachingTip}\n` : ""}`;
      }
      return `[Founder Answer - Quality: ${msg.answerQuality || "unrated"}]\n${msg.content}`;
    });

    const summary = `# Pitch AI - Syndicate Rehearsal Debrief
**Date**: ${new Date().toLocaleDateString()}
**Overall Investment Likelihood**: ${investmentLikelihood}% (${getLikelihoodLabel(investmentLikelihood).label})
**Rounds Completed**: ${session?.round || chat.length}

---

${lines.join("\n\n---\n\n")}
`;
    navigator.clipboard.writeText(summary);
    setCopiedTranscript(true);
    setTimeout(() => setCopiedTranscript(false), 2000);
  };

  const activeAgent = useMemo(() => {
    const lastVc = chat.findLast((msg) => msg.role === "vc");
    return SYNDICATE_MEMBERS.find((m) => m.id === lastVc?.agentId) || SYNDICATE_MEMBERS[0];
  }, [chat]);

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

  const quickReplies = useMemo(() => {
    return QUICK_REPLY_CHIPS[activeAgent.domain] || QUICK_REPLY_CHIPS.pmf;
  }, [activeAgent]);

  return (
    <div className="rounded-[2.5rem] border border-border bg-white/40 dark:bg-card/40 backdrop-blur-3xl p-0 shadow-2xl relative overflow-hidden flex flex-col text-left">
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
      <SimulatorHeader
        voiceMode={voiceMode}
        onToggleVoiceMode={() => {
          const next = !voiceMode;
          setVoiceMode(next);
          if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            setSpeakingIndex(null);
          }
        }}
        onExportTranscript={handleExportTranscript}
        copiedTranscript={copiedTranscript}
        chatLength={chat.length}
        onReset={handleReset}
        isResetting={isResetting}
        isPending={isPending}
      />

      {/* ── INVESTMENT LIKELIHOOD METER ────────────────────────────────────── */}
      <SimulatorLikelihoodMeter investmentLikelihood={investmentLikelihood} />

      {/* ── SYNDICATE HUD ───────────────────────────────────────────────────── */}
      <SyndicateHud
        partnerSentiments={partnerSentiments}
        activeAgent={activeAgent}
        isPending={isPending}
        onSelectPartner={setSelectedPartner}
      />

      {/* ── CHAT AREA ──────────────────────────────────────────────────────── */}
      <SimulatorChatList
        chat={chat}
        activeAgent={activeAgent}
        isPending={isPending}
        speakingIndex={speakingIndex}
        expandedTip={expandedTip}
        onToggleTip={(idx) => setExpandedTip(expandedTip === idx ? null : idx)}
        onSpeak={speakVcMessage}
        error={error}
        chatBottomRef={chatBottomRef}
      />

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
        <SimulatorQuickReplies
          activeAgent={activeAgent}
          quickReplies={quickReplies}
          onSelectChip={(chip) => setInputVal((prev) => (prev ? `${prev} ${chip}` : chip))}
        />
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
                "h-11 w-11 rounded-xl shrink-0 transition-all shadow-sm border-border/80 cursor-pointer",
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
              placeholder={isRecording ? "Listening… speak clearly" : "Answer the investor — cite specific metrics and customer evidence..."}
              value={inputVal}
              onChange={(e: any) => setInputVal(e.target.value)}
              className="h-11 rounded-xl flex-1 bg-white/70 dark:bg-background/80 border-border/80 pl-4 pr-16 font-semibold text-xs transition-all focus-visible:ring-violet-500/15 focus-visible:border-violet-500/50"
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
            className="h-11 w-11 rounded-xl bg-blue-600 text-white hover:bg-blue-700 font-black shrink-0 transition-all shadow-lg hover:shadow-blue-500/25 active:scale-[0.98] cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>

      {/* ── PARTNER DETAIL MODAL ────────────────────────────────────────────── */}
      <PartnerDetailModal
        selectedPartner={selectedPartner}
        onClose={() => setSelectedPartner(null)}
      />
    </div>
  );
}
