"use client";

import { useState, useEffect, useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Image as ImageIcon, Zap, X, CheckCircle2, Rocket, BriefcaseBusiness, Activity, Lightbulb } from "lucide-react";
import { createPost } from "@/lib/actions/social.actions";
import { toast } from "@/components/ui/use-toast";
import type { Profile } from "@/src/domain/entities/Profile";

const MAX_UPLOAD_TOTAL_BYTES = 4.2 * 1024 * 1024;

async function compressImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    return file;
  }
  if (file.size <= 1024 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      try {
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob || blob.size >= file.size) {
              resolve(file);
              return;
            }
            const nextName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
            resolve(new File([blob], nextName, { type: "image/jpeg" }));
          },
          "image/jpeg",
          0.82,
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

interface CreatePostProps {
  user: Pick<Profile, "username" | "full_name" | "avatar_url">;
  isPosting?: boolean;
  onPostSubmitted?: () => void;
  defaultAiBuild?: boolean;
  defaultPostType?: "update" | "launch" | "hiring" | "ai_build";
  contextLabel?: string;
  placeholder?: string;
  completedMilestones?: any[];
  onDismiss?: () => void;
}

export function CreatePost({
  user,
  isPosting = false,
  onPostSubmitted,
  defaultAiBuild = false,
  defaultPostType,
  contextLabel,
  placeholder,
  completedMilestones = [],
  onDismiss,
}: CreatePostProps) {
  const initialType = defaultPostType || (defaultAiBuild ? "ai_build" : "update");
  const [content, setContent] = useState("");
  const [isAiBuild, setIsAiBuild] = useState(initialType === "ai_build" || defaultAiBuild);
  const [postType, setPostType] = useState<"update" | "launch" | "hiring" | "ai_build">(initialType);
  const [showTemplates, setShowTemplates] = useState(false);
  const [toolName, setToolName] = useState("");
  const [useCase, setUseCase] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [stackTags, setStackTags] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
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

  const quickTemplates = [
    "Need feedback: I am building [tool] for [audience]. My blocker is [problem]. Looking for advice on [topic].",
    "Repo review request: Here is my repo + stack. Please review architecture/perf/security and suggest next priorities.",
    "Shipping update: This week I shipped [feature]. Before/after impact: [metric]. Next milestone: [goal].",
  ];

  const filePreviewUrls = useMemo(
    () => mediaFiles.map((file) => URL.createObjectURL(file)),
    [mediaFiles],
  );

  useEffect(() => {
    return () => {
      filePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [filePreviewUrls]);

  const handleFilesSelected = async (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    setError(null);
    const processed = await Promise.all(Array.from(incoming).map(compressImageForUpload));
    const nextFiles = [...mediaFiles, ...processed];
    const totalBytes = nextFiles.reduce((sum, f) => sum + f.size, 0);
    if (totalBytes > MAX_UPLOAD_TOTAL_BYTES) {
      setError("Total image attachments must stay under 4 MB per post.");
      return;
    }
    setMediaFiles(nextFiles);
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append("content", content);
    formData.append("type", isAiBuild ? "ai_build" : postType);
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
    mediaFiles.forEach((file) => {
      formData.append("media_files", file);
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
    setMediaFiles([]);
    setIsAddingPhoto(false);
    setCustomPhotoUrl("");
    setIsSubmitting(false);
    toast({ title: "Post published", description: "Shared to your network feed." });
    onPostSubmitted?.();
  };

  return (
    <div className="group relative mb-6 rounded-lg border border-border bg-card p-5 shadow-sm md:p-6">
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="Minimize composer"
          title="Minimize composer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      {contextLabel && (
        <p className="section-kicker relative z-10 mb-4.5">
          {contextLabel}
        </p>
      )}
      <div className="flex gap-4">
        <Avatar className="h-12 w-12 border-2 border-white/40 dark:border-zinc-700/50 shadow-md shrink-0 transition-transform group-hover:scale-105">
          <AvatarImage src={user.avatar_url || ""} />
          <AvatarFallback className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 text-blue-600 font-extrabold font-display">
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
          {/* Post Type Selector */}
          {!isAiBuild && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              <button
                type="button"
                onClick={() => setPostType("update")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border transition-all duration-200 ${
                  postType === "update"
                    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 shadow-sm"
                    : "bg-white/40 dark:bg-zinc-800/40 text-slate-500 dark:text-zinc-400 border-transparent hover:border-slate-300 dark:hover:border-zinc-600"
                }`}
              >
                <Activity className="h-3 w-3" />
                Update
              </button>
              <button
                type="button"
                onClick={() => setPostType("launch")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border transition-all duration-200 ${
                  postType === "launch"
                    ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 shadow-sm"
                    : "bg-white/40 dark:bg-zinc-800/40 text-slate-500 dark:text-zinc-400 border-transparent hover:border-slate-300 dark:hover:border-zinc-600"
                }`}
              >
                <Rocket className="h-3 w-3" />
                Launch
              </button>
              <button
                type="button"
                onClick={() => setPostType("hiring")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border transition-all duration-200 ${
                  postType === "hiring"
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shadow-sm"
                    : "bg-white/40 dark:bg-zinc-800/40 text-slate-500 dark:text-zinc-400 border-transparent hover:border-slate-300 dark:hover:border-zinc-600"
                }`}
              >
                <BriefcaseBusiness className="h-3 w-3" />
                Hiring
              </button>
            </div>
          )}

          <div className="relative rounded-lg border border-border bg-background p-2 transition-colors focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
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
              className="w-full min-h-[110px] resize-none border-0 bg-transparent px-4 py-3 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-zinc-400 placeholder:transition-opacity outline-none focus:ring-0"
            />
            {/* Character count & Keyboard shortcut hint */}
            <div className="absolute bottom-2 right-3 flex items-center gap-2 text-[10px] font-bold">
              <span className="text-muted-foreground dark:text-zinc-500 hidden sm:inline-block">Press <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-zinc-800 font-mono text-[9px]">⌘ + Enter</kbd> to post</span>
              <span className={
                content.length > 2000 ? "text-rose-500" : content.length > 1500 ? "text-amber-500" : "text-muted-foreground dark:text-zinc-500"
              }>
                {content.length > 0 && `${content.length}/2000`}
              </span>
            </div>
          </div>

          {/* Quick Templates */}
          {content.length === 0 && !isAiBuild && (
            <div className="mt-2.5 space-y-1.5">
              <button
                type="button"
                onClick={() => setShowTemplates(!showTemplates)}
                className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-600 dark:text-blue-400 transition-colors"
              >
                <Lightbulb className="h-3 w-3" />
                {showTemplates ? "Hide templates" : "Need inspiration? Try a template"}
              </button>
              {showTemplates && (
                <div className="flex flex-col gap-1.5">
                  {quickTemplates.map((tmpl, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => { setContent(tmpl); setShowTemplates(false); }}
                      className="text-left rounded-xl border border-blue-500/10 dark:border-blue-400/10 bg-blue-500/[0.03] dark:bg-blue-950/20 px-3.5 py-2 text-[11px] font-medium text-slate-600 dark:text-zinc-300 hover:bg-blue-500/10 dark:hover:bg-blue-900/30 hover:border-blue-500/20 transition-all cursor-pointer"
                    >
                      {tmpl}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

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
            <div className="mt-4 p-4 rounded-2xl border border-border bg-slate-500/[0.01] dark:bg-card/30 space-y-4 relative z-10 text-left">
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

              {/* Upload & URL Input */}
              <div className="flex flex-col gap-3">
                <label className="flex items-center justify-center w-full h-24 border-2 border-dashed border-blue-500/30 rounded-xl hover:border-blue-500/60 hover:bg-blue-500/5 transition-colors cursor-pointer">
                  <div className="flex flex-col items-center gap-1">
                    <ImageIcon className="h-6 w-6 text-blue-500/70" />
                    <span className="text-xs font-medium text-muted-foreground">Click to upload from device</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    multiple
                    onChange={(e) => {
                      void handleFilesSelected(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
                
                <div className="flex items-center gap-2 w-full">
                  <div className="h-px bg-border flex-1" />
                  <span className="text-[10px] text-muted-foreground font-bold uppercase">OR PASTE URL</span>
                  <div className="h-px bg-border flex-1" />
                </div>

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
                  className="rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 text-xs px-3.5 shadow-sm"
                >
                  Add
                </Button>
                </div>
              </div>
            </div>
          )}

          {/* Attachment Previews */}
          {(mediaUrls.length > 0 || mediaFiles.length > 0) && (
            <div className="mt-4 grid grid-cols-2 gap-2 relative z-10">
              {mediaUrls.map((url, idx) => (
                <div key={`url-${idx}`} className="relative rounded-2xl overflow-hidden border border-border aspect-video bg-card/80 dark:bg-zinc-900 shadow-sm">
                  <img src={url} alt="Post media preview" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setMediaUrls((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove image URL"
                    className="absolute top-2 right-2 rounded-full bg-black/65 p-1.5 text-white hover:bg-black/85 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {mediaFiles.map((file, idx) => (
                <div key={`file-${idx}`} className="relative rounded-2xl overflow-hidden border border-border aspect-video bg-card/80 dark:bg-zinc-900 shadow-sm">
                  <img src={filePreviewUrls[idx]} alt={file.name || "Post media preview"} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setMediaFiles((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={`Remove ${file.name}`}
                    className="absolute top-2 right-2 rounded-full bg-black/65 p-1.5 text-white hover:bg-black/85 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/40 pt-3">
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsAddingPhoto(!isAddingPhoto)}
                className={`h-8 w-8 rounded-full ${isAddingPhoto || mediaUrls.length > 0 ? "text-blue-500 bg-blue-500/10" : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"}`}
                title="Add Photo"
              >
                <ImageIcon className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsAiBuild(!isAiBuild)}
                className={`h-8 w-8 rounded-full ${isAiBuild ? "text-violet-500 bg-violet-500/10" : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"}`}
                title="Share AI Build"
              >
                <Zap className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="flex items-center gap-3">
              <select
                value={visibility}
                onChange={(event) =>
                  setVisibility(event.target.value as typeof visibility)
                }
                className="h-8 rounded-full border border-transparent bg-transparent hover:bg-muted/50 px-2 text-xs font-semibold text-muted-foreground outline-none cursor-pointer"
              >
                <option value="public">Public</option>
                <option value="members">Members</option>
                <option value="connections">Connections</option>
                <option value="private">Private</option>
              </select>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting || !content.trim()}
                className="rounded-full font-bold bg-primary hover:bg-primary/90 disabled:bg-primary/50 disabled:cursor-not-allowed text-primary-foreground shadow-sm px-5 py-1.5 inline-flex items-center text-xs transition-all active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <div className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Post</>
                )}
              </button>
            </div>
          </div>
          {error && <p className="pt-3 text-xs text-rose-500 font-bold">{error}</p>}
        </div>
      </div>
    </div>
  );
}
