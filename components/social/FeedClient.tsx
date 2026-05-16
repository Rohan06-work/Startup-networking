"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Activity, Briefcase, PlusCircle, Radio, Rocket, Search, SlidersHorizontal, Sparkles, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CreatePost } from "./CreatePost";
import { PostCard } from "./PostCard";
import { useRealtimeFeed } from "@/hooks/useRealtimeFeed";
import type { PostWithAuthor } from "@/src/domain/entities/Post";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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

  const onPostInsert = useCallback((post: PostWithAuthor) => {
    if (post.author_id === currentUser.id) {
      setIsPosting(false);
    }
    setPosts((prev) => {
      const existing = prev.find((p) => p.id === post.id);
      if (existing) {
        return prev.map((p) => (p.id === post.id ? { ...p, ...post } : p));
      }
      return [post, ...prev];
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
    if (!q) {
      return posts.filter((post) => {
        if (activeFilter === "hiring") return post.type === "hiring";
        if (activeFilter === "updates") return post.type === "update";
        if (activeFilter === "launches") return post.type === "launch";
        if (activeFilter === "ai_builds") return post.type === "ai_build";
        return true;
      });
    }

    return posts.filter((post) => {
      if (activeFilter === "hiring" && post.type !== "hiring") return false;
      if (activeFilter === "updates" && post.type !== "update") return false;
      if (activeFilter === "launches" && post.type !== "launch") return false;
      if (activeFilter === "ai_builds" && post.type !== "ai_build") return false;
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
  }, [posts, query, activeFilter]);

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
          <Link href="/dashboard/feed" className="shrink-0 rounded-xl border border-border bg-muted/30 px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted/60">
            Feed
          </Link>
          <Link href="/dashboard/community" className="shrink-0 rounded-xl border border-border bg-muted/30 px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted/60 transition-colors">
            Network
          </Link>
          <Link href="/dashboard/startups" className="shrink-0 rounded-xl border border-border bg-muted/30 px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted/60 transition-colors">
            Startups
          </Link>
          <Link href="/dashboard/jobs" className="shrink-0 rounded-xl border border-border bg-muted/30 px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted/60 transition-colors">
            Jobs
          </Link>
          <Link href="/dashboard/ai-shipyard" className="shrink-0 rounded-xl border border-border bg-muted/30 px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted/60 transition-colors">
            AI Shipyard
          </Link>
        </div>
      </div>

      <div className="group relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search posts, builders, and startup mentions..."
          className="h-12 rounded-xl border-border/80 bg-card/70 pl-11 text-base shadow-[0_15px_35px_-28px_rgba(0,0,0,0.9)]"
        />
      </div>

      <div className="premium-card px-3 py-3">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <span>{filteredPosts.length} posts in view</span>
          <span className="inline-flex items-center gap-2 text-emerald-400">
            <Radio className="h-3.5 w-3.5" /> Live updates on
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filter
          </span>
          {[
            { key: "all", label: "All" },
            { key: "hiring", label: "Hiring" },
            { key: "updates", label: "Updates" },
            { key: "launches", label: "Launches" },
            { key: "ai_builds", label: "AI Builds" },
          ].map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => setActiveFilter(filter.key as typeof activeFilter)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors border ${
                activeFilter === filter.key
                  ? "border-brand-600 bg-brand-600 text-white shadow-[0_12px_20px_-14px_rgba(37,99,235,0.95)]"
                  : "border-border bg-transparent text-muted-foreground hover:border-brand-400/50 hover:text-foreground"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="premium-card p-3">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-brand-300" />
          Quick Create
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/startups/new" className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand-400/50 hover:text-brand-400">
            <PlusCircle className="h-3.5 w-3.5" /> Startup
          </Link>
          <Link href="/dashboard/jobs/new" className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:border-brand-400/50 hover:text-brand-400 transition-colors">
            <PlusCircle className="h-3.5 w-3.5" /> Job
          </Link>
          <Link href="/dashboard/launches" className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:border-brand-400/50 hover:text-brand-400 transition-colors">
            <PlusCircle className="h-3.5 w-3.5" /> Launch
          </Link>
          <Link href="/dashboard/repos" className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:border-brand-400/50 hover:text-brand-400 transition-colors">
            <PlusCircle className="h-3.5 w-3.5" /> Repo
          </Link>
        </div>
      </div>

      <CreatePost user={currentUser} isPosting={isPosting} onPostSubmitted={() => setIsPosting(true)} />

      <div className="space-y-3">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => <PostCard key={post.id} post={post} />)
        ) : (
          <div className="premium-card rounded-2xl p-8 text-center">
            <p className="text-sm font-semibold text-foreground">No posts match this filter yet</p>
            <p className="mt-1 text-xs text-muted-foreground">Try switching filter or post an update to start momentum.</p>
          </div>
        )}
      </div>
    </div>
  );
}
