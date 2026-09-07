"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Activity, Bookmark, Briefcase, Flame, PencilLine, Radio, RefreshCw, Rocket, Search, Sparkles, Users, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CreatePost } from "./CreatePost";
import { PostCard } from "./PostCard";
import { useRealtimeFeed } from "@/hooks/useRealtimeFeed";
import type { PostWithAuthor } from "@/src/domain/entities/Post";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { calculateFeedTrendingScore, summarizeFeedOperations } from "@/lib/feed/operations";
import { FeedPulse } from "./FeedPulse";
import { getInitialFeedComposerOpen } from "@/lib/feed/composer-state";
import { getNextFeedSpotlight, isSavedFeedPost } from "@/lib/feed/experience";

const feedFilters = [
  { key: "all", label: "All", icon: Radio },
  { key: "hiring", label: "Hiring", icon: Briefcase },
  { key: "updates", label: "Updates", icon: Activity },
  { key: "launches", label: "Launches", icon: Rocket },
  { key: "ai_builds", label: "AI Builds", icon: Sparkles },
] as const;

const sortOptions = [
  { key: "fit", label: "Recommended" },
  { key: "latest", label: "Latest" },
  { key: "trending", label: "Trending" },
] as const;

const mobileNavItems = [
  { href: "/dashboard/feed", label: "Feed" },
  { href: "/dashboard/community", label: "Network" },
  { href: "/dashboard/startups", label: "Startups" },
  { href: "/dashboard/jobs", label: "Jobs" },
  { href: "/dashboard/ai-shipyard", label: "AI Shipyard" },
] as const;

interface FeedClientProps {
  initialPosts: PostWithAuthor[];
  currentUser: {
    id: string;
    username: string;
    full_name: string | null;
    avatar_url: string | null;
  };
  initialQuery?: string;
  initialFilter?: "all" | "hiring" | "updates" | "launches" | "ai_builds";
  profileHref?: string;
  followerCount?: number;
  momentumScore?: number;
}

