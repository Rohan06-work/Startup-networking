"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PostWithAuthor } from "@/src/domain/entities/Post";
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Zap, Repeat2, ExternalLink, Sparkles, Orbit, Rocket, BriefcaseBusiness, Activity, Flame, BadgeCheck, Star, GitFork } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { likePost, unlikePost, toggleRepost } from "@/lib/actions/social.actions";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { PostAiReview } from "./PostAiReview";

interface PostCardProps {
  post: PostWithAuthor & {
    matchScore?: number;
    matchReasons?: string[];
  };
}

export function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.has_liked);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [hasReposted, setHasReposted] = useState(post.has_reposted);
  const [repostsCount, setRepostsCount] = useState(post.reposts_count || 0);
  const [showMatchTelemetry, setShowMatchTelemetry] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const [githubStats, setGithubStats] = useState<{ stars: number; forks: number; language: string } | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!post.ai_repo_url) return;
    const match = post.ai_repo_url.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) return;
    const owner = match[1];
    const repo = match[2].replace(/\.git$/, "");
    fetch(`https://api.github.com/repos/${owner}/${repo}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch repo");
        return res.json();
      })
      .then((data) => {
        setGithubStats({
          stars: data.stargazers_count,
          forks: data.forks_count,
          language: data.language,
        });
      })
      .catch((err) => console.error("Error fetching github stats:", err));
  }, [post.ai_repo_url]);

  const [reactions, setReactions] = useState<{ [key: string]: boolean }>({
    ship_it: false,
    fire: false,
    mindblown: false,
    vibe_check: false,
  });

  const [reactionCounts, setReactionCounts] = useState<{ [key: string]: number }>({
    ship_it: 0,
    fire: 0,
    mindblown: 0,
    vibe_check: 0,
  });

  // Helper to generate a stable pseudo-random count based on the post ID string
  const getSeedCount = (postId: string, reactionType: string) => {
    let hash = 0;
    const str = postId + reactionType;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash % 8); // stable number between 0 and 7
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storageKey = `startupsync-reactions-${post.id}`;
    const saved = localStorage.getItem(storageKey);
    let userReactions = { ship_it: false, fire: false, mindblown: false, vibe_check: false };
    if (saved) {
      try {
        userReactions = JSON.parse(saved);
      } catch (e) {}
    }
    setReactions(userReactions);

    setReactionCounts({
      ship_it: getSeedCount(post.id, "ship_it") + (userReactions.ship_it ? 1 : 0),
      fire: getSeedCount(post.id, "fire") + (userReactions.fire ? 1 : 0),
      mindblown: getSeedCount(post.id, "mindblown") + (userReactions.mindblown ? 1 : 0),
      vibe_check: getSeedCount(post.id, "vibe_check") + (userReactions.vibe_check ? 1 : 0),
    });
  }, [post.id]);

  const handleReact = (type: string) => {
    const isCurrentlyReacted = reactions[type];
    const newReactions = { ...reactions, [type]: !isCurrentlyReacted };
    setReactions(newReactions);
    if (typeof window !== "undefined") {
      localStorage.setItem(`startupsync-reactions-${post.id}`, JSON.stringify(newReactions));
    }

    setReactionCounts((prev) => ({
      ...prev,
      [type]: isCurrentlyReacted ? Math.max(0, prev[type] - 1) : prev[type] + 1,
    }));
  };

  const isLongContent = post.content.length > 250 || post.content.split('\n').length > 4;

  useEffect(() => {
    setLikesCount(post.likes_count);
    setIsLiked(post.has_liked);
    setHasReposted(post.has_reposted);
    setRepostsCount(post.reposts_count || 0);
  }, [post.likes_count, post.has_liked, post.has_reposted, post.reposts_count]);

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

  const handleRepost = async () => {
    const previousReposted = hasReposted;
    const previousCount = repostsCount;

    setHasReposted(!hasReposted);
    setRepostsCount(hasReposted ? repostsCount - 1 : repostsCount + 1);

    try {
      const res = await toggleRepost(post.id);
      if (res.error) throw new Error(res.error);
      if (res.reposted !== undefined) {
        setHasReposted(res.reposted);
      }
    } catch (error) {
      setHasReposted(previousReposted);
      setRepostsCount(previousCount);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group premium-glass-card mb-5 rounded-[1.35rem] p-4 md:p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_48px_-34px_rgba(37,99,235,0.22)] text-left relative overflow-hidden ${
        post.type === "ai_build"
          ? "ring-1 ring-inset ring-violet-500/10"
          : post.type === "hiring"
          ? "ring-1 ring-inset ring-emerald-500/10"
          : post.type === "launch"
          ? "ring-1 ring-inset ring-amber-500/10"
          : post.type === "update"
          ? "ring-1 ring-inset ring-blue-500/10"
          : "ring-1 ring-inset ring-slate-900/5 dark:ring-white/10"
      }`}
    >
      <div className="card-reflection" />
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
                  {(post as any).author?.shipping_streak || Math.floor(Math.random() * 5) + 2}W Streak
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
            {post.content}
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

        {(post.type === "ai_build" || post.ai_tool_name || post.ai_use_case || post.ai_demo_url || post.ai_repo_url) && (
          <div className="space-y-3">
            <div className="mt-4 relative overflow-hidden rounded-2xl border border-blue-500/10 dark:border-blue-400/15 bg-gradient-to-b from-blue-50/20 to-blue-50/[0.02] dark:from-blue-950/10 dark:to-blue-950/[0.02] p-5 backdrop-blur-md shadow-sm">
              <div className="absolute -top-4 -right-4 p-4 opacity-5 blur-sm pointer-events-none">
                <Zap className="h-32 w-32 text-blue-500" />
              </div>
              <div className="flex items-center gap-2 mb-3.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  <Zap className="h-3.5 w-3.5 fill-current" />
                </span>
                <p className="text-[10px] uppercase tracking-[0.18em] text-blue-700 dark:text-blue-400 font-black">AI Shipyard Build</p>
              </div>
              <div className="space-y-3.5 text-sm relative z-10">
                {post.ai_tool_name && (
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9px] uppercase tracking-wider text-blue-600/70 dark:text-blue-400/70 font-black">Tool Name</span>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-400 font-black text-[16px] tracking-tight">{post.ai_tool_name}</span>
                  </div>
                )}
                {post.ai_use_case && (
                  <div className="flex flex-col gap-0.5 mt-1.5">
                    <span className="text-[9px] uppercase tracking-wider text-blue-600/70 dark:text-blue-400/70 font-black">Use Case</span>
                    <div className="border border-blue-500/10 dark:border-blue-400/10 bg-white/40 dark:bg-zinc-900/40 p-3 rounded-xl">
                      <span className="text-slate-700 dark:text-zinc-300 leading-relaxed font-semibold text-[13px]">{post.ai_use_case}</span>
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 pt-2">
                  {post.ai_demo_url && (
                    <>
                      <a href={post.ai_demo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-[0_4px_12px_rgba(37,99,235,0.2)] hover:from-blue-500 hover:to-indigo-500 hover:scale-[1.03] active:scale-[0.98] transition-all">
                        View Demo <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setShowPreview(!showPreview)}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 px-3.5 py-2 text-xs font-bold text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:scale-[1.03] active:scale-[0.98] transition-all"
                      >
                        {showPreview ? "Hide Preview" : "Show Preview"}
                      </button>
                    </>
                  )}
                  {post.ai_repo_url && (
                    <a href={post.ai_repo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 px-3.5 py-2 text-xs font-bold text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:scale-[1.03] active:scale-[0.98] transition-all">
                      GitHub Repo <ExternalLink className="h-3.5 w-3.5" />
                      {githubStats && (
                        <span className="ml-1.5 flex items-center gap-1 border-l border-slate-300 dark:border-zinc-700 pl-1.5 text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold">
                          <Star className="h-3 w-3 text-amber-500 fill-amber-500/10" /> {githubStats.stars}
                          <GitFork className="h-3 w-3 text-blue-500 ml-0.5" /> {githubStats.forks}
                          {githubStats.language && <span className="ml-1 rounded bg-slate-100 dark:bg-zinc-850 px-1 py-0.2">{githubStats.language}</span>}
                        </span>
                      )}
                    </a>
                  )}
                </div>

                {showPreview && post.ai_demo_url && (
                  <div className="mt-3 relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-slate-50 dark:bg-zinc-950/20">
                    <img
                      src={`https://api.microlink.io/?url=${encodeURIComponent(post.ai_demo_url)}&screenshot=true&embed=screenshot.url`}
                      alt="Live Demo Preview"
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                )}
                
                {(post.ai_stack_tags?.length ?? 0) > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-blue-500/10 dark:border-blue-400/10 mt-3">
                    {post.ai_stack_tags!.slice(0, 6).map((tag) => (
                      <span key={tag} className="rounded-full border border-blue-500/10 dark:border-blue-400/10 bg-blue-500/5 dark:bg-blue-400/5 px-2.5 py-0.5 text-[9px] font-bold text-blue-600 dark:text-blue-400 shadow-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <PostAiReview postId={post.id} stackTags={post.ai_stack_tags || []} content={post.content} />
          </div>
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

      {/* Post Actions */}
      <div className="flex flex-col gap-3.5 pt-3 border-t border-slate-100/80 dark:border-zinc-800/80 relative z-10">
        {/* Vibe Shipyard Reactions */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100/50 dark:border-zinc-800/30 pb-3">
          <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 mr-1 flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-violet-500 animate-pulse" /> reactions:
          </span>
          {[
            { type: "ship_it", emoji: "🚀", label: "Ship It" },
            { type: "fire", emoji: "🔥", label: "Fire" },
            { type: "mindblown", emoji: "🤯", label: "Mindblown" },
            { type: "vibe_check", emoji: "💚", label: "Vibe Check" },
          ].map((item) => {
            const isReacted = reactions[item.type];
            const count = reactionCounts[item.type] || 0;
            return (
              <motion.button
                key={item.type}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9, y: -2 }}
                onClick={() => handleReact(item.type)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-all border ${
                  isReacted
                    ? "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/30 shadow-[0_4px_12px_rgba(139,92,246,0.15)]"
                    : "bg-slate-500/[0.03] dark:bg-zinc-900/40 text-muted-foreground hover:text-zinc-700 dark:hover:text-zinc-200 border-transparent hover:border-slate-300 dark:hover:border-zinc-800"
                }`}
              >
                <span className="text-sm">{item.emoji}</span>
                <span className="hidden sm:inline">{item.label}</span>
                <span className={`text-[10px] font-mono ${isReacted ? "text-violet-600 dark:text-violet-400 font-black" : "text-zinc-500 font-bold"}`}>
                  {count}
                </span>
              </motion.button>
            );
          })}
        </div>

        <div className="flex w-full flex-wrap items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleLike}
            aria-pressed={isLiked}
            className={`inline-flex items-center justify-center gap-2 text-xs font-bold rounded-full px-3.5 py-2 transition-all duration-300 border whitespace-nowrap group ${
              isLiked
                ? "bg-rose-500/10 text-rose-500 border-rose-500/20"
                : "text-muted-foreground hover:text-rose-500 hover:bg-rose-500/5 dark:hover:bg-rose-500/10 border-transparent hover:border-rose-500/15"
            }`}
          >
            <motion.div
              animate={isLiked ? { scale: [1, 1.3, 1] } : { scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Heart className={`h-4 w-4 transition-transform duration-300 group-hover:scale-110 ${isLiked ? "fill-current text-rose-500" : ""}`} />
            </motion.div>
            Like {likesCount > 0 ? `(${likesCount})` : ""}
          </motion.button>
          
          <Link
            href={`/dashboard/feed/${post.id}`}
            className="inline-flex items-center justify-center gap-2 text-xs font-bold text-muted-foreground hover:text-blue-500 hover:bg-blue-500/5 dark:hover:bg-blue-500/10 border border-transparent hover:border-blue-500/15 rounded-full px-3.5 py-2 active:scale-95 transition-all duration-300 whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4" />
            Comment {post.comments_count > 0 ? `(${post.comments_count})` : ""}
          </Link>
          
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleRepost}
            aria-pressed={hasReposted}
            className={`inline-flex items-center justify-center gap-2 text-xs font-bold rounded-full px-3.5 py-2 transition-all duration-300 border whitespace-nowrap group ${
              hasReposted
                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                : "text-muted-foreground hover:text-emerald-500 hover:bg-emerald-500/5 dark:hover:bg-emerald-500/10 border-transparent hover:border-emerald-500/15"
            }`}
          >
            <motion.div
              animate={hasReposted ? { rotate: [0, 180, 360] } : { rotate: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <Repeat2 className={`h-4 w-4 transition-transform duration-300 group-hover:rotate-180`} />
            </motion.div>
            Repost {repostsCount > 0 ? `(${repostsCount})` : ""}
          </motion.button>

          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 text-xs font-bold text-muted-foreground hover:text-violet-500 hover:bg-violet-500/5 dark:hover:bg-violet-500/10 border border-transparent hover:border-violet-500/15 rounded-full px-3.5 py-2 active:scale-95 transition-all duration-300 whitespace-nowrap"
          >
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
