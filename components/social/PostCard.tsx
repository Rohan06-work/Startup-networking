"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PostWithAuthor } from "@/src/domain/entities/Post";
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Zap } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { likePost, unlikePost } from "@/lib/actions/social.actions";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

interface PostCardProps {
  post: PostWithAuthor;
}

export function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.has_liked);
  const [likesCount, setLikesCount] = useState(post.likes_count);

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
      className="glass-panel rounded-3xl p-6 mb-6 border border-white/5 hover:border-brand-500/20 transition-all group"
    >
      {/* Post Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <Link href={`/profile/${post.author.username}`}>
            <Avatar className="h-12 w-12 ring-2 ring-brand-500/10 group-hover:ring-brand-500/30 transition-all">
              <AvatarImage src={post.author.avatar_url || ""} />
              <AvatarFallback className="bg-brand-500/10 text-brand-400">
                {post.author.full_name?.[0] || post.author.username[0]}
              </AvatarFallback>
            </Avatar>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <Link href={`/profile/${post.author.username}`} className="font-bold text-white hover:text-brand-400 transition-colors">
                {post.author.full_name || `@${post.author.username}`}
              </Link>
              {post.startup && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  • 
                  <Link href={`/s/${post.startup.id}`} className="hover:text-brand-400 flex items-center gap-1">
                    <Zap className="h-3 w-3 text-brand-400 fill-brand-400" />
                    {post.startup.name}
                  </Link>
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white rounded-full">
          <MoreHorizontal className="h-5 w-5" />
        </Button>
      </div>

      {/* Post Content */}
      <div className="mb-6">
        <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>
        
        {post.media_urls.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-2 rounded-2xl overflow-hidden border border-white/5">
            {post.media_urls.map((url, i) => (
              <img key={i} src={url} alt="Post media" className="w-full object-cover max-h-[400px]" />
            ))}
          </div>
        )}
      </div>

      {/* Post Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <div className="flex items-center gap-6">
          <button
            onClick={handleLike}
            className={`flex items-center gap-2 text-sm font-medium transition-all hover:scale-110 ${
              isLiked ? "text-rose-500" : "text-muted-foreground hover:text-rose-500"
            }`}
          >
            <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
            {likesCount}
          </button>
          
          <Link
            href={`/dashboard/feed/${post.id}`}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-brand-400 transition-all hover:scale-110"
          >
            <MessageCircle className="h-5 w-5" />
            {post.comments_count}
          </Link>
          
          <button className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-purple-400 transition-all hover:scale-110">
            <Share2 className="h-5 w-5" />
          </button>
        </div>
        
        <button className="text-muted-foreground hover:text-brand-400 transition-all hover:scale-110">
          <Bookmark className="h-5 w-5" />
        </button>
      </div>
    </motion.div>
  );
}
