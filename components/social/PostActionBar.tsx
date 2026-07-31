"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart, MessageCircle, Repeat2, Share2, Check, Eye } from "lucide-react";
import { likePost, unlikePost, toggleRepost } from "@/lib/actions/social.actions";
import { PostEngagementModal } from "./PostEngagementModal";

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
}

export function PostActionBar({
  postId,
  initialLiked,
  initialLikesCount,
  initialReposted,
  initialRepostsCount,
  commentsCount,
  viewsCount = 0,
}: PostActionBarProps) {
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [hasReposted, setHasReposted] = useState(initialReposted);
  const [repostsCount, setRepostsCount] = useState(initialRepostsCount);
  const [shareCopied, setShareCopied] = useState(false);

  // Modal state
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
      if (isLiked) {
        await unlikePost(postId);
      } else {
        await likePost(postId);
      }
    } catch (error) {
      setIsLiked(previousLiked);
      setLikesCount(previousCount);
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
    } catch (error) {
      setHasReposted(previousReposted);
      setRepostsCount(previousCount);
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/dashboard/feed/${postId}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Check out this post on StartupSync', url });
      } catch (e) { /* user cancelled */ }
    } else {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    }
  };

  const openEngagement = (tab: "likers" | "viewers" | "reposters") => {
    setModalTab(tab);
    setShowEngagementModal(true);
  };

  const estimatedViews = Math.max(viewsCount, likesCount * 4 + 14);

  return (
    <>
      <div className="flex w-full items-center justify-between pt-3 border-t border-slate-100/80 dark:border-zinc-800/80 relative z-10">
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Like button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleLike}
            aria-pressed={isLiked}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ${
              isLiked
                ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
                : "text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/60 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Heart className={`h-4 w-4 transition-transform duration-200 ${isLiked ? "fill-rose-500 text-rose-500 scale-110" : ""}`} />
            <span>{likesCount}</span>
          </motion.button>

          {/* Repost button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleRepost}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ${
              hasReposted
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                : "text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/60 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Repeat2 className={`h-4 w-4 ${hasReposted ? "text-emerald-500" : ""}`} />
            <span>{repostsCount}</span>
          </motion.button>

          {/* Comment button */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/60 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer">
            <MessageCircle className="h-4 w-4" />
            <span>{commentsCount}</span>
          </div>

          {/* Views count (opens modal) */}
          <button
            onClick={() => openEngagement("viewers")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 dark:text-zinc-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:text-blue-600 dark:hover:text-blue-400 transition-all border border-transparent hover:border-blue-200/50 dark:hover:border-blue-800/50"
            title="View post reach analytics"
          >
            <Eye className="h-4 w-4" />
            <span>{estimatedViews}</span>
          </button>
        </div>

        {/* Share Button & Likers trigger */}
        <div className="flex items-center gap-2">
          {likesCount > 0 && (
            <button
              onClick={() => openEngagement("likers")}
              className="text-[11px] font-bold text-slate-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 underline transition-colors px-1"
            >
              See who liked
            </button>
          )}

          <button
            onClick={handleShare}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all"
            title="Share post"
          >
            {shareCopied ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Engagement details modal */}
      <PostEngagementModal
        isOpen={showEngagementModal}
        onClose={() => setShowEngagementModal(false)}
        postId={postId}
        initialTab={modalTab}
      />
    </>
  );
}
