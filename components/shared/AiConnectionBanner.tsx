"use client";

import { useEffect, useState } from "react";
import { Sparkles, AlertCircle, KeyRound, ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { getUserKeysState } from "@/lib/actions/key.actions";
import { motion, AnimatePresence } from "framer-motion";

export function AiConnectionBanner() {
  const [status, setStatus] = useState<{ hasGeminiKey: boolean; hasOpenaiKey: boolean } | null>(null);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    getUserKeysState().then((res) => {
      if (res.data) {
        setStatus(res.data);
      }
    });
  }, []);

  if (status === null || isDismissed) return null;

  const hasKey = status.hasGeminiKey || status.hasOpenaiKey;
  const providerLabel =
    status.hasGeminiKey && status.hasOpenaiKey
      ? "Gemini + OpenAI"
      : status.hasOpenaiKey
        ? "OpenAI"
        : "Gemini";

  return (
    <AnimatePresence>
      {!hasKey ? (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, height: 0 }}
          className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-gradient-to-r from-amber-500/[0.04] to-orange-500/[0.04] backdrop-blur-md p-5 text-left mb-6 flex flex-wrap items-center justify-between gap-4 shadow-xl"
        >
          {/* Ambient Glow */}
          <div className="absolute -left-12 -top-12 h-32 w-32 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />
          
          <div className="flex items-start gap-3.5 relative z-10">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-400 shadow-md">
              <AlertCircle className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-800 dark:text-zinc-100 flex items-center gap-2">
                AI Sandbox Active (Local Heuristics Engine)
              </h4>
              <p className="text-xs text-muted-foreground font-semibold mt-1 max-w-2xl leading-relaxed">
                You are currently running in the offline, rules-based engine. Add your personal Gemini or OpenAI API key in Settings to unlock real-time intelligence, live pitch critiques, and co-founder matchmaking.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 relative z-10 shrink-0">
            <Link
              href="/dashboard/settings"
              className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 px-4.5 py-2.5 text-xs font-bold text-white shadow-lg shadow-amber-500/15 hover:shadow-amber-500/25 transition-all flex items-center gap-1.5 active:scale-95"
            >
              <KeyRound className="h-4 w-4" />
              Plug in API Key
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              onClick={() => setIsDismissed(true)}
              className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
              title="Dismiss banner"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, height: 0 }}
          className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-r from-emerald-500/[0.03] to-teal-500/[0.03] backdrop-blur-md p-4 text-left mb-6 flex flex-wrap items-center justify-between gap-4 shadow-xl"
        >
          {/* Ambient Glow */}
          <div className="absolute -left-12 -top-12 h-32 w-32 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
          
          <div className="flex items-center gap-3.5 relative z-10">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 shadow-md">
              <Sparkles className="h-5 w-5 text-emerald-500 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-800 dark:text-zinc-100 flex items-center gap-2">
                Live AI Engine Active ({providerLabel})
              </h4>
              <p className="text-xs text-muted-foreground font-semibold mt-0.5 leading-relaxed">
                Your private workspace configurations are validated. Startup matchmaking, resume tailoring, and pitch validation are powered by live LLMs.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 relative z-10 shrink-0">
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
              Live Connected
            </span>
            <button
              onClick={() => setIsDismissed(true)}
              className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
              title="Dismiss banner"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
