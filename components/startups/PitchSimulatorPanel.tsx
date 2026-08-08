"use client";

import React, { useState, useEffect, useRef, useTransition, useMemo } from "react";
import { Mic, MicOff, Send, MessageSquare, AlertCircle, Bot, User, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/helpers";
import { 
  initiatePitchSimulation, 
  submitSimulatorAnswer, 
} from "@/lib/actions/pitch-simulator.actions";
import { SYNDICATE_MEMBERS, type ChatMessage } from "@/lib/data/pitch-simulator.data";

interface PitchSimulatorPanelProps {
  validationId: string;
}

export function PitchSimulatorPanel({ validationId }: PitchSimulatorPanelProps) {
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [inputVal, setInputVal] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isPending, startTransition] = useTransition();
  const recognitionRef = useRef<any>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startTransition(async () => {
      setError(null);
      const res = await initiatePitchSimulation(validationId);
      if (res.error) {
        setError(res.error);
      } else if (res.data?.chat) {
        setChat(res.data.chat);
      }
    });
  }, [validationId]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, isPending]);

  // Speech Recognition setup
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setSpeechSupported(true);
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-US";

        rec.onresult = (event: any) => {
          let finalTranscript = "";
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            }
          }
          if (finalTranscript) {
            setInputVal((prev) => (prev ? prev + " " + finalTranscript : finalTranscript));
          }
        };

        rec.onerror = (err: any) => {
          console.error("Speech recognition error:", err);
          setIsRecording(false);
        };

        rec.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = rec;
      }
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Speech-to-text is not supported in this browser. Try Chrome or Safari.");
      return;
    }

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

    // Optimistically update chat history
    setChat((prev) => [...prev, { role: "founder", content: answer }]);

    // Stop recording if it was active
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
    }

    startTransition(async () => {
      const res = await submitSimulatorAnswer(validationId, answer);
      if (res.error) {
        setError(res.error);
      } else if (res.data?.chat) {
        setChat(res.data.chat);
      }
    });
  };

  // Dynamically extract the latest sentiment for each partner based on chat log
  const partnerSentiments = useMemo(() => {
    const sentiments: Record<string, "bullish" | "skeptical" | "bearish"> = {
      gp_elena: "skeptical",
      finance_marcus: "skeptical",
      tech_evelyn: "skeptical",
      gtm_jared: "skeptical",
      critic_silas: "skeptical"
    };
    chat.forEach(msg => {
      if (msg.role === "vc" && msg.agentId && msg.sentiment) {
        sentiments[msg.agentId] = msg.sentiment;
      }
    });
    return sentiments;
  }, [chat]);

  // Determine who the current active agent is (the last VC agent who spoke, or next)
  const activeAgent = useMemo(() => {
    const lastVc = chat.findLast(msg => msg.role === "vc");
    if (lastVc?.agentId) {
      return SYNDICATE_MEMBERS.find(m => m.id === lastVc.agentId) || SYNDICATE_MEMBERS[0];
    }
    return SYNDICATE_MEMBERS[0];
  }, [chat]);

  return (
    <div className="rounded-[2.5rem] border border-border bg-white/40 dark:bg-zinc-900/40 backdrop-blur-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col h-[680px] justify-between text-left">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/[0.015] to-transparent pointer-events-none" />

      {/* Custom Keyframes for audio visualization waves */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes soundwave-bar {
          0%, 100% { transform: scaleY(0.25); }
          50% { transform: scaleY(1); }
        }
        .animate-soundwave-1 { animation: soundwave-bar 0.7s ease-in-out infinite; }
        .animate-soundwave-2 { animation: soundwave-bar 0.9s ease-in-out infinite; }
        .animate-soundwave-3 { animation: soundwave-bar 0.6s ease-in-out infinite; }
        .animate-soundwave-4 { animation: soundwave-bar 0.8s ease-in-out infinite; }
        .animate-soundwave-5 { animation: soundwave-bar 0.5s ease-in-out infinite; }
      `}} />
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 pb-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400">
            <MessageSquare className="h-5.5 w-5.5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
              AI VC Investor Syndicate
            </h3>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-0.5">
              Interactive Pitch Committee • 5 Telemetry Agents
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3.5 py-1 text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 shadow-inner">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
          Committee Active
        </div>
      </div>

      {/* Syndicate Status HUD */}
      <div className="grid grid-cols-5 gap-2.5 bg-slate-50/50 dark:bg-zinc-950/45 p-4 rounded-2xl border border-border/60 relative z-10 my-3">
        {SYNDICATE_MEMBERS.map((member) => {
          const sentiment = partnerSentiments[member.id] || "skeptical";
          const isActive = activeAgent.id === member.id;
          
          // Numeric indicator for visual progress bar
          const supportValue = sentiment === "bullish" ? 85 : sentiment === "bearish" ? 15 : 50;
          
          return (
            <div key={member.id} className={cn(
              "flex flex-col items-center text-center p-2 rounded-xl transition-all relative group cursor-help border",
              isActive 
                ? "bg-white dark:bg-zinc-900/90 shadow-lg border-violet-500/30 dark:border-violet-500/40" 
                : "border-transparent bg-transparent hover:bg-slate-100/50 dark:hover:bg-zinc-900/15"
            )}>
              <div className="relative">
                {/* Fallback to Initials-based Avatar to prevent broken URL images */}
                <div className={cn(
                  "rounded-full p-0.5 transition-all duration-300",
                  sentiment === "bullish" 
                    ? "bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-[0_0_12px_rgba(16,185,129,0.3)]" 
                    : sentiment === "bearish" 
                    ? "bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_0_12px_rgba(244,63,94,0.3)]" 
                    : "bg-gradient-to-br from-amber-400 to-amber-600 shadow-[0_0_10px_rgba(245,158,11,0.25)]"
                )}>
                  <div className="rounded-full bg-card p-0.5">
                    <div className="h-10 w-10 rounded-full overflow-hidden border border-border bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold font-mono">
                      {member.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          src={member.avatar} 
                          alt={member.name} 
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            // Fallback to initials if image doesn't exist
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
                
                {/* Sentiment pill badge */}
                <span className={cn(
                  "absolute -bottom-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full text-[8px] font-black uppercase text-white border border-white dark:border-zinc-950 shadow-sm",
                  sentiment === "bullish" ? "bg-emerald-500" : sentiment === "bearish" ? "bg-rose-500" : "bg-amber-500"
                )}>
                  {sentiment[0]}
                </span>
                
                {/* Agent Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3.5 w-52 bg-zinc-950/95 text-white text-[10.5px] rounded-xl p-3.5 shadow-2xl border border-zinc-800 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 text-left leading-relaxed">
                  <p className="font-black flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-violet-400" /> {member.name}
                  </p>
                  <p className="text-zinc-550 font-bold uppercase tracking-wider text-[8px] mt-0.5">{member.role}</p>
                  <p className="mt-2 font-bold text-zinc-400">Focus: <span className="text-zinc-200">{member.focus}</span></p>
                  <p className="mt-1 font-bold text-zinc-400">Sentiment: <span className={cn(
                    "capitalize font-black",
                    sentiment === "bullish" ? "text-emerald-400" : sentiment === "bearish" ? "text-rose-400" : "text-amber-400"
                  )}>{sentiment} ({supportValue}% support)</span></p>
                  <p className="mt-1.5 font-semibold text-zinc-400 border-t border-zinc-850 pt-2">{member.tone}</p>
                </div>
              </div>

              {/* Title & Support progress indicator */}
              <div className="min-w-0 px-0.5 mt-2.5 w-full hidden sm:block">
                <p className="text-[10px] font-black truncate text-foreground/90 leading-tight">{member.name.split(" ")[0]}</p>
                <div className="h-1 bg-slate-200 dark:bg-zinc-850 rounded-full overflow-hidden mt-1.5 w-full relative">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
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

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-5 p-3.5 border-t border-border/50 pt-4 custom-scrollbar relative z-10 bg-white/10 dark:bg-black/5 rounded-2xl">
        {chat.map((msg, idx) => {
          const isVc = msg.role === "vc";
          const partner = SYNDICATE_MEMBERS.find(m => m.id === msg.agentId);
          const name = msg.agentName || partner?.name || "VC Partner";
          const avatar = msg.agentAvatar || partner?.avatar;
          const role = msg.agentRole || partner?.role || "Investor";
          const sentiment = msg.sentiment || "skeptical";

          return (
            <div
              key={idx}
              className={cn(
                "flex items-start gap-3 max-w-[85%] transition-all",
                isVc ? "" : "ml-auto flex-row-reverse"
              )}
            >
              <div
                className={cn(
                  "h-9 w-9 rounded-full flex items-center justify-center shrink-0 border overflow-hidden shadow-sm",
                  isVc 
                    ? sentiment === "bullish"
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : sentiment === "bearish"
                      ? "border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                      : "border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    : "bg-gradient-to-br from-blue-500 to-indigo-600 border-blue-600 text-white"
                )}
              >
                {isVc && avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img 
                    src={avatar} 
                    alt={name} 
                    className="h-full w-full object-cover" 
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      const p = e.currentTarget.parentElement;
                      if (p) p.innerText = name.charAt(0);
                    }}
                  />
                ) : isVc ? (
                  <Bot className="h-5 w-5" />
                ) : (
                  <User className="h-5 w-5" />
                )}
              </div>
              
              <div className="space-y-1.5 flex-1 min-w-0">
                {isVc && (
                  <div className="flex items-center gap-2 px-1 flex-wrap">
                    <span className="text-xs font-black text-slate-800 dark:text-zinc-200">{name}</span>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{role}</span>
                    <span className={cn(
                      "text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border leading-none shadow-sm",
                      sentiment === "bullish" 
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                        : sentiment === "bearish" 
                        ? "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400" 
                        : "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
                    )}>
                      {sentiment}
                    </span>
                  </div>
                )}
                
                <div
                  className={cn(
                    "rounded-[1.3rem] px-4 py-3 text-xs font-semibold leading-relaxed shadow-sm text-left relative",
                    isVc
                      ? "bg-white dark:bg-zinc-950 border border-border/70 text-slate-800 dark:text-zinc-200 rounded-tl-none"
                      : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none shadow-blue-500/10 shadow-lg"
                  )}
                >
                  {msg.content}
                </div>
              </div>
            </div>
          );
        })}
 
        {isPending && (
          <div className="flex items-start gap-3 max-w-[85%]">
            <div className="h-9 w-9 rounded-full bg-violet-100 border border-violet-200 dark:bg-violet-950/40 dark:border-violet-900 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
              <Bot className="h-5 w-5 animate-pulse" />
            </div>
            <div className="space-y-1.5 text-left flex-1 min-w-0">
              <span className="text-[9.5px] font-black text-muted-foreground px-1 uppercase tracking-widest animate-pulse">
                {activeAgent.name} is evaluating...
              </span>
              <div className="rounded-[1.3rem] rounded-tl-none px-4 py-3 bg-white dark:bg-zinc-950 border border-border/70 text-slate-800 dark:text-zinc-200 flex items-center gap-2 shadow-sm w-fit">
                <span className="h-1.5 w-1.5 bg-violet-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 bg-violet-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 bg-violet-500 rounded-full animate-bounce" />
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900/30 p-3.5 flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-xs text-red-800 dark:text-red-300 font-semibold">{error}</p>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Input Form & Speech Soundwave visualization */}
      <div className="border-t border-border/60 pt-4 relative z-10">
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
                  ? "bg-rose-500/10 text-rose-500 border-rose-500/30 hover:bg-rose-500/20 hover:text-rose-600 animate-pulse shadow-md shadow-rose-500/10"
                  : "text-muted-foreground hover:bg-slate-150 dark:hover:bg-zinc-800"
              )}
              title={isRecording ? "Stop recording speech" : "Start speaking pitch (transcribe)"}
            >
              {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
          )}
          
          <div className="relative flex-1 flex items-center min-w-0">
            <Input
              required
              placeholder={isRecording ? "Listening... speak clearly" : "Type your answer or speak..."}
              value={inputVal}
              onChange={(e: any) => setInputVal(e.target.value)}
              className="h-11 rounded-xl flex-1 bg-white/70 dark:bg-zinc-950/70 border-border/80 pl-4 pr-16 font-semibold text-xs text-slate-800 dark:text-zinc-200 focus-visible:ring-blue-500/5 focus-visible:border-blue-500/50 transition-all"
              disabled={isPending}
            />

            {/* Glowing sound wave equalizer graph showing speech state */}
            {isRecording && (
              <div className="absolute right-3.5 flex items-end gap-0.5 h-4.5 bg-transparent">
                <span className="w-[2.5px] h-3.5 bg-rose-500 rounded-full animate-soundwave-1 origin-bottom" />
                <span className="w-[2.5px] h-4.5 bg-rose-500 rounded-full animate-soundwave-2 origin-bottom" />
                <span className="w-[2.5px] h-2.5 bg-rose-500 rounded-full animate-soundwave-3 origin-bottom" />
                <span className="w-[2.5px] h-5 bg-rose-500 rounded-full animate-soundwave-4 origin-bottom" />
                <span className="w-[2.5px] h-3 bg-rose-500 rounded-full animate-soundwave-5 origin-bottom" />
              </div>
            )}
          </div>
          
          <Button
            type="submit"
            disabled={!inputVal.trim() || isPending}
            className="h-11 w-11 rounded-xl bg-blue-600 text-white hover:bg-blue-700 font-black shrink-0 transition-all shadow-lg hover:shadow-blue-500/25 active:scale-[0.98]"
          >
            <Send className="h-4.5 w-4.5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