export function FeedClient({
  initialPosts,
  currentUser,
  initialQuery = "",
  initialFilter = "all",
  profileHref = `/dashboard/founders/${currentUser.username}`,
  followerCount = 0,
  momentumScore = 0,
}: FeedClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [posts, setPosts] = useState<PostWithAuthor[]>(initialPosts);
  const [query, setQuery] = useState(initialQuery);
  const [isPosting, setIsPosting] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"all" | "hiring" | "updates" | "launches" | "ai_builds">(initialFilter);
  const [sortBy, setSortBy] = useState<"fit" | "latest" | "trending">("fit");
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(() => new Set());
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(null);
  const [isComposerOpen, setIsComposerOpen] = useState(() =>
    getInitialFeedComposerOpen(searchParams?.get("compose"))
  );

  const onPostInsert = useCallback((post: PostWithAuthor) => {
    if (post.author_id === currentUser.id) {
      setIsPosting(false);
    }
    const enhancedPost = {
      ...post,
      matchScore: post.author_id === currentUser.id ? 0.95 : 0.75,
      matchReasons: post.author_id === currentUser.id 
        ? ["Your live update"] 
        : ["Live network signal"],
    };
    setPosts((prev) => {
      const existing = prev.find((p) => p.id === post.id);
      if (existing) {
        return prev.map((p) => (p.id === post.id ? { ...p, ...enhancedPost } : p));
      }
      return [enhancedPost, ...prev];
    });
  }, [currentUser.id]);

  const onPostUpdate = useCallback((postId: string, patch: Partial<PostWithAuthor>) => {
    setPosts((prev) => prev.map((post) => (post.id === postId ? { ...post, ...patch } : post)));
  }, []);

  const onPostDelete = useCallback((postId: string) => {
    setPosts((prev) => prev.filter((post) => post.id !== postId));
  }, []);

  const onLikeDelta = useCallback((postId: string, delta: number) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, likes_count: Math.max(0, post.likes_count + delta) }
          : post
      )
    );
  }, []);

  const onCommentDelta = useCallback((postId: string, delta: number) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, comments_count: Math.max(0, post.comments_count + delta) }
          : post
      )
    );
  }, []);

  const realtimeHandlers = useMemo(
    () => ({
      onPostInsert,
      onPostUpdate,
      onPostDelete,
      onLikeDelta,
      onCommentDelta,
    }),
    [onCommentDelta, onLikeDelta, onPostDelete, onPostInsert, onPostUpdate]
  );

  useRealtimeFeed(currentUser.id, realtimeHandlers);

  useEffect(() => {
    const next = new URLSearchParams(searchParams?.toString() || "");
    if (query.trim()) next.set("q", query.trim());
    else next.delete("q");
    if (activeFilter !== "all") next.set("filter", activeFilter);
    else next.delete("filter");
    if (query.trim().startsWith("#")) next.set("tag", query.trim().slice(1));
    else next.delete("tag");
    const nextQuery = next.toString();
    const currentQuery = searchParams?.toString() || "";
    if (nextQuery === currentQuery) return;
    const url = nextQuery ? `${pathname}?${nextQuery}` : pathname;
    router.replace(url, { scroll: false });
  }, [activeFilter, pathname, query, router, searchParams]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let filtered = posts;

    if (q) {
      filtered = posts.filter((post) => {
        const haystack = [
          post.content,
          post.author.full_name ?? "",
          post.author.username,
          post.startup?.name ?? "",
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    filtered = filtered.filter((post) => {
      if (activeFilter === "hiring") return post.type === "hiring";
      if (activeFilter === "updates") return post.type === "update";
      if (activeFilter === "launches") return post.type === "launch";
      if (activeFilter === "ai_builds") return post.type === "ai_build";
      return true;
    });

    if (showSavedOnly) {
      filtered = filtered.filter((post) => isSavedFeedPost(savedPostIds, post.id));
    }

    // Sort logic
    return [...filtered].sort((a: any, b: any) => {
      if (sortBy === "latest") {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }

      if (sortBy === "trending") {
        const scoreA = calculateFeedTrendingScore(a);
        const scoreB = calculateFeedTrendingScore(b);
        if (scoreA !== scoreB) return scoreB - scoreA;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }

      // Default: fit
      const scoreA = a.matchScore !== undefined ? a.matchScore : 0.5;
      const scoreB = b.matchScore !== undefined ? b.matchScore : 0.5;
      if (scoreA !== scoreB) {
        return scoreB - scoreA;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [posts, query, activeFilter, savedPostIds, showSavedOnly, sortBy]);


  const visibleSummary = useMemo(
    () =>
      summarizeFeedOperations(filteredPosts, {
        openJobs: 0,
        trendingTags: 0,
        suggestedProfiles: 0,
      }),
    [filteredPosts],
  );

  const filterCounts = useMemo(() => {
    return {
      all: posts.length,
      hiring: posts.filter((p) => p.type === "hiring").length,
      updates: posts.filter((p) => p.type === "update").length,
      launches: posts.filter((p) => p.type === "launch").length,
      ai_builds: posts.filter((p) => p.type === "ai_build").length,
    };
  }, [posts]);

  const spotlightPost = useMemo(() => getNextFeedSpotlight(filteredPosts), [filteredPosts]);
  const savedCount = savedPostIds.size;

  const toggleSavedOnly = () => setShowSavedOnly((current) => !current);

  const toggleSavedPost = (postId: string) => {
    setSavedPostIds((current) => {
      const next = new Set(current);
      if (next.has(postId)) next.delete(postId);
      else next.add(postId);
      return next;
    });
  };

  const refreshFeed = () => {
    setLastRefreshedAt(new Date());
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {/* Mobile profile strip (sidebars are hidden on small screens) */}
      <div className="rounded-lg border border-border/80 bg-card/90 p-4 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <Link href={profileHref} className="flex items-center gap-3 min-w-0">
            <Avatar className="h-10 w-10 border border-border">
              <AvatarImage src={currentUser.avatar_url || ""} />
              <AvatarFallback className="bg-brand-500/10 text-brand-400 font-bold">
                {(currentUser.full_name?.[0] || currentUser.username?.[0] || "B").toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 text-left">
              <p className="text-sm font-bold text-foreground truncate">
                {currentUser.full_name || `@${currentUser.username}`}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold truncate">
                View profile
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground shrink-0">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Users className="h-3.5 w-3.5" /> {followerCount}
            </span>
            <span className="inline-flex items-center gap-1 text-brand-400 whitespace-nowrap">
              <Activity className="h-3.5 w-3.5" /> {momentumScore}
            </span>
          </div>
        </div>
        <div className="hide-scrollbar mt-4 flex gap-2 overflow-x-auto">
          {mobileNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                item.href === "/dashboard/feed"
                  ? "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300"
                  : "border-border bg-muted/30 text-foreground hover:bg-muted/60"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {isComposerOpen ? (
        <CreatePost
          user={currentUser}
          isPosting={isPosting}
          onDismiss={() => setIsComposerOpen(false)}
          onPostSubmitted={() => setIsPosting(true)}
          placeholder="Share what changed: shipped feature, hiring need, blocker, launch, metric, or repo..."
        />
      ) : (
        <button
          type="button"
          onClick={() => setIsComposerOpen(true)}
          className="group mb-6 flex w-full items-center gap-3 rounded-lg border border-border bg-card p-4 text-left shadow-sm transition-[border-color,box-shadow] hover:border-blue-500/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Avatar className="h-10 w-10 shrink-0 border border-border">
            <AvatarImage src={currentUser.avatar_url || ""} />
            <AvatarFallback className="bg-blue-500/10 font-bold text-blue-700 dark:text-blue-300">
              {(currentUser.full_name?.[0] || currentUser.username?.[0] || "B").toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1 text-sm text-muted-foreground">Share an update, ask, launch, or hiring need</span>
          <span className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-bold text-white transition-colors group-hover:bg-blue-700">
            <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
            Start a post
          </span>
        </button>
      )}

      {/* Sticky Header with Integrated Search & Filter Tabs */}
      <div className="sticky top-[4.5rem] z-20 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-2xl py-3 border-b border-slate-200/60 dark:border-zinc-800/60 my-4 -mx-4 px-4 sm:-mx-6 sm:px-6 shadow-sm transition-all flex flex-col gap-3 md:flex-row md:items-center md:justify-between rounded-2xl">
        <div className="group relative w-full md:max-w-xs">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          </div>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search feed, founders, tags..."
            className="h-10 w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 bg-white/70 dark:bg-zinc-900/60 pl-9 pr-8 text-xs font-medium shadow-xs outline-none focus:border-blue-500/50 focus:bg-white dark:focus:bg-zinc-900 focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-500"
          />
          {query.trim().length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
              title="Clear search"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Clear search</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
          <div className="flex bg-slate-100/70 dark:bg-zinc-900/70 p-1 rounded-xl border border-slate-200/60 dark:border-zinc-800/60">
            {feedFilters.map((filter) => {
              const count = filterCounts[filter.key as keyof typeof filterCounts] || 0;
              return (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setActiveFilter(filter.key as typeof activeFilter)}
                  aria-pressed={activeFilter === filter.key}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                    activeFilter === filter.key
                      ? "bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/50 dark:border-zinc-700/50"
                      : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 hover:bg-slate-200/50 dark:hover:bg-zinc-800/40"
                  }`}
                >
                  <filter.icon className={`h-3.5 w-3.5 ${activeFilter === filter.key ? "text-blue-500" : ""}`} />
                  {filter.label}
                  {count > 0 && (
                    <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono ${
                      activeFilter === filter.key
                        ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                        : "bg-slate-200/80 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="h-6 w-px bg-slate-200 dark:bg-zinc-800 mx-1 shrink-0" />

          <div className="flex items-center gap-1 bg-slate-100/70 dark:bg-zinc-900/70 p-1 rounded-xl border border-slate-200/60 dark:border-zinc-800/60">
            {sortOptions.map((sortOption) => (
              <button
                key={sortOption.key}
                type="button"
                onClick={() => setSortBy(sortOption.key as typeof sortBy)}
                aria-pressed={sortBy === sortOption.key}
                className={`rounded-lg px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                  sortBy === sortOption.key
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-slate-700 dark:hover:text-zinc-300"
                }`}
              >
                {sortOption.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          <Sparkles className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>
            {sortBy === "fit" && "Recommended from your interests, fresh activity, and network signals."}
            {sortBy === "latest" && "Showing the newest activity first."}
            {sortBy === "trending" && "Trending weighs recent discussion and repost velocity more than old totals."}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleSavedOnly}
            aria-pressed={showSavedOnly}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
              showSavedOnly ? "border-amber-400/40 bg-amber-500/10 text-amber-700 dark:text-amber-300" : "border-border text-muted-foreground hover:bg-muted"
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${showSavedOnly ? "fill-current" : ""}`} />
            Saved {savedCount > 0 ? savedCount : ""}
          </button>
          <span className="text-xs font-semibold tabular-nums text-muted-foreground">
            {filteredPosts.length} {filteredPosts.length === 1 ? "post" : "posts"}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-indigo-500/15 bg-gradient-to-r from-indigo-500/[0.07] via-blue-500/[0.04] to-transparent p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
            <Flame className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">Signal spotlight</p>
            <p className="truncate text-sm font-bold text-foreground">
              {spotlightPost ? `Trending now: ${spotlightPost.author.full_name || `@${spotlightPost.author.username}`}` : "Your next founder update can set the pace."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {spotlightPost && (
            <button
              type="button"
              onClick={() => toggleSavedPost(spotlightPost.id)}
              aria-pressed={isSavedFeedPost(savedPostIds, spotlightPost.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/20 bg-background/70 px-3 py-2 text-xs font-bold text-indigo-700 transition-colors hover:bg-indigo-500/10 dark:text-indigo-300"
            >
              <Bookmark className={`h-3.5 w-3.5 ${isSavedFeedPost(savedPostIds, spotlightPost.id) ? "fill-current" : ""}`} />
              {isSavedFeedPost(savedPostIds, spotlightPost.id) ? "Saved" : "Save for later"}
            </button>
          )}
          <button type="button" onClick={refreshFeed} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-indigo-700">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>
      {lastRefreshedAt && <p className="-mt-1 text-right text-[10px] font-medium text-muted-foreground" aria-live="polite">Feed refreshed just now</p>}

      <FeedPulse summary={visibleSummary} />

      <div className="space-y-4">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => (
            <div key={post.id} className="relative">
              <button
                type="button"
                onClick={() => toggleSavedPost(post.id)}
                aria-label={isSavedFeedPost(savedPostIds, post.id) ? "Remove post from saved" : "Save post for later"}
                aria-pressed={isSavedFeedPost(savedPostIds, post.id)}
                className={`absolute right-4 top-4 z-20 inline-flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur transition-colors ${
                  isSavedFeedPost(savedPostIds, post.id) ? "border-amber-400/40 bg-amber-500/15 text-amber-600 dark:text-amber-300" : "border-border/70 bg-background/80 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${isSavedFeedPost(savedPostIds, post.id) ? "fill-current" : ""}`} />
              </button>
              <PostCard post={post} />
            </div>
          ))
        ) : (
          <div className="rounded-3xl border border-slate-200/60 dark:border-zinc-800/60 bg-white/50 dark:bg-zinc-900/40 p-10 backdrop-blur-3xl shadow-xl text-center flex flex-col items-center justify-center min-h-[240px] transition-all">
            <div className="h-16 w-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-4 text-blue-500">
              <Sparkles className="h-8 w-8" />
            </div>
            <p className="text-lg font-black text-slate-900 dark:text-white mb-1 font-display tracking-tight">No posts match your filters</p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mb-5 max-w-xs font-semibold leading-relaxed">
              Try clearing your search or switching filter categories to see more network updates.
            </p>
            <Button
              onClick={() => {
                setQuery("");
                setActiveFilter("all");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 text-xs shadow-md transition-all hover:scale-105 active:scale-95"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
