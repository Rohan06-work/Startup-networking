"use client";

import { useState } from "react";
import { Send, Sparkles, Image as ImageIcon, Rocket, Briefcase, Zap, X } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { cn } from "@/lib/utils";

interface ProfilePostComposerProps {
  currentUserId: string;
  userName?: string;
  userAvatarUrl?: string;
  onPostCreated?: (post: any) => void;
}

export function ProfilePostComposer({
  currentUserId,
  userName = "Builder",
  userAvatarUrl,
  onPostCreated,
}: ProfilePostComposerProps) {
  const [content, setContent] = useState("");
  const [postType, setPostType] = useState<"update" | "launch" | "hiring" | "ai_build">("update");
  const [isExpanding, setIsExpanding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim() || isSubmitting) return;
    setIsSubmitting(true);

    try {
      // Create new post payload
      const newPost = {
        id: `post-${Date.now()}`,
        author_id: currentUserId,
        content: content.trim(),
        type: postType,
        created_at: new Date().toISOString(),
        likes_count: 0,
        comments_count: 0,
        reposts_count: 0,
      };

      onPostCreated?.(newPost);
      setContent("");
      setIsExpanding(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm space-y-4 text-left transition-all duration-300">
      <div className="flex items-center gap-3">
        <Avatar src={userAvatarUrl} name={userName} size="md" className="shrink-0" />
        <button
          type="button"
          onClick={() => setIsExpanding(true)}
          className="flex-1 text-left px-4 py-3 rounded-full bg-slate-100 dark:bg-zinc-800/60 hover:bg-slate-200/70 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-xs font-semibold border border-transparent transition-all"
        >
          {isExpanding ? "What's on your mind? Share an update or launch..." : "Start a post or share a founder update..."}
        </button>
      </div>

      {isExpanding && (
        <div className="space-y-4 pt-2 border-t border-border/40 animate-in fade-in-50 duration-200">
          <textarea
            autoFocus
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your latest milestone, hiring announcement, or launch progress with the community..."
            className="w-full text-sm bg-transparent outline-none border-none text-foreground placeholder:text-muted-foreground resize-none leading-relaxed"
          />

          {/* Category Chips */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPostType("update")}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1.5",
                postType === "update"
                  ? "bg-blue-500 text-white shadow-sm"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Founder Update</span>
            </button>
            <button
              type="button"
              onClick={() => setPostType("launch")}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1.5",
                postType === "launch"
                  ? "bg-purple-500 text-white shadow-sm"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Rocket className="h-3.5 w-3.5" />
              <span>Product Launch</span>
            </button>
            <button
              type="button"
              onClick={() => setPostType("hiring")}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1.5",
                postType === "hiring"
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>Hiring Signal</span>
            </button>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-between pt-2 border-t border-border/40">
            <button
              type="button"
              onClick={() => setIsExpanding(false)}
              className="text-xs font-bold text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              <X className="h-4 w-4" /> Cancel
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!content.trim() || isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs px-5 py-2.5 shadow-sm transition-all active:scale-95"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Post Update</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
