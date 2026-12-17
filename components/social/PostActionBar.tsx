"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, MessageCircle, Repeat2, Share2, Check, Eye, Bookmark } from "lucide-react";
import { likePost, unlikePost, toggleRepost } from "@/lib/actions/social.actions";
import { PostEngagementModal } from "./PostEngagementModal";
import { toast } from "@/components/ui/use-toast";

interface PostActionBarProps {
  postId: string;
  initialLiked: boolean;
  initialLikesCount: number;
  initialReposted: boolean;
  initialRepostsCount: number;
  commentsCount: number;
  viewsCount?: number;
  likesCount?: number;
  hasLiked?: boolean;
  hasReposted?: boolean;
  repostsCount?: number;
  isSaved?: boolean;
  onToggleSave?: () => void;
}

export function PostActionBar({
  postId,
  initialLiked,
  initialLikesCount,
  initialReposted,
  initialRepostsCount,
  commentsCount,
  viewsCount = 0,
  isSaved = false,
  onToggleSave,
}: PostActionBarProps) {
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [hasReposted, setHasReposted] = useState(initialReposted);
  const [repostsCount, setRepostsCount] = useState(initialRepostsCount);
  const [shareCopied, setShareCopied] = useState(false);

  const [showEngagementModal, setShowEngagementModal] = useState(false);
  const [modalTab, setModalTab] = useState<"likers" | "viewers" | "reposters">("likers");

  useEffect(() => {
    setLikesCount(initialLikesCount);
    setIsLiked(initialLiked);
    setHasReposted(initialReposted);
    setRepostsCount(initialRepostsCount);
  }, [initialLikesCount, initialLiked, initialReposted, initialRepostsCount]);

  const handleLike = async () => {
    const previousLiked = isLiked;
    const previousCount = likesCount;

    setIsLiked(!isLiked);
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);

    try {
      const res = isLiked ? await unlikePost(postId) : await likePost(postId);
      if (res && "error" in res && res.error) {
        throw new Error(res.error);
      }
    } catch {
      setIsLiked(previousLiked);
      setLikesCount(previousCount);
      toast({
        title: "Could not update reaction",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
    }
  };

  const handleRepost = async () => {
    const previousReposted = hasReposted;
    const previousCount = repostsCount;

    setHasReposted(!hasReposted);
    setRepostsCount(hasReposted ? repostsCount - 1 : repostsCount + 1);

    try {
      const res = await toggleRepost(postId);
      if (res.error) throw new Error(res.error);
      if (res.reposted !== undefined) {
        setHasReposted(res.reposted);
      }
    } catch {
      setHasReposted(previousReposted);
      setRepostsCount(previousCount);
      toast({
        title: "Could not repost",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/dashboard/feed/${postId}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Check out this post on StartupSync", url });
      } catch {
        // user cancelled share sheet
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        setShareCopied(true);
        toast({ title: "Post link copied to clipboard" });
        setTimeout(() => setShareCopied(false), 2000);
      } catch {
        toast({ title: "Unable to copy link", variant: "destructive" });
      }
    }
  };

  const openEngagement = (tab: "likers" | "viewers" | "reposters") => {
    setModalTab(tab);
    setShowEngagementModal(true);
  };

  const realViews = viewsCount;

  return (
    <>
      <div className="flex w-full items-center justify-between pt-3 border-t border-slate-100/80 dark:border-border/80 relative z-10">
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Like button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={handleLike}
            aria-pressed={isLiked}
            aria-label={isLiked ? "Unlike post" : "Like post"}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors duration-150 ${
              isLiked
                ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
                : "text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/60 hover:text-slate-900 dark:hover:text-foreground"
            }`}
          >
            <Heart className={`h-4 w-4 transition-transform duration-150 ${isLiked ? "fill-rose-500 text-rose-500 scale-110" : ""}`} />
            <span>{likesCount}</span>
          </motion.button>

          {/* Repost button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={handleRepost}
            aria-pressed={hasReposted}
            aria-label={hasReposted ? "Undo repost" : "Repost"}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors duration-150 ${
              hasReposted
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                : "text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/60 hover:text-slate-900 dark:hover:text-foreground"
            }`}
          >
            <Repeat2 className={`h-4 w-4 ${hasReposted ? "text-emerald-500" : ""}`} />
            <span>{repostsCount}</span>
          </motion.button>

          {/* Comment link */}
          <Link
            href={`/dashboard/feed/${postId}`}
            aria-label={`Open ${commentsCount} comments`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/60 hover:text-slate-900 dark:hover:text-foreground transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{commentsCount}</span>
          </Link>

          {/* Views count (opens modal) */}
          <button
            type="button"
            onClick={() => openEngagement("viewers")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 dark:text-zinc-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors border border-transparent hover:border-blue-200/50 dark:hover:border-blue-800/50"
            title="View post reach analytics"
          >
            <Eye className="h-4 w-4" />
            <span>{realViews}</span>
          </button>
        </div>

        {/* Share, Save & Likers trigger */}
        <div className="flex items-center gap-1.5">
          {likesCount > 0 && (
            <button
              type="button"
              onClick={() => openEngagement("likers")}
              className="hidden sm:inline-block text-[11px] font-bold text-slate-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 underline transition-colors px-1"
            >
              See who liked
            </button>
          )}

          {onToggleSave && (
            <button
              type="button"
              onClick={onToggleSave}
              aria-label={isSaved ? "Remove post from saved" : "Save post for later"}
              aria-pressed={isSaved}
              title={isSaved ? "Saved" : "Save for later"}
              className={`p-2 rounded-xl transition-colors ${
                isSaved
                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-300"
                  : "text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-zinc-800"
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
            </button>
          )}

          <button
            type="button"
            onClick={handleShare}
            aria-label="Share post"
            className="p-2 rounded-xl text-muted-foreground hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            title="Share post"
          >
            {shareCopied ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <PostEngagementModal
        isOpen={showEngagementModal}
        onClose={() => setShowEngagementModal(false)}
        postId={postId}
        initialTab={modalTab}
      />
    </>
  );
}
