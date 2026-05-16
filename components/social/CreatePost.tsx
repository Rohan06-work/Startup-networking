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
}

export function CreatePost({ user, isPosting = false, onPostSubmitted }: CreatePostProps) {
  const [content, setContent] = useState("");
  const [isAiBuild, setIsAiBuild] = useState(false);
  const [toolName, setToolName] = useState("");
  const [useCase, setUseCase] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [stackTags, setStackTags] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <div className="rounded-xl p-4 md:p-5 mb-4 border border-border bg-card shadow-sm">
      <div className="flex gap-4">
        <Avatar className="h-10 w-10">
          <AvatarImage src={user.avatar_url || ""} />
          <AvatarFallback className="bg-brand-500/10 text-brand-400">
            {user.full_name?.[0] || user.username?.[0]}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                void handleSubmit();
              }
            }}
            placeholder={isAiBuild ? "Share the problem, outcome, and why your AI build matters..." : "Start a post"}
            className="w-full bg-muted/30 rounded-lg px-3 py-2 border border-border focus:ring-2 focus:ring-brand-500/20 text-foreground placeholder:text-muted-foreground resize-none text-sm min-h-[88px]"
          />

          {isAiBuild && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                value={toolName}
                onChange={(e) => setToolName(e.target.value)}
                placeholder="Tool name (e.g. Support Copilot)"
                className="w-full rounded-lg border border-border bg-background/80 px-3 py-2 text-xs"
              />
              <input
                value={useCase}
                onChange={(e) => setUseCase(e.target.value)}
                placeholder="Use case (e.g. Ticket triage)"
                className="w-full rounded-lg border border-border bg-background/80 px-3 py-2 text-xs"
              />
              <input
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="Demo URL"
                className="w-full rounded-lg border border-border bg-background/80 px-3 py-2 text-xs"
              />
              <input
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="GitHub repo URL"
                className="w-full rounded-lg border border-border bg-background/80 px-3 py-2 text-xs"
              />
              <input
                value={stackTags}
                onChange={(e) => setStackTags(e.target.value)}
                placeholder="Stack tags (comma separated: n8n, mcp, rag)"
                className="sm:col-span-2 w-full rounded-lg border border-border bg-background/80 px-3 py-2 text-xs"
              />
            </div>
          )}
          
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                type="button"
                variant={isAiBuild ? "default" : "ghost"}
                size="sm"
                onClick={() => setIsAiBuild((v) => !v)}
                className="rounded-md"
              >
                <Zap className="h-4 w-4 mr-2" />
                {isAiBuild ? "AI Build On" : "Share AI Build"}
              </Button>
              <Button variant="ghost" size="sm" className="rounded-md text-muted-foreground hover:text-foreground hover:bg-muted">
                <Image className="h-4 w-4 mr-2" />
                Photo
              </Button>
              <Button variant="ghost" size="sm" className="rounded-md text-muted-foreground hover:text-foreground hover:bg-muted">
                <Video className="h-4 w-4 mr-2" />
                Video
              </Button>
              <Button variant="ghost" size="sm" className="rounded-md text-muted-foreground hover:text-foreground hover:bg-muted">
                <Zap className="h-4 w-4 mr-2" />
                Update
              </Button>
            </div>
            
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !content.trim()}
              className="rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold px-6"
            >
              {isSubmitting ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Post <Send className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>
          {error && <p className="pt-3 text-xs text-rose-400">{error}</p>}
        </div>
      </div>
      
      <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-muted-foreground flex-wrap">
        <span>Tip: Press Cmd/Ctrl + Enter to post faster</span>
        {isPosting && <span className="text-green-600 font-medium">Posting live...</span>}
      </div>
    </div>
  );
}
