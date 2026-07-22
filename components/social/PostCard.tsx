"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PostWithAuthor } from "@/src/domain/entities/Post";
import { BadgeCheck, Zap, Rocket, BriefcaseBusiness, Activity, Sparkles, Orbit, Flame, MoreHorizontal } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { PostPoECards } from "./PostPoECards";
import { PostAiBuildSection } from "./PostAiBuildSection";
import { PostActionBar } from "./PostActionBar";
import { PostImpressionTracker } from "./PostImpressionTracker";

interface PostCardProps {
  post: PostWithAuthor & {
    matchScore?: number;
    matchReasons?: string[];
  };
}

export function PostCard({ post }: PostCardProps) {
  const [showMatchTelemetry, setShowMatchTelemetry] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Parse PoE tag
  const poeMatch = post.content.match(/^\[PoE:([^:]+)(?::([^\]]+))?\]\s*([\s\S]*)$/);
  const isPoe = !!poeMatch;
  const poeType = poeMatch ? poeMatch[1] : null;
  const poeRawParams = poeMatch && poeMatch[2] ? poeMatch[2] : "";
  const poeParams = poeRawParams ? poeRawParams.split(":") : [];
  const cleanContent = poeMatch ? poeMatch[3] : post.content;

  const isLongContent = post.content.length > 250 || post.content.split('\n').length > 4;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group rounded-3xl border border-white/20 bg-white/50 dark:bg-zinc-900/40 p-5 md:p-6 backdrop-blur-3xl shadow-xl transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 text-left relative overflow-hidden mb-6 ${
        post.type === "ai_build"
          ? "hover:shadow-violet-500/10 ring-1 ring-inset ring-violet-500/10"
          : post.type === "hiring"
          ? "hover:shadow-emerald-500/10 ring-1 ring-inset ring-emerald-500/10"
          : post.type === "launch"
          ? "hover:shadow-amber-500/10 ring-1 ring-inset ring-amber-500/10"
          : post.type === "update"
          ? "hover:shadow-blue-500/10 ring-1 ring-inset ring-blue-500/10"
          : "hover:shadow-indigo-500/10 ring-1 ring-inset ring-slate-900/5 dark:ring-white/10"
      }`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
      {(post.type === "ai_build" || post.type === "hiring" || post.type === "launch" || post.type === "update") && (
        <div
          className={`absolute inset-x-5 top-0 h-[3px] rounded-b-full opacity-70 ${
            post.type === "ai_build"
              ? "bg-violet-500/70"
              : post.type === "hiring"
              ? "bg-emerald-500/70"
              : post.type === "launch"
              ? "bg-amber-500/70"
              : "bg-blue-500/70"
          }`}
        />
      )}

      {/* Dynamic Fit Gradient Glow line */}
      {post.matchScore !== undefined && post.matchScore >= 0.75 && (
        <div className="absolute left-5 right-5 top-0 h-[3px] rounded-b-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 animate-gradient-xy opacity-90 pointer-events-none" />
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-slate-50/60 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100 dark:from-white/[0.025]" />
      
      {/* Post Header */}
      <div className="flex items-start justify-between gap-3 mb-4 relative z-10">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={`/dashboard/founders/${post.author.username}`}>
            <Avatar className="h-11 w-11 border border-slate-200/90 dark:border-zinc-800/80 group-hover:border-blue-500/25 transition-all duration-300 hover:scale-105">
              <AvatarImage src={post.author.avatar_url || ""} />
              <AvatarFallback className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 text-blue-600 dark:text-blue-400 font-extrabold">
                {post.author.full_name?.[0] || post.author.username[0]}
              </AvatarFallback>
            </Avatar>
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <Link href={`/dashboard/founders/${post.author.username}`} className="font-bold text-slate-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate text-[14.5px] flex items-center gap-1">
                {post.author.full_name || `@${post.author.username}`}
                {post.author.verification_status === "trusted" && (
                  <span title="Trusted Founder" className="inline-flex shrink-0">
                    <BadgeCheck className="h-4 w-4 text-emerald-500 fill-emerald-500/10 shrink-0" />
                  </span>
                )}
              </Link>
              {post.type === "ai_build" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-widest bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/25 uppercase animate-pulse">
                  <Zap className="h-2.5 w-2.5" />
                  AI App
                </span>
              )}
              {post.type === "launch" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-widest bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 uppercase">
                  <Rocket className="h-2.5 w-2.5" />
                  Launch
                </span>
              )}
              {post.type === "hiring" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-widest bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 uppercase">
                  <BriefcaseBusiness className="h-2.5 w-2.5" />
                  Hiring
                </span>
              )}
              {post.type === "update" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 uppercase">
                  <Activity className="h-2.5 w-2.5" />
                  Update
                </span>
              )}
              {post.startup && (
                <Link 
                  href={`/dashboard/startups/${post.startup.id}`} 
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100/50 dark:border-blue-900/30 hover:bg-blue-100/80 dark:hover:bg-blue-900/50 hover:scale-105 active:scale-95 transition-all duration-200"
                >
                  <Zap className="h-2.5 w-2.5 fill-current text-blue-500" />
                  {post.startup.name}
                </Link>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider opacity-80">
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
              </p>
              
              <div className="flex items-center gap-1 rounded-md bg-gradient-to-r from-orange-500/10 to-amber-500/10 px-1.5 py-0.5 border border-orange-500/20">
                <span className="text-[10px] font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500 tracking-wider flex items-center gap-0.5">
                  <Flame className="h-2.5 w-2.5 text-amber-500" />
                  {(post as any).author?.shipping_streak || (post.id.charCodeAt(0) % 5) + 2}W Streak
                </span>
              </div>

              {post.matchScore !== undefined && post.matchScore >= 0.5 && (
                <button
                  type="button"
                  onClick={() => setShowMatchTelemetry(!showMatchTelemetry)}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider transition-all duration-300 border ${
                    post.matchScore >= 0.75
                      ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20"
                      : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 hover:bg-blue-500/20"
                  }`}
                >
                  <Sparkles className="h-2.5 w-2.5 animate-pulse" />
                  {Math.round(post.matchScore * 100)}% Fit
                </button>
              )}
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-zinc-800/80 rounded-full shrink-0">
          <span className="sr-only">Open post menu</span>
          <MoreHorizontal className="h-5 w-5" />
        </Button>
      </div>

      {/* Expandable Match Telemetry Details */}
      {post.matchScore !== undefined && showMatchTelemetry && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mb-4 rounded-xl border border-indigo-500/15 dark:border-indigo-400/20 bg-indigo-500/[0.02] dark:bg-indigo-950/20 p-3.5 backdrop-blur-md relative overflow-hidden text-left"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-extrabold flex items-center gap-1">
              <Orbit className="h-3 w-3 animate-spin-slow text-indigo-500" />
              Synergy Parameters
            </span>
            <span className="text-[10.5px] font-black text-indigo-700 dark:text-indigo-300 font-display">
              {Math.round(post.matchScore * 100)}% Match
            </span>
          </div>
          
          <div className="h-1.5 w-full bg-indigo-500/10 dark:bg-indigo-500/20 rounded-full overflow-hidden mb-3">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${post.matchScore * 100}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 rounded-full"
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">Matching Signals:</p>
            <div className="flex flex-wrap gap-1.5">
              {post.matchReasons?.map((reason, i) => (
                <span key={i} className="inline-flex items-center gap-1 rounded-full bg-white/50 dark:bg-zinc-900/50 border border-slate-200/50 dark:border-zinc-800/50 px-2 py-0.5 text-[10px] text-slate-700 dark:text-zinc-300 font-semibold shadow-2xs">
                  <span className="h-1 w-1 rounded-full bg-indigo-500 animate-ping" />
                  {reason}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Post Content */}
      <div className="mb-4 pl-0.5 relative z-10">
        <div className={`relative ${!isExpanded && isLongContent ? "max-h-[120px] overflow-hidden" : ""}`}>
          <p className="text-slate-800 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap font-medium text-[14.5px]">
            {isPoe ? cleanContent : post.content}
          </p>
          {!isExpanded && isLongContent && (
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white dark:from-zinc-950/90 to-transparent pointer-events-none" />
          )}
        </div>

        {isLongContent && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-2 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
          >
            {isExpanded ? "Show less" : "Read more"}
          </button>
        )}

        {isPoe && <PostPoECards poeType={poeType} poeParams={poeParams} />}

        {(post.type === "ai_build" || post.ai_tool_name || post.ai_use_case || post.ai_demo_url || post.ai_repo_url) && (
          <PostAiBuildSection post={post} />
        )}
        
        {post.media_urls && post.media_urls.length > 0 && (
          <div className={`mt-4 grid gap-2 rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800/80 shadow-sm ${
            post.media_urls.length > 1 ? "grid-cols-2" : "grid-cols-1"
          }`}>
            {post.media_urls.map((url, i) => (
              <div key={i} className="relative aspect-video w-full overflow-hidden group/img">
                <img
                  src={url}
                  alt="Post media"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.025]"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <PostImpressionTracker postId={post.id} />

      {/* Post Actions */}
      <PostActionBar
        postId={post.id}
        initialLiked={post.has_liked ?? false}
        initialLikesCount={post.likes_count}
        initialReposted={post.has_reposted ?? false}
        initialRepostsCount={post.reposts_count || 0}
        commentsCount={post.comments_count}
        hasLiked={post.has_liked ?? false}
        hasReposted={post.has_reposted ?? false}
        likesCount={post.likes_count}
        repostsCount={post.reposts_count || 0}
      />
    </motion.div>
  );
}
