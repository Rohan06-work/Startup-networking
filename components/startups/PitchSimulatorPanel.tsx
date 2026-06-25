"use client";

import React, { useState, useEffect, useRef, useTransition } from "react";
import { Mic, MicOff, Send, MessageSquare, AlertCircle, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initiatePitchSimulation, submitSimulatorAnswer } from "@/lib/actions/pitch-simulator.actions";

interface ChatMessage {
  role: "vc" | "founder";
  content: string;
}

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

  return (
    <div className="rounded-[2rem] border border-border bg-card p-6 shadow-xl space-y-4 text-left flex flex-col h-[580px] justify-between">
      {/* Header */}
      <div className="flex items-center justify-between border-b pb-3.5">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-violet-500" />
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
              VC Simulator Meeting
            </h3>
            <p className="text-[10px] font-bold text-muted-foreground uppercase">
              Partner Q&amp;A (With Objection Memory)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400">Live Session</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 p-2 custom-scrollbar">
        {chat.map((msg, idx) => {
          const isVc = msg.role === "vc";
          return (
            <div
              key={idx}
              className={`flex items-start gap-2.5 max-w-[85%] ${
                isVc ? "" : "ml-auto flex-row-reverse"
              }`}
            >
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 border ${
                  isVc
                    ? "bg-violet-100 border-violet-200 dark:bg-violet-950/40 dark:border-violet-900 text-violet-600 dark:text-violet-400"
                    : "bg-slate-150 border-slate-250 dark:bg-zinc-900 dark:border-zinc-800 text-slate-700 dark:text-zinc-300"
                }`}
              >
                {isVc ? <Bot className="h-4.5 w-4.5" /> : <User className="h-4.5 w-4.5" />}
              </div>
              <div
                className={`rounded-2xl px-4 py-2.5 text-xs font-semibold leading-relaxed shadow-xs ${
                  isVc
                    ? "bg-zinc-100 dark:bg-zinc-900 text-slate-800 dark:text-zinc-200"
                    : "bg-blue-600 text-white"
                }`}
              >
                {msg.content}
              </div>
            </div>
          );
        })}

        {isPending && (
          <div className="flex items-start gap-2.5 max-w-[85%]">
            <div className="h-8 w-8 rounded-full bg-violet-100 border border-violet-200 dark:bg-violet-950/40 dark:border-violet-900 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
              <Bot className="h-4.5 w-4.5" />
            </div>
            <div className="rounded-2xl px-4 py-2.5 bg-zinc-100 dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 shadow-xs">
              <span className="h-1.5 w-1.5 bg-violet-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 bg-violet-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 bg-violet-400 rounded-full animate-bounce" />
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900/30 p-3 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-xs text-red-800 dark:text-red-300 font-semibold">{error}</p>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Input controls */}
      <form onSubmit={handleSend} className="border-t pt-3 flex gap-2 items-center">
        {speechSupported && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={toggleRecording}
            className={`h-11 w-11 rounded-xl shrink-0 ${
              isRecording
                ? "bg-rose-500/10 text-rose-500 border-rose-500/30 hover:bg-rose-500/20 hover:text-rose-600 animate-pulse"
                : "text-muted-foreground hover:bg-slate-100 dark:hover:bg-white/5"
            }`}
            title={isRecording ? "Stop recording speech" : "Start speaking pitch (transcribe)"}
          >
            {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </Button>
        )}
        <Input
          required
          placeholder={isRecording ? "Listening... speak clearly" : "Type your answer or speak..."}
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          className="h-11 rounded-xl flex-1 bg-white/50 dark:bg-white/5 font-semibold text-xs"
          disabled={isPending}
        />
        <Button
          type="submit"
          disabled={!inputVal.trim() || isPending}
          className="h-11 w-11 rounded-xl bg-blue-600 text-white hover:bg-blue-700 font-black shrink-0"
        >
          <Send className="h-4.5 w-4.5" />
        </Button>
      </form>
    </div>
  );
}
