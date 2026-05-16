"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PostWithAuthor } from "@/src/domain/entities/Post";
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Zap, Repeat2, ExternalLink } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { likePost, unlikePost } from "@/lib/actions/social.actions";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import Image from "next/image";

interface PostCardProps {
  post: PostWithAuthor;
}

export function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.has_liked);
  const [likesCount, setLikesCount] = useState(post.likes_count);

  useEffect(() => {
    setLikesCount(post.likes_count);
  }, [post.likes_count]);

  useEffect(() => {
    setIsLiked(post.has_liked);
  }, [post.has_liked]);

  const handleLike = async () => {
    const previousLiked = isLiked;
    const previousCount = likesCount;
    
    setIsLiked(!isLiked);
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);

    try {
      if (isLiked) {
        await unlikePost(post.id);
      } else {
        await likePost(post.id);
      }
    } catch (error) {
      setIsLiked(previousLiked);
      setLikesCount(previousCount);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group signal-rail mb-4 rounded-xl border border-border/80 bg-card/85 p-4 shadow-[0_10px_30px_-24px_rgba(0,0,0,0.6)] transition-colors hover:bg-card md:p-5"
    >
      {/* Post Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={`/dashboard/founders/${post.author.username}`}>
            <Avatar className="h-12 w-12">
              <AvatarImage src={post.author.avatar_url || ""} />
              <AvatarFallback className="bg-brand-500/10 text-brand-400">
                {post.author.full_name?.[0] || post.author.username[0]}
              </AvatarFallback>
            </Avatar>
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <Link href={`/dashboard/founders/${post.author.username}`} className="font-semibold text-foreground hover:underline truncate">
                {post.author.full_name || `@${post.author.username}`}
              </Link>
              {post.startup && (
                <span className="text-xs text-muted-foreground flex items-center gap-1 min-w-0">
                  • 
                  <Link href={`/dashboard/startups/${post.startup.id}`} className="hover:text-foreground flex items-center gap-1 truncate">
                    <Zap className="h-3 w-3 text-muted-foreground" />
                    {post.startup.name}
                  </Link>
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground font-medium mt-0.5">
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground rounded-full shrink-0">
          <MoreHorizontal className="h-5 w-5" />
        </Button>
      </div>

      {/* Post Content */}
      <div className="mb-6">
        <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>

        {(post.type === "ai_build" || post.ai_tool_name || post.ai_use_case || post.ai_demo_url || post.ai_repo_url) && (
          <div className="mt-4 relative overflow-hidden rounded-xl border border-brand-500/30 bg-brand-500/5 p-4 backdrop-blur-md">
            <div className="absolute -top-4 -right-4 p-4 opacity-5 blur-sm pointer-events-none">
              <Zap className="h-32 w-32 text-brand-400" />
            </div>
            <div className="flex items-center gap-2 mb-4">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-500/20 text-brand-400 shadow-[0_0_15px_rgba(var(--brand-500),0.3)]">
                <Zap className="h-3.5 w-3.5" />
              </span>
              <p className="text-[11px] uppercase tracking-widest text-brand-400 font-bold">AI Shipyard Build</p>
            </div>
            <div className="space-y-3 text-sm relative z-10">
              {post.ai_tool_name && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase tracking-wider text-brand-400/70 font-semibold">Tool Name</span>
                  <span className="text-foreground font-semibold text-base">{post.ai_tool_name}</span>
                </div>
              )}
              {post.ai_use_case && (
                <div className="flex flex-col gap-0.5 mt-2">
                  <span className="text-[10px] uppercase tracking-wider text-brand-400/70 font-semibold">Use Case</span>
                  <span className="text-foreground/90 leading-relaxed">{post.ai_use_case}</span>
                </div>
              )}
              
              <div className="flex flex-wrap gap-2 pt-3">
                {post.ai_demo_url && (
                  <a href={post.ai_demo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-lg border border-brand-500/50 bg-brand-500/20 px-3 py-1.5 text-xs font-semibold text-brand-300 hover:bg-brand-500/30 transition-all shadow-sm">
                    View Demo <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {post.ai_repo_url && (
                  <a href={post.ai_repo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-lg border border-border bg-background/50 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-all shadow-sm">
                    GitHub Repo <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              
              {(post.ai_stack_tags?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-brand-500/10 mt-2">
                  {post.ai_stack_tags!.slice(0, 6).map((tag) => (
                    <span key={tag} className="rounded-full border border-brand-500/20 bg-brand-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-brand-300">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        
        {post.media_urls.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-2 rounded-2xl overflow-hidden border border-border">
            {post.media_urls.map((url, i) => (
              <div key={i} className="relative aspect-video w-full">
                <Image src={url} alt="Post media" fill className="object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Post Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 w-full">
          <button
            onClick={handleLike}
            className={`inline-flex items-center justify-center gap-2 text-sm font-medium rounded-md px-2 py-2 transition-colors whitespace-nowrap ${
              isLiked
                ? "bg-rose-500/12 text-rose-500"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
            Like {likesCount > 0 ? `(${likesCount})` : ""}
          </button>
          
          <Link
            href={`/dashboard/feed/${post.id}`}
            className="inline-flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-md px-2 py-2 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4" />
            Comment {post.comments_count > 0 ? `(${post.comments_count})` : ""}
          </Link>
          
          <button className="inline-flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-md px-2 py-2 transition-colors whitespace-nowrap">
            <Repeat2 className="h-4 w-4" />
            Repost
          </button>

          <button className="inline-flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-md px-2 py-2 transition-colors whitespace-nowrap">
            <Share2 className="h-4 w-4" />
            Send
          </button>
        </div>
        
        <button className="text-muted-foreground hover:text-foreground transition-colors shrink-0 hidden">
          <Bookmark className="h-5 w-5" />
        </button>
      </div>
    </motion.div>
  );
}
