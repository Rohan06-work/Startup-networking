"use client";

import React from "react";
import {
  Check,
  Copy,
  Download,
  Edit,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  BookOpen,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { motion } from "framer-motion";
import { Asset } from "@/src/domain/entities/Asset";
import { parseMarkdown } from "./workspace-markdown";

interface WorkspaceEditorProps {
  activeAsset: Asset;
  editTitle: string;
  setEditTitle: (val: string) => void;
  editOutput: string;
  setEditOutput: (val: string) => void;
  docTab: "preview" | "edit";
  setDocTab: (val: "preview" | "edit") => void;
  isSaving: boolean;
  isDeleting: boolean;
  isTogglingShare: boolean;
  isRefining: boolean;
  refineText: string;
  setRefineText: (val: string) => void;
  copied: boolean;
  copyShare: boolean;
  onSave: () => void;
  onDelete: () => void;
  onToggleShare: (isPublic: boolean) => void;
  onRefine: (e: React.FormEvent) => void;
  onExport: (format: "md" | "txt") => void;
  onCopy: (text: string, isShare?: boolean) => void;
}

export function WorkspaceEditor({
  activeAsset,
  editTitle,
  setEditTitle,
  editOutput,
  setEditOutput,
  docTab,
  setDocTab,
  isSaving,
  isDeleting,
  isTogglingShare,
  isRefining,
  refineText,
  setRefineText,
  copied,
  copyShare,
  onSave,
  onDelete,
  onToggleShare,
  onRefine,
  onExport,
  onCopy,
}: WorkspaceEditorProps) {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const shareUrl = `${origin}/s/shared-assets/${activeAsset.id}`;

  return (
    <motion.div
      key="viewer"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex-1 flex flex-col gap-6"
    >
      <div className="premium-glass-card rounded-[2rem] p-6 sm:p-7 flex flex-col gap-5 flex-1 text-left relative">
        {/* Save Loading State Overlay */}
        {(isSaving || isDeleting || isTogglingShare) && (
          <div className="absolute inset-0 bg-background/40 backdrop-blur-xs rounded-[2rem] flex items-center justify-center z-20">
            <div className="bg-card/90 rounded-2xl border p-4 shadow-xl flex items-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
              <span className="text-xs font-bold text-muted-foreground">Saving updates...</span>
            </div>
          </div>
        )}

        {/* Workspace Document Header */}
        <header className="flex flex-col gap-4 border-b border-border/40 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="rounded bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-[9px] font-black uppercase text-blue-600 dark:text-blue-400 tracking-wide capitalize">
                {activeAsset.tool}
              </span>
              {activeAsset.is_public && (
                <span className="rounded bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[9px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wide flex items-center gap-0.5">
                  <Eye className="h-3 w-3" /> Shared
                </span>
              )}
            </div>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full bg-transparent border-0 border-b border-transparent hover:border-border/60 focus:border-blue-500 focus:outline-none font-display text-xl font-black text-foreground mt-1 px-0 py-0.5 leading-tight transition-colors"
              placeholder="Untitled Document"
            />
          </div>

          {/* Top Bar Actions */}
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <button
              onClick={onSave}
              className="h-9 px-3 rounded-lg border bg-card hover:bg-muted text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5"
            >
              <Check className="h-4 w-4 text-emerald-500" /> Save
            </button>
            <button
              onClick={onDelete}
              className="h-9 w-9 rounded-lg border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-500 transition-all active:scale-95 flex items-center justify-center"
              title="Delete document"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Tab Switcher: Preview vs Raw Edit */}
        <div className="flex items-center justify-between border-b border-border/40 pb-2">
          <div className="flex gap-1.5">
            {[
              { key: "preview" as const, label: "Preview Mode", icon: BookOpen },
              { key: "edit" as const, label: "Edit Mode", icon: Edit },
            ].map((tab) => {
              const isActive = docTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setDocTab(tab.key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    isActive
                      ? "bg-zinc-100 dark:bg-zinc-900 border border-border/40 text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <tab.icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onExport("md")}
              className="h-8 px-2.5 rounded-lg border hover:bg-muted text-[10px] font-bold text-muted-foreground hover:text-foreground transition-all flex items-center gap-1"
              title="Export Markdown"
            >
              <Download className="h-3.5 w-3.5 text-blue-500" />
              MD
            </button>
            <button
              onClick={() => onExport("txt")}
              className="h-8 px-2.5 rounded-lg border hover:bg-muted text-[10px] font-bold text-muted-foreground hover:text-foreground transition-all flex items-center gap-1"
              title="Export Text"
            >
              <Download className="h-3.5 w-3.5 text-zinc-500" />
              TXT
            </button>
            <button
              onClick={() => onCopy(editOutput)}
              className="h-8 px-2.5 rounded-lg border hover:bg-muted text-[10px] font-bold text-muted-foreground hover:text-foreground transition-all flex items-center gap-1"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Content Panel */}
        <div className="flex-1 flex flex-col min-h-[300px]">
          {docTab === "preview" ? (
            <div
              className="flex-1 p-4 rounded-xl bg-background/30 border overflow-y-auto max-h-[400px] text-zinc-800 dark:text-zinc-200 select-text leading-relaxed text-sm whitespace-pre-line text-left break-words markdown-preview"
              dangerouslySetInnerHTML={{ __html: parseMarkdown(editOutput) }}
            />
          ) : (
            <textarea
              value={editOutput}
              onChange={(e) => setEditOutput(e.target.value)}
              className="flex-1 w-full p-4 rounded-xl bg-background/30 border border-border focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-xs text-foreground resize-none min-h-[350px]"
              placeholder="Write your document content here in Markdown..."
            />
          )}
        </div>

        {/* Sharing Block */}
        <div className="border-t border-border/40 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-2">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onToggleShare(!activeAsset.is_public)}
              className={`h-9 px-3.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeAsset.is_public
                  ? "bg-emerald-600/10 text-emerald-600 border border-emerald-500/25 hover:bg-emerald-600/20"
                  : "bg-zinc-100 dark:bg-zinc-900 border border-border/60 text-muted-foreground hover:text-foreground"
              }`}
            >
              {activeAsset.is_public ? (
                <>
                  <Eye className="h-4 w-4" /> Public Link Enabled
                </>
              ) : (
                <>
                  <EyeOff className="h-4 w-4" /> Private (Click to share)
                </>
              )}
            </button>
          </div>

          {activeAsset.is_public && (
            <div className="flex items-center gap-2 flex-1 sm:justify-end min-w-0">
              <span className="text-[10px] font-mono text-muted-foreground truncate bg-zinc-100 dark:bg-card/60 px-2 py-1.5 rounded-lg border max-w-xs">
                {shareUrl}
              </span>
              <button
                onClick={() => onCopy(shareUrl, true)}
                className="h-8 w-8 rounded-lg border hover:bg-muted flex items-center justify-center shrink-0"
                title="Copy Link"
              >
                {copyShare ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4 text-muted-foreground" />
                )}
              </button>
              <a
                href={`/s/shared-assets/${activeAsset.id}`}
                target="_blank"
                rel="noreferrer"
                className="h-8 w-8 rounded-lg border hover:bg-muted flex items-center justify-center shrink-0 text-muted-foreground hover:text-foreground"
                title="Open Share Link"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* AI Document Refiner Chatbox */}
      <div className="premium-glass-card rounded-[2rem] p-4 text-left border border-blue-500/20 bg-blue-500/[0.01] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/[0.03] blur-3xl pointer-events-none" />
        <form onSubmit={onRefine} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={refineText}
              onChange={(e) => setRefineText(e.target.value)}
              disabled={isRefining}
              placeholder=" Tweak this with AI... (e.g. 'Make it more investor-focused', 'Format as presentation slides')"
              className="w-full bg-background/50 border border-border/80 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
            />
            <div className="absolute right-3.5 top-3.5 text-blue-500">
              <Sparkles className="h-4 w-4 animate-pulse" />
            </div>
          </div>
          <button
            type="submit"
            disabled={isRefining || !refineText.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 flex items-center justify-center transition-all disabled:opacity-40 active:scale-95 shrink-0"
          >
            {isRefining ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <Send className="h-4.5 w-4.5" />}
          </button>
        </form>
        <div className="flex items-center gap-1.5 mt-2.5 px-1 text-[10px] text-muted-foreground font-semibold">
          <Sparkles className="h-3 w-3 text-blue-500" />
          <span>AI updates content in-place. Review & Save when satisfied.</span>
        </div>
      </div>
    </motion.div>
  );
}
