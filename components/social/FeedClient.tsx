"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Activity, Briefcase, PlusCircle, Radio, Rocket, Search, SlidersHorizontal, Sparkles, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CreatePost } from "./CreatePost";
import { PostCard } from "./PostCard";
import { useRealtimeFeed } from "@/hooks/useRealtimeFeed";
import type { PostWithAuthor } from "@/src/domain/entities/Post";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const feedFilters = [
  { key: "all", label: "All", icon: Radio },
  { key: "hiring", label: "Hiring", icon: Briefcase },
  { key: "updates", label: "Updates", icon: Activity },
  { key: "launches", label: "Launches", icon: Rocket },
  { key: "ai_builds", label: "AI Builds", icon: Sparkles },
] as const;

const sortOptions = [
  { key: "fit", label: "Fit" },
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

    // Sort logic
    return [...filtered].sort((a: any, b: any) => {
      if (sortBy === "latest") {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }

      if (sortBy === "trending") {
        const scoreA = (a.likes_count || 0) + (a.comments_count || 0) * 2 + (a.reposts_count || 0) * 3;
        const scoreB = (b.likes_count || 0) + (b.comments_count || 0) * 2 + (b.reposts_count || 0) * 3;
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
  }, [posts, query, activeFilter, sortBy]);

  const liveBuilders = useMemo(() => {
    const builders = new Map<
      string,
      {
        id: string;
        username: string;
        name: string;
        avatar_url: string | null;
        postCount: number;
        lastPostAt: string;
        focus: string;
      }
    >();

    posts.forEach((post) => {
      const existing = builders.get(post.author.id);
      const current = {
        id: post.author.id,
        username: post.author.username,
        name: post.author.full_name || post.author.username,
        avatar_url: post.author.avatar_url ?? null,
        postCount: (existing?.postCount ?? 0) + 1,
        lastPostAt:
          !existing || new Date(post.created_at) > new Date(existing.lastPostAt)
            ? post.created_at
            : existing.lastPostAt,
        focus:
          post.type === "ai_build"
            ? "AI build"
            : post.type === "hiring"
            ? "Hiring"
            : post.type === "launch"
            ? "Launch"
            : "Update",
      };
      builders.set(post.author.id, current);
    });

    return Array.from(builders.values())
      .sort((a, b) => {
        if (b.postCount !== a.postCount) return b.postCount - a.postCount;
        return new Date(b.lastPostAt).getTime() - new Date(a.lastPostAt).getTime();
      })
      .slice(0, 8);
  }, [posts]);

  return (
    <div className="space-y-4">
      {/* Mobile profile strip (sidebars are hidden on small screens) */}
      <div className="premium-card lg:hidden p-4">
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

      <div className="group relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-blue-500 transition-all duration-200" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search posts, builders, and startup mentions..."
          className="h-12 rounded-xl border-border/80 bg-white/70 dark:bg-zinc-900/60 pl-11 text-base shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_15px_35px_-28px_rgba(0,0,0,0.8)] backdrop-blur-xl focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-muted-foreground/60"
        />
      </div>

      {/* Momentum Radar */}
      <div className="premium-glass-card rounded-2xl p-4 overflow-hidden relative text-left">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-momentum-pulse shrink-0" />
            Momentum Radar
          </span>
          <span className="text-[10px] font-bold text-muted-foreground uppercase">
            Active builders
          </span>
        </div>
        <div className="hide-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 py-1">
          {(liveBuilders.length > 0 ? liveBuilders : [{
            id: currentUser.id,
            username: currentUser.username,
            name: currentUser.full_name || currentUser.username,
            avatar_url: currentUser.avatar_url,
            postCount: 0,
            lastPostAt: new Date().toISOString(),
            focus: "Ready",
          }]).map((founder) => (
            <Link
              key={founder.id}
              href={`/dashboard/founders/${founder.username}`}
              className="flex flex-col items-center shrink-0 group text-center"
            >
              <div className="relative">
                <span className="absolute -inset-0.5 rounded-full bg-emerald-500/20 opacity-75 group-hover:opacity-100 group-hover:scale-105 animate-momentum-pulse transition-all duration-300 pointer-events-none" />
                <Avatar className="relative h-12 w-12 border-2 border-emerald-500 bg-background shadow-md">
                  <AvatarImage src={founder.avatar_url || ""} />
                  <AvatarFallback className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold">
                    {founder.name[0]?.toUpperCase() || "B"}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-600 border border-background px-1 text-[8.5px] font-black text-white shadow-xs">
                  {founder.postCount}
                </div>
              </div>
              <span className="mt-2 text-[10.5px] font-extrabold text-foreground group-hover:text-blue-400 transition-colors max-w-[76px] truncate">
                {founder.name.split(" ")[0]}
              </span>
              <span className="text-[8px] font-bold text-muted-foreground/80 max-w-[76px] truncate">
                {founder.focus}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="premium-card px-5 py-4 text-left">
        <div className="flex flex-col gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>{filteredPosts.length} posts in view</span>
          <span className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Live connection established
          </span>
        </div>
        <div className="mt-4 flex flex-col gap-3 border-t border-border/60 pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filter
          </span>
          {feedFilters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => setActiveFilter(filter.key as typeof activeFilter)}
              aria-pressed={activeFilter === filter.key}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-all duration-200 active:scale-95 border ${
                activeFilter === filter.key
                  ? "border-blue-600/20 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_6px_16px_rgba(37,99,235,0.25)]"
                  : "border-zinc-200 dark:border-zinc-800/80 bg-white/50 dark:bg-zinc-900/50 text-muted-foreground hover:text-foreground hover:bg-white dark:hover:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700"
              }`}
            >
              <filter.icon className="h-3.5 w-3.5" />
              {filter.label}
            </button>
          ))}
          </div>

          <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border/60 bg-white/40 p-1.5 dark:bg-zinc-900/40 sm:ml-auto sm:w-auto sm:justify-start sm:rounded-full">
            <span className="pl-2 text-[10px] font-black uppercase tracking-wider text-muted-foreground sm:hidden">Sort</span>
            <div className="flex items-center gap-1">
            {sortOptions.map((sortOption) => (
              <button
                key={sortOption.key}
                type="button"
                onClick={() => setSortBy(sortOption.key as typeof sortBy)}
                aria-pressed={sortBy === sortOption.key}
                className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-all duration-200 ${
                  sortBy === sortOption.key
                    ? "bg-white dark:bg-zinc-800 text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/50 dark:hover:bg-zinc-800/50"
                }`}
              >
                {sortOption.label}
              </button>
            ))}
            </div>
          </div>
        </div>
      </div>

      <div className="premium-card p-5">
        <div className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <Sparkles className="h-4 w-4 text-blue-500 animate-pulse" />
          Ecosystem Hub
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/dashboard/startups/new" className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 px-3.5 py-2.5 text-xs font-bold text-foreground hover:border-blue-500/30 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-zinc-900 hover:scale-[1.02] active:scale-[0.98] transition-all">
            <PlusCircle className="h-3.5 w-3.5" /> New Startup
          </Link>
          <Link href="/dashboard/jobs/new" className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 px-3.5 py-2.5 text-xs font-bold text-foreground hover:border-blue-500/30 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-zinc-900 hover:scale-[1.02] active:scale-[0.98] transition-all">
            <PlusCircle className="h-3.5 w-3.5" /> Post Job
          </Link>
          <Link href="/dashboard/launches" className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 px-3.5 py-2.5 text-xs font-bold text-foreground hover:border-blue-500/30 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-zinc-900 hover:scale-[1.02] active:scale-[0.98] transition-all">
            <PlusCircle className="h-3.5 w-3.5" /> Submit Launch
          </Link>
          <Link href="/dashboard/repos" className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 px-3.5 py-2.5 text-xs font-bold text-foreground hover:border-blue-500/30 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-zinc-900 hover:scale-[1.02] active:scale-[0.98] transition-all">
            <PlusCircle className="h-3.5 w-3.5" /> Add Repo
          </Link>
        </div>
      </div>

      <CreatePost user={currentUser} isPosting={isPosting} onPostSubmitted={() => setIsPosting(true)} />

      <div className="space-y-3">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => <PostCard key={post.id} post={post} />)
        ) : (
          <div className="premium-card rounded-2xl p-10 text-center flex flex-col items-center justify-center min-h-[250px]">
            <div className="h-16 w-16 bg-blue-500/10 rounded-full flex items-center justify-center mb-4">
              <Sparkles className="h-8 w-8 text-blue-500" />
            </div>
            <p className="text-lg font-bold text-foreground mb-1">No posts match your filters</p>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
              Try adjusting your search or filters, or be the first to start the momentum.
            </p>
            <Button
              onClick={() => {
                setQuery("");
                setActiveFilter("all");
                window.scrollTo({ top: 0, behavior: "smooth" });
                // Focus the create post textarea by finding it (hacky but works for UX)
                document.querySelector("textarea")?.focus();
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-[0_8px_16px_-6px_rgba(37,99,235,0.4)]"
            >
              Clear Filters & Post
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
