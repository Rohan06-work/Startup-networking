"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Activity, Bookmark, Briefcase, Flame, Hash, PencilLine, Plus, Radio, RefreshCw, Rocket, Search, SlidersHorizontal, Sparkles, Users, X } from "lucide-react";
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
import { postMatchesTopic, type TopicTrendItem } from "@/lib/feed/personalization";
import { updateFeedPreferencesAction } from "@/lib/actions/feed-preferences.actions";
import { deletePost } from "@/lib/actions/social.actions";
import { toast } from "@/components/ui/use-toast";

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
  { href: "/dashboard/bounties", label: "Bounties" },
  { href: "/dashboard/pitch-validator", label: "Pitch Lab" },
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
  trendingTopics?: TopicTrendItem[];
  initialPreferredTopics?: string[];
}

export function FeedClient({
  initialPosts,
  currentUser,
  initialQuery = "",
  initialFilter = "all",
  profileHref = `/dashboard/founders/${currentUser.username}`,
  followerCount = 0,
  momentumScore = 0,
  trendingTopics = [],
  initialPreferredTopics = [],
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
  const [hiddenPostIds, setHiddenPostIds] = useState<Set<string>>(() => new Set());
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(null);
  const [composerPostType, setComposerPostType] = useState<"update" | "launch" | "hiring" | "ai_build">("update");
  const [isComposerOpen, setIsComposerOpen] = useState(() =>
    getInitialFeedComposerOpen(searchParams?.get("compose"))
  );
  const [preferredTopics, setPreferredTopics] = useState<string[]>(initialPreferredTopics);
  const [isTopicEditorOpen, setIsTopicEditorOpen] = useState(false);
  const [customTopicInput, setCustomTopicInput] = useState("");
  const [isSavingTopics, setIsSavingTopics] = useState(false);

  useEffect(() => {
    setPosts(initialPosts);
  }, [initialPosts]);

  useEffect(() => {
    setPreferredTopics(initialPreferredTopics);
  }, [initialPreferredTopics]);

  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem("startupsync:saved_posts");
      if (savedRaw) setSavedPostIds(new Set(JSON.parse(savedRaw)));
      const hiddenRaw = localStorage.getItem("startupsync:hidden_posts");
      if (hiddenRaw) setHiddenPostIds(new Set(JSON.parse(hiddenRaw)));
    } catch {}
  }, []);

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
      const topicSlug = q.startsWith("#") ? q.slice(1) : "";
      filtered = posts.filter((post) => {
        if (topicSlug && postMatchesTopic(post, topicSlug)) return true;
        const haystack = [
          post.content,
          post.author.full_name ?? "",
          post.author.username,
          post.startup?.name ?? "",
          ...(post.ai_stack_tags || []),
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

    filtered = filtered.filter((post) => !hiddenPostIds.has(post.id));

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
  }, [posts, query, activeFilter, savedPostIds, hiddenPostIds, showSavedOnly, sortBy]);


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
      try {
        localStorage.setItem("startupsync:saved_posts", JSON.stringify([...next]));
      } catch {}
      return next;
    });
  };

  const hidePost = (postId: string) => {
    setHiddenPostIds((current) => {
      const next = new Set(current);
      next.add(postId);
      try {
        localStorage.setItem("startupsync:hidden_posts", JSON.stringify([...next]));
      } catch {}
      return next;
    });
  };

  const restoreHiddenPosts = () => {
    setHiddenPostIds(new Set());
    try {
      localStorage.removeItem("startupsync:hidden_posts");
    } catch {}
  };

  const handleDeletePost = async (postId: string) => {
    const previousPosts = posts;
    setPosts((current) => current.filter((p) => p.id !== postId));
    const res = await deletePost(postId);
    if ("error" in res && res.error) {
      setPosts(previousPosts);
      toast({ title: "Could not delete post", description: res.error, variant: "destructive" });
    } else {
      toast({ title: "Post deleted" });
    }
  };

  const refreshFeed = () => {
    setLastRefreshedAt(new Date());
    router.refresh();
  };

  const quickTopicSlugs = useMemo(() => {
    const merged = new Set<string>();
    for (const item of trendingTopics) merged.add(item.slug);
    for (const topic of preferredTopics) merged.add(topic.replace(/^#+/, "").toLowerCase());
    return [...merged].slice(0, 8);
  }, [trendingTopics, preferredTopics]);

  const handleSaveTopics = async (nextTopics: string[]) => {
    setIsSavingTopics(true);
    setPreferredTopics(nextTopics);
    const res = await updateFeedPreferencesAction({ preferredTopics: nextTopics });
    setIsSavingTopics(false);
    if ("error" in res && res.error) {
      toast({ title: "Could not save topic preferences", description: res.error, variant: "destructive" });
      return;
    }
    toast({ title: "Feed preferences updated", description: "Ranking and trending topics tuned to your interests." });
    router.refresh();
  };

  const togglePreferredTopic = (slug: string) => {
    const normalized = slug.trim().replace(/^#+/, "").toLowerCase();
    if (!normalized) return;
    const exists = preferredTopics.includes(normalized);
    const nextTopics = exists
      ? preferredTopics.filter((item) => item !== normalized)
      : [...preferredTopics, normalized];
    void handleSaveTopics(nextTopics);
  };

  const addCustomTopic = () => {
    const normalized = customTopicInput.trim().replace(/^#+/, "").toLowerCase();
    if (!normalized) return;
    if (!preferredTopics.includes(normalized)) {
      void handleSaveTopics([...preferredTopics, normalized]);
    }
    setCustomTopicInput("");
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
          defaultPostType={composerPostType}
          onDismiss={() => setIsComposerOpen(false)}
          onPostSubmitted={() => setIsPosting(true)}
          placeholder="Share what changed: shipped feature, hiring need, blocker, launch, metric, or repo..."
        />
      ) : (
        <div className="group mb-6 rounded-2xl border border-border/80 bg-card/85 backdrop-blur-xl p-4 shadow-soft transition-all duration-300 hover:border-blue-500/30">
          <div
            onClick={() => {
              setComposerPostType("update");
              setIsComposerOpen(true);
            }}
            className="flex w-full items-center gap-3.5 text-left cursor-pointer pb-3 border-b border-border/60"
          >
            <div className="relative">
              <Avatar className="h-10 w-10 shrink-0 border-2 border-border/80 shadow-xs transition-transform group-hover:scale-105">
                <AvatarImage src={currentUser.avatar_url || ""} />
                <AvatarFallback className="bg-primary/10 font-bold text-primary">
                  {(currentUser.full_name?.[0] || currentUser.username?.[0] || "B").toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-card" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                Share what you&apos;re building, hiring for, or launching...
              </span>
            </div>
            <span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-bold text-primary-foreground shadow-xs transition-all duration-200 group-hover:scale-102 group-hover:shadow-sm">
              <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
              New Post
            </span>
          </div>

          {/* Quick Category Launcher Chips */}
          <div className="flex items-center gap-2 pt-3 overflow-x-auto hide-scrollbar">
            <button
              type="button"
              onClick={() => {
                setComposerPostType("update");
                setIsComposerOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 transition-all active:scale-95"
            >
              <Activity className="h-3.5 w-3.5" />
              Update
            </button>
            <button
              type="button"
              onClick={() => {
                setComposerPostType("launch");
                setIsComposerOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition-all active:scale-95"
            >
              <Rocket className="h-3.5 w-3.5" />
              Launch
            </button>
            <button
              type="button"
              onClick={() => {
                setComposerPostType("hiring");
                setIsComposerOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all active:scale-95"
            >
              <Briefcase className="h-3.5 w-3.5" />
              Hiring
            </button>
            <button
              type="button"
              onClick={() => {
                setComposerPostType("ai_build");
                setIsComposerOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-violet-600 dark:text-violet-400 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 transition-all active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI App
            </button>
          </div>
        </div>
      )}

      {/* Search, Topics & Filter Tabs */}
      <div className="bg-card py-3 border border-border my-4 px-4 transition-colors flex flex-col gap-3 rounded-2xl min-w-0">
        <div className="group relative w-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground group-focus-within:text-foreground transition-colors" />
          </div>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search feed, founders, #topics..."
            className="h-10 w-full rounded-xl border border-border bg-background pl-9 pr-8 text-xs font-medium outline-none focus:border-foreground/30 transition-all placeholder:text-muted-foreground"
          />
          {query.trim().length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-muted-foreground hover:text-foreground"
              title="Clear search"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Clear search</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex flex-wrap bg-muted/60 p-1 rounded-xl border border-border gap-0.5">
            {feedFilters.map((filter) => {
              const count = filterCounts[filter.key as keyof typeof filterCounts] || 0;
              return (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setActiveFilter(filter.key as typeof activeFilter)}
                  aria-pressed={activeFilter === filter.key}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeFilter === filter.key
                      ? "bg-card text-foreground border border-border shadow-2xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                  }`}
                >
                  <filter.icon className="h-3.5 w-3.5" />
                  {filter.label}
                  {count > 0 && (
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono ${
                      activeFilter === filter.key
                        ? "bg-muted text-foreground"
                        : "bg-background/80 text-muted-foreground"
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="h-5 w-px bg-border mx-1 shrink-0 hidden sm:block" />

          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border">
            {sortOptions.map((sortOption) => (
              <button
                key={sortOption.key}
                type="button"
                onClick={() => setSortBy(sortOption.key as typeof sortBy)}
                aria-pressed={sortBy === sortOption.key}
                className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${
                  sortBy === sortOption.key
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {sortOption.label}
              </button>
            ))}
          </div>
        </div>

        {/* Personalized Topic Rail (always accessible for topic tuning) */}
        <div className="flex flex-col gap-2 border-t border-border/70 pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
              {quickTopicSlugs.length > 0 ? (
                quickTopicSlugs.map((slug) => {
                  const tagText = `#${slug}`;
                  const isActiveQuery = query.trim().toLowerCase() === tagText;
                  const isPreferred = preferredTopics.includes(slug);
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => setQuery(isActiveQuery ? "" : tagText)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        isActiveQuery
                          ? "border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                          : isPreferred
                          ? "border-foreground/25 bg-muted text-foreground hover:bg-muted/80"
                          : "border-border bg-background text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Hash className="h-3 w-3 opacity-70" />
                      {slug}
                    </button>
                  );
                })
              ) : (
                <span className="text-[11px] font-medium text-muted-foreground">
                  Personalize your feed topics to prioritize matching builds and roles
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsTopicEditorOpen((prev) => !prev)}
              aria-expanded={isTopicEditorOpen}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-muted transition-colors"
            >
              <SlidersHorizontal className="h-3 w-3" />
              Tune Topics
            </button>
          </div>

          {isTopicEditorOpen && (
            <div className="rounded-xl border border-border bg-background p-3 space-y-2.5 text-left">
              <p className="text-[11px] font-medium text-muted-foreground">
                Pin topics you care about to boost matching posts, trending momentum, and Execution Arena items.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(new Set([...quickTopicSlugs, "ai", "devtools", "saas", "hiring", "fintech", "design"])).map((slug) => {
                  const selected = preferredTopics.includes(slug);
                  return (
                    <button
                      key={slug}
                      type="button"
                      disabled={isSavingTopics}
                      onClick={() => togglePreferredTopic(slug)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        selected
                          ? "border-blue-500/40 bg-blue-500/15 text-blue-600 dark:text-blue-400"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      #{slug} {selected ? "✓" : "+"}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2">
                <Input
                  value={customTopicInput}
                  onChange={(e) => setCustomTopicInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomTopic();
                    }
                  }}
                  placeholder="Add custom topic (e.g. robotics, b2b)"
                  className="h-8 text-xs rounded-lg bg-card border-border"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isSavingTopics || !customTopicInput.trim()}
                  onClick={addCustomTopic}
                  className="h-8 rounded-lg px-3 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-muted-foreground" aria-live="polite">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>
            {sortBy === "fit" && "Recommended from your topic preferences, momentum, and network signals."}
            {sortBy === "latest" && "Showing the newest activity first."}
            {sortBy === "trending" && "Trending weighs recent discussion, reposts, and view velocity."}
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

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
            <Flame className="h-4 w-4 text-blue-500" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Signal spotlight</p>
            <p className="truncate text-sm font-semibold text-foreground">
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Bookmark className={`h-3.5 w-3.5 ${isSavedFeedPost(savedPostIds, spotlightPost.id) ? "fill-current" : ""}`} />
              {isSavedFeedPost(savedPostIds, spotlightPost.id) ? "Saved" : "Save for later"}
            </button>
          )}
          <button type="button" onClick={refreshFeed} className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-xs font-semibold text-background transition-opacity hover:opacity-90">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>
      {lastRefreshedAt && <p className="-mt-1 text-right text-[10px] font-medium text-muted-foreground" aria-live="polite">Feed refreshed just now</p>}

      <FeedPulse summary={visibleSummary} />

      <div className="space-y-4">
        {hiddenPostIds.size > 0 && (
          <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/40 px-3.5 py-2 text-xs text-muted-foreground">
            <span>{hiddenPostIds.size} hidden {hiddenPostIds.size === 1 ? "post" : "posts"}</span>
            <button
              type="button"
              onClick={restoreHiddenPosts}
              className="font-bold text-primary hover:underline"
            >
              Restore all
            </button>
          </div>
        )}
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={currentUser.id}
              isSaved={isSavedFeedPost(savedPostIds, post.id)}
              onToggleSave={() => toggleSavedPost(post.id)}
              onHidePost={() => hidePost(post.id)}
              onDeletePost={handleDeletePost}
            />
          ))
        ) : (
          <div className="rounded-3xl border border-slate-200/60 dark:border-border/60 bg-card/90 p-10 shadow-xl text-center flex flex-col items-center justify-center min-h-[240px] transition-colors">
            <div className="h-16 w-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-4 text-blue-500">
              <Sparkles className="h-8 w-8" />
            </div>
            <p className="text-lg font-black text-slate-900 dark:text-white mb-1 font-display tracking-tight">No posts match your filters</p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mb-5 max-w-xs font-semibold leading-relaxed">
              Try clearing your search or switching filter categories to see more network updates.
            </p>
            <div className="flex items-center gap-2">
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
              <Button
                variant="outline"
                onClick={() => {
                  setIsComposerOpen(true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="rounded-xl font-bold px-4 py-2.5 text-xs transition-all"
              >
                Share First Post
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
