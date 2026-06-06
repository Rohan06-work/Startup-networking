"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Image, Video, Zap, Send } from "lucide-react";
import { createPost } from "@/lib/actions/social.actions";
import type { Profile } from "@/src/domain/entities/Profile";

interface CreatePostProps {
  user: Pick<Profile, "username" | "full_name" | "avatar_url">;
  isPosting?: boolean;
  onPostSubmitted?: () => void;
  defaultAiBuild?: boolean;
  contextLabel?: string;
  placeholder?: string;
}

export function CreatePost({
  user,
  isPosting = false,
  onPostSubmitted,
  defaultAiBuild = false,
  contextLabel,
  placeholder,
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
    if (isAiBuild) {
      formData.append("ai_tool_name", toolName);
      formData.append("ai_use_case", useCase);
      formData.append("ai_demo_url", demoUrl);
      formData.append("ai_repo_url", repoUrl);
      formData.append("ai_stack_tags", stackTags);
    }
    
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
                  : "Start a builder post...")
              }
              className="w-full min-h-[110px] resize-none border-0 bg-transparent px-3 py-2 text-sm text-foreground placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none focus:ring-0"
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
          
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setIsAiBuild(false)}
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
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all border ${
                  isAiBuild
                    ? "border-blue-600 bg-blue-600 text-white shadow-[0_8px_16px_-8px_rgba(37,99,235,0.95)]"
                    : "border-border bg-transparent text-muted-foreground hover:border-blue-600/35 hover:text-blue-600"
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                Share AI Build
              </button>
              <Button variant="ghost" size="sm" className="rounded-full text-muted-foreground hover:bg-muted/70 hover:text-foreground text-xs font-semibold">
                <Image className="h-3.5 w-3.5 mr-1.5" />
                Photo
              </Button>
              <Button variant="ghost" size="sm" className="rounded-full text-muted-foreground hover:bg-muted/70 hover:text-foreground text-xs font-semibold">
                <Video className="h-3.5 w-3.5 mr-1.5" />
                Video
              </Button>
            </div>
            
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !content.trim()}
              className="rounded-xl font-bold bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 disabled:cursor-not-allowed text-white shadow-[0_12px_20px_-14px_rgba(37,99,235,0.95)] px-6 py-2.5 inline-flex items-center text-xs transition-all active:scale-98"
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
          <div className="mt-3.5 flex flex-wrap gap-2 items-center">
            <span className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground/80">Draft Templates:</span>
            {quickTemplates.map((template, index) => (
              <button
                key={template}
                type="button"
                onClick={() => setContent(template)}
                className="rounded-full border border-border/80 bg-background/55 px-3 py-1.5 text-[10px] font-bold text-muted-foreground transition-all hover:border-blue-600/35 hover:text-foreground"
              >
                T{index + 1}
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
