"use client";

import React from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { CustomTool } from "./workspace-markdown";

interface WorkspaceGeneratorProps {
  allTools: string[];
  customTools: CustomTool[];
  onOpenCustomTools: () => void;
  onGenerate: (e: React.FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  hasAssets: boolean;
  isGenerating: boolean;
  error: string;
}

export function WorkspaceGenerator({
  allTools,
  customTools,
  onOpenCustomTools,
  onGenerate,
  onCancel,
  hasAssets,
  isGenerating,
  error,
}: WorkspaceGeneratorProps) {
  return (
    <motion.div
      key="generator"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="premium-glass-card rounded-[2rem] p-6 sm:p-8 flex flex-col gap-6"
    >
      <div className="text-left border-b border-border/40 pb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">
          <Sparkles className="h-3.5 w-3.5" /> AI Engine
        </span>
        <h2 className="font-display text-2xl font-black text-foreground mt-3">
          Configure AI Workspace Document
        </h2>
        <p className="text-xs text-muted-foreground font-semibold mt-1">
          Specify target outputs and context to instantiate a live saved business asset.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-xs font-bold text-red-500 text-left">
          {error}
        </div>
      )}

      <form onSubmit={onGenerate} className="space-y-5 text-left">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              Select AI Asset Template
            </label>
            <button
              type="button"
              onClick={onOpenCustomTools}
              className="text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:underline"
            >
              + Create Custom Prompt Template
            </button>
          </div>
          <select
            name="tool"
            required
            className="w-full rounded-xl border border-border/80 bg-background/50 px-4.5 py-3.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 capitalize"
          >
            <option value="" className="bg-card">
              Select a template
            </option>
            {allTools.map((t: string) => (
              <option key={t} value={t} className="bg-card">
                {t} {customTools.some((ct) => ct.name === t) ? " (Custom)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
            Context & Instructions
          </label>
          <textarea
            name="context"
            required
            rows={8}
            className="w-full rounded-xl border border-border/80 bg-background/50 px-4.5 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Provide details about your startup, value prop, stage, target audience, technical stack, or constraints. More detailed input produces better outcomes."
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          {hasAssets && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-border px-5 py-3 text-xs font-bold text-muted-foreground hover:bg-muted transition-all active:scale-95"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isGenerating}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all disabled:opacity-50 active:scale-95"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating Asset...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-white animate-pulse" />
                Generate & Save Document
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
