"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Orbit, Check, AlertCircle } from "lucide-react";
import { regenerateMyMatches } from "@/lib/actions/growth.actions";
import { Button } from "@/components/ui/button";

const LOADING_STATUSES = [
  "Scanning stack tags...",
  "Calibrating synergy matrices...",
  "Running Jaccard indexes...",
  "Aligning local ecosystem nodes...",
  "Rendering final pipelines..."
];

export function RegenerateMatchesButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);
  const [resultState, setResultState] = useState<"idle" | "success" | "error">("idle");
  const [matchesCount, setMatchesCount] = useState(0);

  // Status cycler during matching execution
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setStatusIndex((prev) => (prev + 1) % LOADING_STATUSES.length);
      }, 1500);
    } else {
      setStatusIndex(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleRegenerate = async () => {
    if (loading) return;
    setLoading(true);
    setResultState("idle");

    try {
      const res = await regenerateMyMatches();
      if (res?.error) {
        setResultState("error");
      } else {
        setMatchesCount(res?.data?.created ?? 0);
        setResultState("success");
        router.refresh();
      }
    } catch {
      setResultState("error");
    } finally {
      setLoading(false);
      // Reset result state back to idle after a brief showing
      setTimeout(() => {
        setResultState("idle");
      }, 4000);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
      <Button
        onClick={handleRegenerate}
        disabled={loading}
        className={`relative overflow-hidden h-11 px-5 rounded-2xl font-bold transition-all duration-300 shadow-md text-xs active:scale-95 ${
          loading
            ? "bg-card/80 dark:bg-zinc-900 border border-border/80 text-zinc-400 cursor-default"
            : resultState === "success"
            ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/10"
            : resultState === "error"
            ? "bg-destructive hover:bg-destructive/95 text-white"
            : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/10 hover:shadow-blue-500/20"
        }`}
      >
        <span className="relative z-10 flex items-center gap-1.5 justify-center">
          {loading ? (
            <>
              <Orbit className="h-4 w-4 animate-spin text-blue-600 dark:text-blue-400" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={statusIndex}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2 }}
                  className="font-mono text-[10px] text-zinc-300 tracking-tight"
                >
                  {LOADING_STATUSES[statusIndex]}
                </motion.span>
              </AnimatePresence>
            </>
          ) : resultState === "success" ? (
            <>
              <Check className="h-4 w-4 animate-bounce" />
              <span>Aligned {matchesCount} Nodes</span>
            </>
          ) : resultState === "error" ? (
            <>
              <AlertCircle className="h-4 w-4" />
              <span>Calibrate Failed</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 animate-pulse text-blue-200" />
              <span>Recalibrate Synergy Matrix</span>
            </>
          )}
        </span>
        {/* Glow sweeping effect when loading */}
        {loading && (
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/10 to-blue-500/0 animate-shimmer" />
        )}
      </Button>
      
      {/* Light status tag helper */}
      <AnimatePresence>
        {resultState === "success" && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="text-[10px] font-black uppercase tracking-widest text-emerald-500 dark:text-emerald-400 animate-pulse"
          >
            ✓ Matrices synchronized in real time
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
