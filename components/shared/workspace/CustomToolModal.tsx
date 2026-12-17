"use client";

import React, { useState } from "react";
import { Sparkles, Plus, X } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { CustomTool } from "./workspace-markdown";

interface CustomToolModalProps {
  isOpen: boolean;
  onClose: () => void;
  customTools: CustomTool[];
  onDeleteCustomTool: (name: string) => void;
  onCreateCustomTool: (name: string, prompt: string) => void;
}

export function CustomToolModal({
  isOpen,
  onClose,
  customTools,
  onDeleteCustomTool,
  onCreateCustomTool,
}: CustomToolModalProps) {
  const [newToolName, setNewToolName] = useState("");
  const [newToolPrompt, setNewToolPrompt] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newToolName.trim() || !newToolPrompt.trim()) return;
    onCreateCustomTool(newToolName, newToolPrompt);
    setNewToolName("");
    setNewToolPrompt("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
          <div className="premium-glass-card rounded-[2rem] border border-white/20 bg-white dark:bg-zinc-950 p-6 md:p-8 max-w-md w-full shadow-2xl relative">
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-violet-600 dark:text-violet-400">
              <Sparkles className="h-3.5 w-3.5" /> Custom Prompt Studio
            </span>

            <h3 className="font-display text-xl font-black text-slate-900 dark:text-white mt-4">
              Create AI Custom Tool
            </h3>
            <p className="text-xs text-muted-foreground font-semibold mt-1">
              Configure a custom document engine template with your own instructions.
            </p>

            {/* Custom tools list */}
            {customTools.length > 0 && (
              <div className="mt-4 border-b pb-4 max-h-[140px] overflow-y-auto space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">
                  Your Templates
                </p>
                {customTools.map((ct) => (
                  <div
                    key={ct.name}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-zinc-900 border text-xs"
                  >
                    <span className="font-bold capitalize">{ct.name}</span>
                    <button
                      onClick={() => onDeleteCustomTool(ct.name)}
                      className="text-[10px] text-red-500 hover:underline font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <label className="block space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  Tool Name
                </span>
                <input
                  type="text"
                  value={newToolName}
                  onChange={(e) => setNewToolName(e.target.value)}
                  required
                  placeholder="e.g. 'series a press release'"
                  className="field-surface w-full text-xs h-10 px-3 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  AI Instructions Prompt Template
                </span>
                <textarea
                  value={newToolPrompt}
                  onChange={(e) => setNewToolPrompt(e.target.value)}
                  required
                  rows={4}
                  placeholder="e.g. 'Draft a press release highlighting our fundraising milestone. Target major tech journalists. Keep it factual and high-signal.'"
                  className="field-surface w-full text-xs p-3 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none font-medium leading-relaxed"
                />
              </label>

              <div className="mt-6 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border px-4.5 py-2.5 text-xs font-bold text-muted-foreground hover:bg-muted transition-all active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-violet-650 hover:bg-violet-700 text-white px-5 py-2.5 text-xs font-bold shadow-lg shadow-violet-500/10 transition-all active:scale-95 flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
