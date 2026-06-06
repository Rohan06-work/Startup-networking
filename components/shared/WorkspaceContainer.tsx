"use client";

import React, { useState, useTransition } from "react";
import { 
  FileText, Plus, Sparkles, Send, Share2, Eye, EyeOff, Trash2, 
  Copy, ExternalLink, Edit, Check, ArrowRight, Loader2, BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  generateAiFounderAssetWithState,
  updateAiFounderAsset, 
  toggleAiFounderAssetPublic, 
  deleteAiFounderAsset, 
  refineAiFounderAsset 
} from "@/lib/actions/growth.actions";
import { SubmitButton } from "./SubmitButton";
import { Asset } from "@/src/domain/entities/Asset";

// Custom simple Markdown Parser
function parseMarkdown(md: string) {
  if (!md) return "";
  let html = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Headers
  html = html.replace(/^### (.*$)/gim, '<h4 class="text-base font-bold text-foreground mt-4 mb-2">$1</h4>');
  html = html.replace(/^## (.*$)/gim, '<h3 class="text-lg font-black text-foreground mt-5 mb-2.5">$1</h3>');
  html = html.replace(/^# (.*$)/gim, '<h2 class="text-2xl font-black text-gradient mt-6 mb-3">$1</h2>');

  // Bold / Italic
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-extrabold text-foreground">$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em class="italic text-muted-foreground">$1</em>');

  // Code block
  html = html.replace(/```([\s\S]*?)```/gm, '<pre class="bg-zinc-950 text-zinc-150 p-4 rounded-xl font-mono text-xs my-4 overflow-x-auto border border-white/5">$1</pre>');
  html = html.replace(/`([^`]+)`/g, '<code class="bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded font-mono text-xs text-blue-600 dark:text-blue-400 border border-black/5 dark:border-white/5">$1</code>');

  // Bullet points
  html = html.replace(/^\s*-\s+(.*$)/gim, '<li class="ml-4 list-disc text-sm text-zinc-600 dark:text-zinc-300 mb-1">$1</li>');
  html = html.replace(/^\s*\*\s+(.*$)/gim, '<li class="ml-4 list-disc text-sm text-zinc-600 dark:text-zinc-300 mb-1">$1</li>');

  // Line breaks
  html = html.replace(/\n$/gim, "<br />");

  return html;
}

interface WorkspaceContainerProps {
  initialAssets: Asset[];
  userId: string;
}

const TOOLS = [
  "startup page generator",
  "pitch deck outline",
  "job description",
  "cofounder matching brief",
  "idea validation checklist",
  "roadmap planner",
  "GTM strategy",
  "landing page audit",
];

export function WorkspaceContainer({ initialAssets, userId }: WorkspaceContainerProps) {
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [activeAssetId, setActiveAssetId] = useState<string | null>(
    initialAssets.length > 0 ? initialAssets[0].id : null
  );
  
  // Tab states for active doc: "preview" | "edit"
  const [docTab, setDocTab] = useState<"preview" | "edit">("preview");
  
  // Modal for new asset creation toggle
  const [isCreating, setIsCreating] = useState(initialAssets.length === 0);
  
  // Pending transitions
  const [isRefining, startRefineTransition] = useTransition();
  const [isSaving, startSaveTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [isTogglingShare, startShareTransition] = useTransition();
  const [isGeneratingNew, startGenerateTransition] = useTransition();
  
  // Custom states for active doc edits
  const [editTitle, setEditTitle] = useState("");
  const [editOutput, setEditOutput] = useState("");
  
  // AI Refine input box
  const [refineText, setRefineText] = useState("");
  
  // Copy feedback state
  const [copied, setCopied] = useState(false);
  const [copyShare, setCopyShare] = useState(false);

  // Form error/success banner for new asset generator
  const [newAssetError, setNewAssetError] = useState("");

  const activeAsset = assets.find((a) => a.id === activeAssetId) || null;

  // Initialize edit fields when active asset changes
  React.useEffect(() => {
    if (activeAsset) {
      setEditTitle(activeAsset.title);
      setEditOutput(activeAsset.output);
      setDocTab("preview");
    }
  }, [activeAssetId, assets]);

  // Handle manual saving
  const handleSaveDoc = () => {
    if (!activeAsset) return;
    startSaveTransition(async () => {
      const res = await updateAiFounderAsset(activeAsset.id, editTitle, editOutput);
      if (res.error) {
        alert("Failed to save: " + res.error);
      } else {
        setAssets(prev => prev.map(a => a.id === activeAsset.id ? { ...a, title: editTitle, output: editOutput } : a));
      }
    });
  };

  // Handle public toggle
  const handleToggleShare = (isPublic: boolean) => {
    if (!activeAsset) return;
    startShareTransition(async () => {
      const res = await toggleAiFounderAssetPublic(activeAsset.id, isPublic);
      if (res.error) {
        alert("Share toggle failed: " + res.error);
      } else {
        setAssets(prev => prev.map(a => a.id === activeAsset.id ? { ...a, is_public: isPublic } : a));
      }
    });
  };

  // Handle asset delete
  const handleDeleteDoc = () => {
    if (!activeAsset) return;
    if (!confirm("Are you sure you want to delete this document? This action is irreversible.")) return;

    startDeleteTransition(async () => {
      const res = await deleteAiFounderAsset(activeAsset.id);
      if (res.error) {
        alert("Failed to delete: " + res.error);
      } else {
        const remaining = assets.filter((a) => a.id !== activeAsset.id);
        setAssets(remaining);
        if (remaining.length > 0) {
          setActiveAssetId(remaining[0].id);
        } else {
          setActiveAssetId(null);
          setIsCreating(true);
        }
      }
    });
  };

  // Handle AI refinement
  const handleRefineDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAsset || !refineText.trim()) return;

    startRefineTransition(async () => {
      const res = await refineAiFounderAsset(activeAsset.id, refineText);
      if (res.error || !res.data) {
        alert("AI Refinement failed: " + (res.error || "No response"));
      } else {
        setEditOutput(res.data.output);
        setAssets(prev => prev.map(a => a.id === activeAsset.id ? { ...a, output: res.data.output } : a));
        setRefineText("");
      }
    });
  };

  // Create new AI asset form submission
  const handleGenerateNew = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNewAssetError("");
    const formData = new FormData(e.currentTarget);
    const tool = formData.get("tool") as string;
    const context = formData.get("context") as string;

    if (!tool || !context) return;

    startGenerateTransition(async () => {
      const res = await generateAiFounderAssetWithState({ status: "idle", message: "" }, formData);
      if (res.status === "error" || !res.output || !res.assetId) {
        setNewAssetError(res.message || "Failed to generate asset.");
      } else {
        // Successfully generated
        const newDoc: Asset = {
          id: res.assetId,
          profile_id: userId,
          startup_id: null,
          tool,
          title: `${tool.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")} (${new Date().toLocaleDateString()})`,
          context,
          output: res.output,
          is_public: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setAssets(prev => [newDoc, ...prev]);
        setActiveAssetId(newDoc.id);
        setIsCreating(false);
      }
    });
  };

  const copyToClipboard = (text: string, isShare: boolean = false) => {
    navigator.clipboard.writeText(text);
    if (isShare) {
      setCopyShare(true);
      setTimeout(() => setCopyShare(false), 2000);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-12 min-h-[calc(100vh-16rem)]">
      
      {/* 1. LEFT SIDEBAR: Assets List */}
      <aside className="lg:col-span-4 flex flex-col gap-4">
        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-[0_12px_24px_-18px_rgba(37,99,235,0.75)] hover:bg-blue-700 transition-all w-full active:scale-95"
        >
          <Plus className="h-4.5 w-4.5" />
          Create New Document
        </button>

        <div className="premium-glass-card rounded-3xl p-4 flex-1 flex flex-col gap-2 max-h-[600px] overflow-y-auto">
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-2 pb-2 border-b border-border/40">
            Saved Documents ({assets.length})
          </p>

          <div className="space-y-1.5 mt-2 flex-1">
            {assets.map((asset) => {
              const isActive = asset.id === activeAssetId && !isCreating;
              return (
                <button
                  key={asset.id}
                  onClick={() => {
                    setActiveAssetId(asset.id);
                    setIsCreating(false);
                  }}
                  className={`w-full flex items-start gap-3 p-3.5 rounded-2xl border transition-all text-left group ${
                    isActive
                      ? "border-blue-500/20 bg-blue-600/10 text-blue-700 dark:text-blue-400 font-bold"
                      : "border-transparent bg-transparent hover:bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <FileText className={`h-5 w-5 shrink-0 mt-0.5 ${
                    isActive ? "text-blue-600 dark:text-blue-400" : "text-zinc-400 group-hover:text-zinc-600"
                  }`} />
                  <div className="min-w-0">
                    <p className={`text-sm truncate leading-tight ${isActive ? "font-bold" : "font-semibold"}`}>
                      {asset.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-1 capitalize font-bold">
                      {asset.tool} • {new Date(asset.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </button>
              );
            })}

            {assets.length === 0 && (
              <div className="py-8 text-center text-xs text-muted-foreground font-semibold">
                No documents generated yet.
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* 2. CENTER PANEL: Generator or Editor */}
      <main className="lg:col-span-8 flex flex-col min-w-0">
        <AnimatePresence mode="wait">
          {isCreating ? (
            
            // ── A. Document Generator Form ──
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
                <h2 className="font-display text-2xl font-black text-foreground mt-3">Configure AI Workspace Document</h2>
                <p className="text-xs text-muted-foreground font-semibold mt-1">Specify target outputs and context to instantiate a live saved business asset.</p>
              </div>

              {newAssetError && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-xs font-bold text-red-500 text-left">
                  {newAssetError}
                </div>
              )}

              <form onSubmit={handleGenerateNew} className="space-y-5 text-left">
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Select AI Asset Template</label>
                  <select 
                    name="tool" 
                    required 
                    className="w-full rounded-xl border border-border/80 bg-background/50 px-4.5 py-3.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="" className="bg-card">Select a templates</option>
                    {TOOLS.map((t) => (
                      <option key={t} value={t} className="bg-card capitalize">{t}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Context & Instructions</label>
                  <textarea
                    name="context"
                    required
                    rows={8}
                    className="w-full rounded-xl border border-border/80 bg-background/50 px-4.5 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Provide details about your startup, value prop, stage, target audience, technical stack, or constraints. More detailed input produces better outcomes."
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  {assets.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="rounded-xl border border-border px-5 py-3 text-xs font-bold text-muted-foreground hover:bg-muted transition-all active:scale-95"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isGeneratingNew}
                    className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all disabled:opacity-50 active:scale-95"
                  >
                    {isGeneratingNew ? (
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
          ) : (
            
            // ── B. Document Viewer / Editor ──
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
                        {activeAsset?.tool}
                      </span>
                      {activeAsset?.is_public && (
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
                      onClick={handleSaveDoc}
                      className="h-9 px-3 rounded-lg border bg-card hover:bg-muted text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5"
                    >
                      <Check className="h-4 w-4" /> Save
                    </button>
                    <button
                      onClick={handleDeleteDoc}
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
                      { key: "preview", label: "Preview Mode", icon: BookOpen },
                      { key: "edit", label: "Edit Mode", icon: Edit },
                    ].map((tab) => {
                      const isActive = docTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          onClick={() => setDocTab(tab.key as any)}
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
                      onClick={() => copyToClipboard(editOutput)}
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
                          Copy MD
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Content Panel */}
                <div className="flex-1 flex flex-col min-h-[300px]">
                  {docTab === "preview" ? (
                    <div 
                      className="flex-1 p-4 rounded-xl bg-background/30 border overflow-y-auto max-h-[450px] text-zinc-800 dark:text-zinc-200 select-text leading-relaxed text-sm whitespace-pre-line text-left break-words"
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
                {activeAsset && (
                  <div className="border-t border-border/40 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-2">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleToggleShare(!activeAsset.is_public)}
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
                        <span className="text-[10px] font-mono text-muted-foreground truncate bg-zinc-100 dark:bg-zinc-900/60 px-2 py-1.5 rounded-lg border max-w-xs">
                          {`${window.location.origin}/s/shared-assets/${activeAsset.id}`}
                        </span>
                        <button
                          onClick={() => copyToClipboard(`${window.location.origin}/s/shared-assets/${activeAsset.id}`, true)}
                          className="h-8 w-8 rounded-lg border hover:bg-muted flex items-center justify-center shrink-0"
                          title="Copy Link"
                        >
                          {copyShare ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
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
                )}
              </div>

              {/* ── C. AI Document Refiner Chatbox ── */}
              <div className="premium-glass-card rounded-[2rem] p-4 text-left border border-blue-500/20 bg-blue-500/[0.01] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/[0.03] blur-3xl pointer-events-none" />
                <form onSubmit={handleRefineDoc} className="flex gap-2">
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
                    {isRefining ? (
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    ) : (
                      <Send className="h-4.5 w-4.5" />
                    )}
                  </button>
                </form>
                <div className="flex items-center gap-1.5 mt-2.5 px-1 text-[10px] text-muted-foreground font-semibold">
                  <Sparkles className="h-3 w-3 text-blue-500" />
                  <span>AI updates content in-place. Review & Save when satisfied.</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
