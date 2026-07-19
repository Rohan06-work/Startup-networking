"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, MessageCircle, Repeat2, Share2, Check } from "lucide-react";
import { likePost, unlikePost, toggleRepost } from "@/lib/actions/social.actions";

interface PostActionBarProps {
  postId: string;
  initialLiked: boolean;
  initialLikesCount: number;
  initialReposted: boolean;
  initialRepostsCount: number;
  commentsCount: number;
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
}: PostActionBarProps) {
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [hasReposted, setHasReposted] = useState(initialReposted);
  const [repostsCount, setRepostsCount] = useState(initialRepostsCount);
  const [shareCopied, setShareCopied] = useState(false);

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

  return (
    <div className="flex w-full items-center justify-between pt-3 border-t border-slate-100/80 dark:border-zinc-800/80 relative z-10">
      <div className="flex items-center gap-1 sm:gap-2">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleLike}
          aria-pressed={isLiked}
          className={`inline-flex items-center justify-center gap-1.5 text-xs font-bold rounded-full px-3 py-1.5 transition-all duration-300 group ${
            isLiked
              ? "text-rose-500"
              : "text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800/80 hover:text-foreground"
          }`}
        >
          <motion.div
            animate={isLiked ? { scale: [1, 1.3, 1] } : { scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Heart className={`h-4 w-4 transition-transform duration-300 group-hover:scale-110 ${isLiked ? "fill-current text-rose-500" : ""}`} />
          </motion.div>
          <span className="hidden sm:inline">Like</span> {likesCount > 0 && <span className="ml-1">{likesCount}</span>}
        </motion.button>
        
        <Link
          href={`/dashboard/feed/${postId}`}
          className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800/80 hover:text-foreground rounded-full px-3 py-1.5 transition-all duration-300 group"
        >
          <MessageCircle className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
          <span className="hidden sm:inline">Comment</span> {commentsCount > 0 && <span className="ml-1">{commentsCount}</span>}
        </Link>
        
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleRepost}
          aria-pressed={hasReposted}
          className={`inline-flex items-center justify-center gap-1.5 text-xs font-bold rounded-full px-3 py-1.5 transition-all duration-300 group ${
            hasReposted
              ? "text-emerald-500"
              : "text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800/80 hover:text-foreground"
          }`}
        >
          <motion.div
            animate={hasReposted ? { rotate: [0, 180, 360] } : { rotate: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <Repeat2 className={`h-4 w-4 transition-transform duration-300 group-hover:rotate-180`} />
          </motion.div>
          <span className="hidden sm:inline">Repost</span> {repostsCount > 0 && <span className="ml-1">{repostsCount}</span>}
        </motion.button>
      </div>

      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800/80 hover:text-foreground rounded-full px-3 py-1.5 transition-all duration-300 group"
      >
        {shareCopied ? (
          <>
            <Check className="h-4 w-4 text-emerald-500" />
            <span className="hidden sm:inline text-emerald-500">Copied!</span>
          </>
        ) : (
          <>
            <Share2 className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
            <span className="hidden sm:inline">Send</span>
          </>
        )}
      </button>
    </div>
  );
}
