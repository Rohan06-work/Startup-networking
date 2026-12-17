"use client";

import React, { useState, useTransition } from "react";
import { Sparkles, Cpu, Copy, Check, ShieldAlert, BadgeCent } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { generateBuildFeedback, estimateStackCost } from "@/lib/actions/shipyard.actions";
import { Button } from "../ui/button";

interface PostAiReviewProps {
  postId: string;
  stackTags: string[];
  content: string;
}

export function PostAiReview({ postId, stackTags, content }: PostAiReviewProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [costs, setCosts] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    if (!isOpen && !feedback) {
      startTransition(async () => {
        const [feedbackRes, costRes] = await Promise.all([
          generateBuildFeedback(postId),
          estimateStackCost(stackTags, content),
        ]);

        if (feedbackRes.data) {
          setFeedback(feedbackRes.data.feedback);
        }
        if (costRes.data) {
          setCosts(costRes.data.costReport);
        }
      });
    }
    setIsOpen(!isOpen);
  };

  const extractBootstrapScript = (text: string): string => {
    const match = text.match(/```bash([\s\S]*?)```/);
    if (match && match[1]) {
      return match[1].trim();
    }
    const rawMatch = text.match(/```([\s\S]*?)```/);
    if (rawMatch && rawMatch[1]) {
      return rawMatch[1].trim();
    }
    return `# Bootstrap fork\ncd startupsync-fork\nnpm install ${stackTags.join(" ")}`;
  };

  const handleCopyForkScript = () => {
    if (!feedback) return;
    const script = extractBootstrapScript(feedback);
    navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-3.5 border-t border-white/5 pt-3.5">
      <button
        onClick={handleToggle}
        className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-600/10 text-violet-600 dark:text-violet-400 px-4 py-2 text-xs font-bold hover:bg-violet-600/20 active:scale-[0.98] transition-all"
      >
        <Cpu className={`h-4 w-4 ${isPending ? "animate-spin" : "animate-pulse"}`} />
        {isPending ? "Analyzing Architecture..." : feedback ? "Toggle AI Stack Review" : "Request AI Stack Review"}
      </button>

      <AnimatePresence>
        {isOpen && (feedback || costs) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 rounded-2xl border border-violet-500/15 bg-violet-500/[0.02] p-4 text-left space-y-4 overflow-hidden"
          >
            {/* Costs Breakdown */}
            {costs && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-violet-600 dark:text-violet-400 tracking-wider">
                  <BadgeCent className="h-4 w-4" /> Cost Estimation Engine
                </div>
                <div className="prose prose-sm dark:prose-invert max-w-none text-xs text-zinc-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                  {costs}
                </div>
              </div>
            )}

            {/* Critique Feedback */}
            {feedback && (
              <div className="space-y-3 pt-3 border-t border-white/5">
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-violet-600 dark:text-violet-400 tracking-wider">
                  <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400 animate-pulse" /> Architecture Critique
                </div>
                <div className="prose prose-sm dark:prose-invert max-w-none text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap">
                  {feedback.replace(/```bash[\s\S]*?```/g, "").trim() /* remove script block from text display */}
                </div>

                {/* Fork Stack Shell Script block */}
                <div className="mt-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] uppercase tracking-wider text-zinc-550 font-bold">Fork This Stack Shell Script</span>
                    <button
                      onClick={handleCopyForkScript}
                      className="text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:text-violet-300 flex items-center gap-1"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied Script
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy Bootstrap Code
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="rounded-xl border border-border/80 bg-card dark:bg-zinc-950 p-3.5 font-mono text-[10.5px] text-emerald-600 dark:text-emerald-400 overflow-x-auto select-all max-h-48 custom-scrollbar">
                    {extractBootstrapScript(feedback)}
                  </pre>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
