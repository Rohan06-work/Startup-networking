"use client";

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Image as ImageIcon, Zap, Send, Trash, X, CheckCircle2 } from "lucide-react";
import { createPost } from "@/lib/actions/social.actions";
import type { Profile } from "@/src/domain/entities/Profile";

interface CreatePostProps {
  user: Pick<Profile, "username" | "full_name" | "avatar_url">;
  isPosting?: boolean;
  onPostSubmitted?: () => void;
  defaultAiBuild?: boolean;
  contextLabel?: string;
  placeholder?: string;
  completedMilestones?: any[];
}

export function CreatePost({
  user,
  isPosting = false,
  onPostSubmitted,
  defaultAiBuild = false,
  contextLabel,
  placeholder,
  completedMilestones = [],
}: CreatePostProps) {
  const [content, setContent] = useState("");
  const [isAiBuild, setIsAiBuild] = useState(defaultAiBuild);
  const [toolName, setToolName] = useState("");
  const [useCase, setUseCase] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [stackTags, setStackTags] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [isAddingPhoto, setIsAddingPhoto] = useState(false);
  const [customPhotoUrl, setCustomPhotoUrl] = useState("");
  const [promptIndex, setPromptIndex] = useState(0);
  const [visibility, setVisibility] = useState<
    "public" | "members" | "connections" | "private"
  >("public");

  const MOMENTUM_PROMPTS = [
    "What did you ship today?",
    "Any blockers the network can help with?",
    "Share your latest metric win...",
    "What is your biggest learning this week?",
    "Looking for early feedback on a feature?"
  ];

  useEffect(() => {
    if (isAiBuild) return;
    const interval = setInterval(() => {
      setPromptIndex((prev) => (prev + 1) % MOMENTUM_PROMPTS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isAiBuild]);

  const STOCK_IMAGES = [
    {
      name: "Workspace",
      url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
      preview: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=120&q=80",
    },
    {
      name: "Developer",
      url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
      preview: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=120&q=80",
    },
    {
      name: "Metrics",
      url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
      preview: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=120&q=80",
    },
    {
      name: "Success",
      url: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80",
      preview: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=120&q=80",
    },
  ];
  const quickTemplates = [
    "Need feedback: I am building [tool] for [audience]. My blocker is [problem]. Looking for advice on [topic].",
    "Repo review request: Here is my repo + stack. Please review architecture/perf/security and suggest next priorities.",
    "Shipping update: This week I shipped [feature]. Before/after impact: [metric]. Next milestone: [goal].",
  ];

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append("content", content);
    formData.append("type", isAiBuild ? "ai_build" : "text");
    formData.append("visibility", visibility);
    if (isAiBuild) {
      formData.append("ai_tool_name", toolName);
      formData.append("ai_use_case", useCase);
      formData.append("ai_demo_url", demoUrl);
      formData.append("ai_repo_url", repoUrl);
      formData.append("ai_stack_tags", stackTags);
    }

    mediaUrls.forEach((url) => {
      formData.append("media_urls", url);
    });
    
    const result = await createPost(formData);

    if ("error" in result && result.error) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    setContent("");
    setToolName("");
    setUseCase("");
    setDemoUrl("");
    setRepoUrl("");
    setStackTags("");
    setMediaUrls([]);
    setIsAddingPhoto(false);
    setCustomPhotoUrl("");
    setIsSubmitting(false);
    onPostSubmitted?.();
  };

  return (
    <div className="premium-card mb-6 p-5 md:p-6 text-left relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/[0.02] blur-3xl rounded-full pointer-events-none" />
      {contextLabel && (
        <p className="section-kicker relative z-10 mb-4.5">
          {contextLabel}
        </p>
      )}
      <div className="relative z-10 flex gap-4">
        <Avatar className="h-10 w-10 border border-blue-500/10 shrink-0">
          <AvatarImage src={user.avatar_url || ""} />
          <AvatarFallback className="bg-blue-500/10 text-blue-500 font-extrabold font-display">
            {user.full_name?.[0] || user.username?.[0]}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          {completedMilestones && completedMilestones.length > 0 && (
            <div className="mb-3.5 flex flex-col gap-1.5 bg-violet-500/[0.02] dark:bg-violet-950/[0.04] p-3.5 rounded-2xl border border-violet-500/10 dark:border-violet-500/20">
              <span className="text-[10px] font-black uppercase tracking-wider text-violet-650 dark:text-violet-450 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-violet-500" />
                Link Completed Milestone
              </span>
              <select
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) return;
                  const ms = completedMilestones.find((m) => m.id === val);
                  if (ms) {
                    setContent(ms.description || `Just shipped: ${ms.title}`);
                    setToolName(ms.title || "");
                    if (ms.startup) {
                      setUseCase(ms.startup.name || "");
                      setStackTags(ms.startup.stage || "");
                    }
                    setIsAiBuild(true);
                  }
                }}
                defaultValue=""
                className="min-h-10 rounded-xl border border-border/80 bg-background/55 px-3 py-1.5 text-xs text-foreground focus:border-violet-500/30 outline-none w-full"
              >
                <option value="" disabled>Select a completed milestone to auto-fill...</option>
                {completedMilestones.map((ms) => (
                  <option key={ms.id} value={ms.id}>
                    {ms.title} {ms.startup ? `(${ms.startup.name})` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="relative rounded-2xl border border-border/80 bg-slate-500/[0.02] dark:bg-zinc-800/[0.04] p-1.5 focus-within:border-blue-500/30 transition-all duration-300">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                  e.preventDefault();
                  void handleSubmit();
                }
              }}
              placeholder={
                placeholder ||
                (isAiBuild
                  ? "Share the problem, outcome, and why your AI build matters..."
                  : MOMENTUM_PROMPTS[promptIndex])
              }
              className="w-full min-h-[110px] resize-none border-0 bg-transparent px-3 py-2 text-sm text-foreground placeholder:text-slate-400/80 dark:placeholder:text-zinc-500/80 placeholder:transition-opacity outline-none focus:ring-0"
            />
          </div>

          {isAiBuild && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 bg-blue-500/[0.01] dark:bg-blue-950/[0.02] p-4 rounded-2xl border border-blue-500/10 dark:border-blue-500/20">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Tool Name</span>
                <input
                  value={toolName}
                  onChange={(e) => setToolName(e.target.value)}
                  placeholder="e.g. Support Copilot"
                  className="rounded-xl border border-border/80 bg-background/55 px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-blue-500/30"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Use Case</span>
                <input
                  value={useCase}
                  onChange={(e) => setUseCase(e.target.value)}
                  placeholder="e.g. Ticket triage"
                  className="rounded-xl border border-border/80 bg-background/55 px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-blue-500/30"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Demo URL</span>
                <input
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  placeholder="https://..."
                  className="rounded-xl border border-border/80 bg-background/55 px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-blue-500/30"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">GitHub repo URL</span>
                <input
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="rounded-xl border border-border/80 bg-background/55 px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-blue-500/30"
                />
              </div>
              <div className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Stack tags</span>
                <input
                  value={stackTags}
                  onChange={(e) => setStackTags(e.target.value)}
                  placeholder="n8n, mcp, rag (comma separated)"
                  className="rounded-xl border border-border/80 bg-background/55 px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-blue-500/30 w-full"
                />
              </div>
            </div>
          )}

          {isAddingPhoto && (
            <div className="mt-4 p-4 rounded-2xl border border-border bg-slate-500/[0.01] dark:bg-zinc-900/30 space-y-4 relative z-10 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <ImageIcon className="h-3.5 w-3.5 text-blue-500" />
                  Attach Builder Photo
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddingPhoto(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* URL Input */}
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="Paste any image URL (https://...)"
                  value={customPhotoUrl}
                  onChange={(e) => setCustomPhotoUrl(e.target.value)}
                  className="flex-1 rounded-xl border border-border/80 bg-background/55 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-blue-500/30"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    if (customPhotoUrl.trim()) {
                      setMediaUrls((prev) => [...prev, customPhotoUrl.trim()]);
                      setCustomPhotoUrl("");
                    }
                  }}
                  className="rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 text-xs px-3.5"
                >
                  Add
                </Button>
              </div>

              {/* Stock Selector */}
              <div className="space-y-2">
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground/80 font-bold">Or select a curated startup asset:</p>
                <div className="grid grid-cols-4 gap-2">
                  {STOCK_IMAGES.map((img) => (
                    <button
                      key={img.name}
                      type="button"
                      onClick={() => {
                        if (!mediaUrls.includes(img.url)) {
                          setMediaUrls((prev) => [...prev, img.url]);
                        }
                      }}
                      className="group relative rounded-xl border border-border overflow-hidden aspect-video bg-zinc-900 shadow-sm transition-all hover:scale-[1.02] hover:border-blue-500/40"
                    >
                      <img src={img.preview} alt={img.name} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300" />
                      <div className="absolute inset-x-0 bottom-0 bg-black/60 py-0.5 text-[8.5px] font-bold text-white text-center">
                        {img.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Attachment Previews */}
          {mediaUrls.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-2 relative z-10">
              {mediaUrls.map((url, idx) => (
                <div key={idx} className="relative rounded-2xl overflow-hidden border border-border aspect-video bg-zinc-900 shadow-sm">
                  <img src={url} alt="Post media preview" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setMediaUrls((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white hover:bg-red-500 transition-colors"
                  >
                    <Trash className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setIsAiBuild(false)}
                aria-pressed={!isAiBuild}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all border ${
                  !isAiBuild
                    ? "border-blue-600/20 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    : "border-border bg-transparent text-muted-foreground hover:border-slate-300 hover:text-foreground"
                }`}
              >
                Discussion
              </button>
              <button
                type="button"
                onClick={() => setIsAiBuild(true)}
                aria-pressed={isAiBuild}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all border ${
                  isAiBuild
                    ? "border-blue-600 bg-blue-600 text-white shadow-[0_8px_16px_-8px_rgba(37,99,235,0.95)]"
                    : "border-border bg-transparent text-muted-foreground hover:border-blue-600/35 hover:text-blue-600"
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                Share AI Build
              </button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsAddingPhoto(!isAddingPhoto)}
                className={`rounded-full text-xs font-semibold ${
                  isAddingPhoto || mediaUrls.length > 0
                    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/25"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5 mr-1.5" />
                Photo
              </Button>
            </div>
            
            <div className="flex items-center gap-2">
              <label>
                <span className="sr-only">Post visibility</span>
                <select
                  value={visibility}
                  onChange={(event) =>
                    setVisibility(event.target.value as typeof visibility)
                  }
                  className="min-h-11 rounded-xl border border-border bg-background px-3 text-xs font-bold text-foreground"
                >
                  <option value="public">Public</option>
                  <option value="members">Members</option>
                  <option value="connections">Connections</option>
                  <option value="private">Private</option>
                </select>
              </label>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting || !content.trim()}
                className="rounded-xl font-bold bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 disabled:cursor-not-allowed text-white shadow-[0_12px_20px_-14px_rgba(37,99,235,0.95)] px-6 py-2.5 inline-flex items-center text-xs transition-all active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Post <Send className="ml-2 h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
          <div className="mt-3.5 flex flex-wrap gap-2 items-center">
            <span className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground/80">Draft Templates:</span>
            {quickTemplates.map((template, index) => (
              <button
                key={template}
                type="button"
                onClick={() => setContent(template)}
                title={template}
                className="rounded-full border border-border/80 bg-background/55 px-3 py-1.5 text-[10px] font-bold text-muted-foreground transition-all hover:border-blue-600/35 hover:text-foreground"
              >
                Template {index + 1}
              </button>
            ))}
          </div>
          {error && <p className="pt-3 text-xs text-rose-500 font-bold">{error}</p>}
        </div>
      </div>
      
      <div className="relative z-10 mt-4.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground font-semibold border-t border-border/30 pt-3">
        <span>Tip: Press Cmd/Ctrl + Enter to post instantly</span>
        {isPosting && <span className="text-green-600 font-bold signal-pulse">Posting live...</span>}
      </div>
    </div>
  );
}
