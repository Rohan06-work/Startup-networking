"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { PostWithAuthor } from "@/src/domain/entities/Post";
import {
  BadgeCheck,
  Zap,
  Rocket,
  BriefcaseBusiness,
  Activity,
  Sparkles,
  Orbit,
  MoreHorizontal,
  ExternalLink,
  Copy,
  User,
  Bookmark,
  EyeOff,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
} from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { PostPoECards } from "./PostPoECards";
import { PostAiBuildSection } from "./PostAiBuildSection";
import { PostActionBar } from "./PostActionBar";
import { PostImpressionTracker } from "./PostImpressionTracker";
import { toast } from "@/components/ui/use-toast";

interface PostCardProps {
  post: PostWithAuthor & {
    matchScore?: number;
    matchReasons?: string[];
  };
  currentUserId?: string;
  isSaved?: boolean;
  onToggleSave?: () => void;
  onHidePost?: () => void;
  onDeletePost?: (postId: string) => void;
}

export function PostCard({
  post,
  currentUserId,
  isSaved = false,
  onToggleSave,
  onHidePost,
  onDeletePost,
}: PostCardProps) {
  const [showMatchTelemetry, setShowMatchTelemetry] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [liveViewsCount, setLiveViewsCount] = useState(post.views_count ?? 0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedMediaUrls, setFailedMediaUrls] = useState<Set<string>>(() => new Set());
  const menuRef = useRef<HTMLDivElement>(null);

  const validMediaUrls = (post.media_urls || []).filter((url) => url && !failedMediaUrls.has(url));

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleLightboxKeys = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight" && validMediaUrls.length > 1) {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % validMediaUrls.length));
      }
      if (e.key === "ArrowLeft" && validMediaUrls.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + validMediaUrls.length) % validMediaUrls.length
        );
      }
    };
    window.addEventListener("keydown", handleLightboxKeys);
    return () => window.removeEventListener("keydown", handleLightboxKeys);
  }, [lightboxIndex, validMediaUrls.length]);

  useEffect(() => {
    setLiveViewsCount(post.views_count ?? 0);
  }, [post.views_count]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  const handleCopyPostLink = async () => {
    setMenuOpen(false);
    const url = `${window.location.origin}/dashboard/feed/${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied", description: "Post permalink copied to clipboard." });
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  };

  // Parse PoE tag
  const poeMatch = post.content.match(/^\[PoE:([^:]+)(?::([^\]]+))?\]\s*([\s\S]*)$/);
  const isPoe = !!poeMatch;
  const poeType = poeMatch ? poeMatch[1] : null;
  const poeRawParams = poeMatch && poeMatch[2] ? poeMatch[2] : "";
  const poeParams = poeRawParams ? poeRawParams.split(":") : [];
  const cleanContent = poeMatch ? poeMatch[3] : post.content;

  const isLongContent = post.content.length > 250 || post.content.split("\n").length > 4;

  return (
    <article
      className="group relative mb-4 overflow-hidden rounded-2xl border border-border bg-card p-5 text-left transition-colors duration-150 hover:border-foreground/20 md:p-6"
    >

      {/* Post Header */}
      <div className="flex items-start justify-between gap-3 mb-4 relative z-20">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={`/dashboard/founders/${post.author.username}`}>
            <Avatar className="h-11 w-11 border border-slate-200/90 dark:border-border/80 group-hover:border-blue-500/25 transition-transform duration-200 hover:scale-105">
              <AvatarImage src={post.author.avatar_url || ""} />
              <AvatarFallback className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 text-blue-600 dark:text-blue-400 font-extrabold">
                {post.author.full_name?.[0] || post.author.username[0]}
              </AvatarFallback>
            </Avatar>
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <Link
                href={`/dashboard/founders/${post.author.username}`}
                className="font-bold text-slate-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate text-[14.5px] flex items-center gap-1"
              >
                {post.author.full_name || `@${post.author.username}`}
                {post.author.verification_status === "trusted" && (
                  <span title="Trusted Founder" className="inline-flex shrink-0">
                    <BadgeCheck className="h-4 w-4 text-emerald-500 fill-emerald-500/10 shrink-0" />
                  </span>
                )}
              </Link>
              {post.type === "ai_build" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-widest bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/25 uppercase">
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
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25 uppercase">
                  <Activity className="h-2.5 w-2.5" />
                  Update
                </span>
              )}
              {post.startup && (
                <Link
                  href={`/dashboard/startups/${post.startup.id}`}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100/50 dark:border-blue-900/30 hover:bg-blue-100/80 dark:hover:bg-blue-900/50 transition-colors"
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

              {post.matchScore !== undefined && post.matchScore >= 0.5 && (
                <button
                  type="button"
                  onClick={() => setShowMatchTelemetry(!showMatchTelemetry)}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider transition-colors border ${
                    post.matchScore >= 0.75
                      ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20"
                      : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 hover:bg-blue-500/20"
                  }`}
                >
                  <Sparkles className="h-2.5 w-2.5" />
                  {Math.round(post.matchScore * 100)}% Fit
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Post Options Menu */}
        <div className="relative shrink-0" ref={menuRef}>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Open post menu"
            className="text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-zinc-800/80 rounded-full"
          >
            <MoreHorizontal className="h-5 w-5" />
          </Button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-1.5 w-52 rounded-2xl border border-border/80 bg-card/98 p-1.5 shadow-2xl backdrop-blur-md z-30 text-left animate-scale-in"
            >
              <Link
                href={`/dashboard/feed/${post.id}`}
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                Open full post
              </Link>
              <Link
                href={`/dashboard/founders/${post.author.username}`}
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors"
              >
                <User className="h-3.5 w-3.5 text-muted-foreground" />
                View @{post.author.username}
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={handleCopyPostLink}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors text-left"
              >
                <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                Copy link
              </button>
              {onToggleSave && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onToggleSave();
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors text-left"
                >
                  <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-amber-500 text-amber-500" : "text-muted-foreground"}`} />
                  {isSaved ? "Remove from saved" : "Save post"}
                </button>
              )}
              {onHidePost && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onHidePost();
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors text-left"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide from feed
                </button>
              )}
              {currentUserId === post.author_id && onDeletePost && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onDeletePost(post.id);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors text-left"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete post
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Expandable Match Telemetry Details */}
      {post.matchScore !== undefined && showMatchTelemetry && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mb-4 rounded-xl border border-indigo-500/15 dark:border-indigo-400/20 bg-indigo-500/[0.03] dark:bg-indigo-950/20 p-3.5 relative overflow-hidden text-left"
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

          <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden mb-3">
            <div
              style={{ width: `${post.matchScore * 100}%` }}
              className="h-full bg-blue-600 dark:bg-blue-400 rounded-full transition-[width] duration-500"
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">Matching Signals:</p>
            <div className="flex flex-wrap gap-1.5">
              {post.matchReasons?.map((reason, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 rounded-full bg-card/80 border border-border/60 px-2 py-0.5 text-[10px] text-foreground/85 font-semibold shadow-2xs"
                >
                  <span className="h-1 w-1 rounded-full bg-indigo-500" />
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
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-card to-transparent pointer-events-none" />
          )}
        </div>

        {isLongContent && (
          <button
            type="button"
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

        {validMediaUrls.length > 0 && (
          <div
            className={`mt-4 grid gap-2 rounded-2xl overflow-hidden border border-slate-200 dark:border-border/80 shadow-sm ${
              validMediaUrls.length > 1 ? "grid-cols-2" : "grid-cols-1"
            }`}
          >
            {validMediaUrls.map((url, i) => (
              <button
                key={url + i}
                type="button"
                onClick={() => setLightboxIndex(i)}
                className="relative aspect-video w-full overflow-hidden group/img cursor-zoom-in text-left"
                aria-label="Inspect post image"
              >
                <img
                  src={url}
                  alt="Post media"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover/img:scale-[1.02]"
                  loading="lazy"
                  onError={() =>
                    setFailedMediaUrls((prev) => {
                      const next = new Set(prev);
                      next.add(url);
                      return next;
                    })
                  }
                />
                <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white opacity-0 transition-opacity group-hover/img:opacity-100">
                  <ZoomIn className="h-3 w-3" />
                  Expand
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {lightboxIndex !== null && validMediaUrls[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close image preview"
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          {validMediaUrls.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((prev) =>
                  prev === null ? 0 : (prev - 1 + validMediaUrls.length) % validMediaUrls.length
                );
              }}
              aria-label="Previous image"
              className="absolute left-4 sm:left-8 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          <img
            src={validMediaUrls[lightboxIndex]}
            alt="Full size post media"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
          />

          {validMediaUrls.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((prev) =>
                  prev === null ? 0 : (prev + 1) % validMediaUrls.length
                );
              }}
              aria-label="Next image"
              className="absolute right-4 sm:right-8 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>
      )}

      <PostImpressionTracker
        postId={post.id}
        onRecorded={(nextCount) => {
          setLiveViewsCount((prev) =>
            typeof nextCount === "number" ? Math.max(prev, nextCount) : prev + 1
          );
        }}
      />

      {/* Post Actions */}
      <PostActionBar
        postId={post.id}
        initialLiked={post.has_liked ?? false}
        initialLikesCount={post.likes_count}
        initialReposted={post.has_reposted ?? false}
        initialRepostsCount={post.reposts_count || 0}
        commentsCount={post.comments_count}
        viewsCount={liveViewsCount}
        hasLiked={post.has_liked ?? false}
        hasReposted={post.has_reposted ?? false}
        likesCount={post.likes_count}
        repostsCount={post.reposts_count || 0}
        isSaved={isSaved}
        onToggleSave={onToggleSave}
      />
    </article>
  );
}
