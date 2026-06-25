"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Activity, BarChart3, Briefcase, Clock3, LayoutGrid, PlusCircle, Radio, Rocket, Search, SlidersHorizontal, Sparkles, TrendingUp, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CreatePost } from "./CreatePost";
import { PostCard } from "./PostCard";
import { useRealtimeFeed } from "@/hooks/useRealtimeFeed";
import type { PostWithAuthor } from "@/src/domain/entities/Post";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { summarizeFeedOperations } from "@/lib/feed/operations";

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

  const visibleSummary = useMemo(
    () =>
      summarizeFeedOperations(filteredPosts, {
        openJobs: 0,
        trendingTags: 0,
        suggestedProfiles: 0,
      }),
    [filteredPosts],
  );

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

      <section className="rounded-lg border border-border/80 bg-card/90 p-4 text-left shadow-sm">
        <div className="flex flex-col gap-4 border-b border-border/60 pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary">
                <LayoutGrid className="h-4 w-4" />
                Feed Operations
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Filter the live stream, scan active builders, and publish the next high-signal update.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Live
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "In view", value: visibleSummary.totalPosts, icon: BarChart3 },
              { label: "Builders", value: visibleSummary.activeBuilders, icon: Users },
              { label: "Signals", value: visibleSummary.engagementSignals, icon: TrendingUp },
            ].map((metric) => (
              <div key={metric.label} className="rounded-lg border border-border/70 bg-background/45 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{metric.label}</span>
                  <metric.icon className="h-4 w-4 text-primary" />
                </div>
                <p className="mt-2 text-2xl font-black text-foreground">{metric.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-4">
          <div className="group relative">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search posts, builders, and startup mentions..."
              className="h-12 rounded-lg border-border/80 bg-background pl-11 text-sm shadow-none focus:border-primary/50"
            />
          </div>

          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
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
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                    activeFilter === filter.key
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <filter.icon className="h-3.5 w-3.5" />
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-background p-1">
              <Clock3 className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
              {sortOptions.map((sortOption) => (
                <button
                  key={sortOption.key}
                  type="button"
                  onClick={() => setSortBy(sortOption.key as typeof sortBy)}
                  aria-pressed={sortBy === sortOption.key}
                  className={`rounded-md px-3 py-1.5 text-[10px] font-black uppercase tracking-wider transition-colors ${
                    sortBy === sortOption.key
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {sortOption.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 border-t border-border/60 pt-4 md:grid-cols-[1fr_auto] md:items-center">
            <div className="hide-scrollbar flex gap-3 overflow-x-auto">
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
                  className="flex min-w-[145px] items-center gap-3 rounded-lg border border-border/70 bg-background/45 p-2.5 transition-colors hover:border-primary/35 hover:bg-muted/40"
                >
                  <Avatar className="h-9 w-9 border border-border">
                    <AvatarImage src={founder.avatar_url || ""} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                      {founder.name[0]?.toUpperCase() || "B"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 text-left">
                    <span className="block truncate text-xs font-black text-foreground">
                      {founder.name}
                    </span>
                    <span className="block truncate text-[10px] font-bold text-muted-foreground">
                      {founder.focus} · {founder.postCount} posts
                    </span>
                  </span>
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 md:justify-end">
              <Link href="/dashboard/startups/new" className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-bold text-foreground hover:bg-muted">
                <PlusCircle className="h-3.5 w-3.5" /> Startup
              </Link>
              <Link href="/dashboard/jobs/new" className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-bold text-foreground hover:bg-muted">
                <PlusCircle className="h-3.5 w-3.5" /> Role
              </Link>
              <Link href="/dashboard/repos" className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-bold text-foreground hover:bg-muted">
                <PlusCircle className="h-3.5 w-3.5" /> Repo
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CreatePost
        user={currentUser}
        isPosting={isPosting}
        onPostSubmitted={() => setIsPosting(true)}
        contextLabel="Publish Signal"
        placeholder="Share what changed: shipped feature, hiring need, blocker, launch, metric, or repo."
      />

      <div className="space-y-3">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => <PostCard key={post.id} post={post} />)
        ) : (
          <div className="premium-card rounded-lg p-10 text-center flex flex-col items-center justify-center min-h-[250px]">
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
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-[0_8px_16px_-6px_rgba(37,99,235,0.4)]"
            >
              Clear Filters & Post
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
