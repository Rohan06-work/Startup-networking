import { createClient } from "@/lib/supabase/server";
import { postRepository, profileRepository, jobRepository, platformIntelligenceService } from "@/src/config/dependencies";
import { TrendingUp, Users, Zap, Activity, BriefcaseBusiness, ChevronRight, Award } from "lucide-react";
import { LiveBuilders } from "@/components/social/LiveBuilders";
import Image from "next/image";
import Link from "next/link";
import { FeedClient } from "@/components/social/FeedClient";
import { UserSuggestionBar } from "@/components/social/UserSuggestionBar";
import { summarizeFeedOperations } from "@/lib/feed/operations";
import { rankFeedSuggestions } from "@/lib/feed/suggestions";
import { buildExecutionArenaItems, rankTrendingTopics } from "@/lib/feed/personalization";

interface FeedPageProps {
  searchParams?: Promise<{ tag?: string; q?: string; filter?: string }>;
}

export default async function FeedPage({ searchParams }: FeedPageProps) {
  const params = searchParams ? await searchParams : undefined;
  const query = params?.q || (params?.tag ? `#${params.tag}` : "");
  const allowedFilters = new Set(["all", "hiring", "updates", "launches", "ai_builds"]);
  const initialFilter = allowedFilters.has(params?.filter || "")
    ? (params?.filter as "all" | "hiring" | "updates" | "launches" | "ai_builds")
    : "all";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const profile = await profileRepository.getFounderDetails(user.id);
  const { data: posts } = await postRepository.getPosts({ limit: 50 }, user.id);

  const db = supabase as any;
  const [
    stats,
    suggestions,
    openJobsCount,
    { data: userPrefs },
    { data: likedPostsRows },
    { data: openBounties },
    { data: openJobs },
  ] = await Promise.all([
    profileRepository.getFounderStats(user.id),
    profileRepository.getSuggestedProfiles(user.id, 6),
    jobRepository.getOpenJobsCount(),
    db
      .from("user_preferences")
      .select("preferred_topics, preferred_post_types")
      .eq("profile_id", user.id)
      .maybeSingle(),
    db
      .from("post_likes")
      .select("posts(content, ai_stack_tags)")
      .eq("profile_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    db
      .from("bounties")
      .select("id, title, reward_amount, reward_currency, skills, status, created_at")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(12),
    db
      .from("jobs")
      .select("id, title, type, is_remote, salary_min, salary_max, description, created_at")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  const preferredTopics: string[] = Array.isArray(userPrefs?.preferred_topics)
    ? userPrefs.preferred_topics
    : [];
  const preferredPostTypes: string[] = Array.isArray(userPrefs?.preferred_post_types)
    ? userPrefs.preferred_post_types
    : [];

  const likedTokens: string[] = [];
  for (const row of likedPostsRows || []) {
    const likedPost = Array.isArray(row?.posts) ? row.posts[0] : row?.posts;
    if (!likedPost) continue;
    const hashMatches = (likedPost.content || "").match(/#([a-zA-Z0-9_-]{2,32})/g) || [];
    for (const tag of hashMatches) {
      likedTokens.push(tag.replace(/^#+/, "").toLowerCase());
    }
    for (const stackTag of likedPost.ai_stack_tags || []) {
      likedTokens.push(String(stackTag).toLowerCase());
    }
  }

  const profileTags = profile?.tags?.map((t: any) => t.name) || [];
  const profileSkills = Array.isArray(profile?.skills) ? profile.skills : [];
  const profileLookingFor = Array.isArray(profile?.looking_for) ? profile.looking_for : [];
  const inferredInterests = Array.from(
    new Set([
      ...profileTags,
      ...profileSkills,
      ...profileLookingFor,
      ...(profile?.industry ? [profile.industry] : []),
      ...likedTokens,
    ].map((item) => String(item).toLowerCase())),
  );

  const followersCount = stats.followers;
  const connectionsCount = stats.connections;
  const ownPostsCount = stats.posts;
  const momentumScore = Math.min(100, followersCount * 2 + connectionsCount * 3 + ownPostsCount * 2);

  const userSignal = profile
    ? {
        id: profile.id,
        role: profile.role as any,
        bio: profile.bio,
        location: profile.location,
        open_to_connect: profile.open_to_connect,
        tags: profileTags,
        skills: profileSkills,
        lookingFor: profileLookingFor,
        industry: profile.industry || null,
        preferredTopics,
        preferredPostTypes,
        likedTokens,
      }
    : null;

  let rankedPosts = posts || [];
  if (userSignal && posts && posts.length > 0) {
    const feedPostInputs = posts.map((post: any) => ({
      id: post.id,
      content: post.content || "",
      type: (post.type as any) || "text",
      likes_count: post.likes_count ?? 0,
      comments_count: post.comments_count ?? 0,
      reposts_count: post.reposts_count ?? 0,
      views_count: post.views_count ?? 0,
      created_at: post.created_at,
      tags: post.tags?.map((t: any) => (typeof t === "string" ? t : t.name)) || [],
      ai_stack_tags: post.ai_stack_tags || [],
      author_id: post.author_id,
    }));

    const intelligenceRankings = platformIntelligenceService.rankFeed(userSignal, feedPostInputs);
    const rankedMap = new Map(intelligenceRankings.map((item) => [item.id, item]));

    rankedPosts = posts
      .map((post: any) => {
        const matchDetails = rankedMap.get(post.id);
        return {
          ...post,
          matchScore: matchDetails?.score ?? 0.5,
          matchReasons: matchDetails?.reasons ?? ["Community signal"],
        };
      })
      .sort((a: any, b: any) => (b.matchScore || 0) - (a.matchScore || 0));
  }

  const trendingTopics = rankTrendingTopics(rankedPosts, {
    preferredTopics,
    inferredInterests,
    limit: 6,
  });

  const feedSummary = summarizeFeedOperations(rankedPosts, {
    openJobs: openJobsCount,
    trendingTags: trendingTopics.length,
    suggestedProfiles: suggestions.length,
  });

  const rankedSuggestions = userSignal
    ? rankFeedSuggestions(
        {
          ...userSignal,
          tags: [...profileTags, ...profileSkills, ...preferredTopics],
        },
        suggestions,
      )
    : suggestions.map((suggestion) => ({
        ...suggestion,
        matchScore: 0,
        matchReason: "Active member of the network",
      }));

  const arenaItems = buildExecutionArenaItems({
    viewerRole: profile?.role,
    viewerSkills: [...profileTags, ...profileSkills],
    viewerTopics: [...preferredTopics, ...likedTokens],
    bounties: openBounties || [],
    jobs: openJobs || [],
    activeBuildersCount: feedSummary.activeBuilders,
    openJobsCount,
  });

  const viewerInterests = Array.from(new Set([...preferredTopics, ...inferredInterests]));

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in relative">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Sidebar - Profile & Nav */}
        <div className="sticky top-24 hidden space-y-5 lg:col-span-3 lg:block">
          <div className="rounded-2xl p-5 text-left border border-border bg-card relative overflow-hidden">
            <div className="mb-4 text-center">
              <Link
                href={profile?.username ? `/dashboard/founders/${profile.username}` : `/founders/${profile?.id}`}
                className="relative block h-16 w-16 rounded-2xl mx-auto mb-3 cursor-pointer overflow-hidden border border-border bg-muted transition-transform duration-150 hover:scale-105"
              >
                {profile?.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized={isSvgImage(profile.avatar_url) || profile.avatar_url.startsWith("data:")}
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-foreground font-black text-xl font-display">
                    {profile?.username?.charAt(0).toUpperCase() || "B"}
                  </div>
                )}
              </Link>
              <h3 className="font-display font-bold text-foreground text-base tracking-tight leading-tight truncate">
                {profile?.full_name || profile?.username}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 font-medium">@{profile?.username}</p>

              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {profile?.role ? `${profile.role} · ` : ""}Active
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-3.5 min-w-0">
              <div className="flex justify-between items-center gap-2 text-xs font-semibold py-1 px-1.5 rounded-lg min-w-0">
                <span className="text-muted-foreground flex items-center gap-2 min-w-0 truncate">
                  <Users className="h-3.5 w-3.5 text-muted-foreground shrink-0" /> Followers
                </span>
                <span className="text-foreground font-bold font-display text-sm shrink-0 tabular-nums">{followersCount || 0}</span>
              </div>
              <div className="flex justify-between items-center gap-2 text-xs font-semibold py-1 px-1.5 rounded-lg min-w-0">
                <span className="text-muted-foreground flex items-center gap-2 min-w-0 truncate">
                  <Activity className="h-3.5 w-3.5 text-muted-foreground shrink-0" /> Momentum
                </span>
                <span className="text-foreground font-bold font-display text-sm shrink-0 tabular-nums">{momentumScore}/100</span>
              </div>
              <div className="flex justify-between items-center gap-2 text-xs font-semibold py-1 px-1.5 rounded-lg min-w-0">
                <span className="text-muted-foreground flex items-center gap-2 min-w-0 truncate">
                  <BriefcaseBusiness className="h-3.5 w-3.5 text-muted-foreground shrink-0" /> Open Roles
                </span>
                <span className="text-foreground font-bold font-display text-sm shrink-0 tabular-nums">{openJobsCount || 0}</span>
              </div>
            </div>

            <div className="mt-3.5 border-t border-border pt-3 flex flex-col gap-0.5 text-xs font-medium text-muted-foreground">
              <Link
                href={profile?.username ? `/dashboard/founders/${profile.username}` : `/founders/${profile?.id}`}
                className="flex items-center justify-between p-2 rounded-lg hover:text-foreground hover:bg-muted/50 transition-colors"
              >
                <span>View Full Profile</span>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              </Link>
              <Link
                href="/dashboard/founder-score"
                className="flex items-center justify-between p-2 rounded-lg hover:text-foreground hover:bg-muted/50 transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-muted-foreground" />
                  Founder Score
                </span>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              </Link>
              <Link
                href="/dashboard/startups"
                className="flex items-center justify-between p-2 rounded-lg hover:text-foreground hover:bg-muted/50 transition-colors"
              >
                <span>Explore Startups</span>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              </Link>
              <Link
                href="/dashboard/bounties"
                className="flex items-center justify-between p-2 rounded-lg hover:text-foreground hover:bg-muted/50 transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-muted-foreground" />
                  Bounty Arena
                </span>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              </Link>
            </div>
          </div>
        </div>

        {/* Main Feed */}
        <div className="lg:col-span-6 min-w-0">
          <header className="mb-5 rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Algorithmic Feed
                </p>
                <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                  Network Feed
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Ranked by topic preferences, live momentum, and verified builder engagement.
                </p>
              </div>
              <div className="flex items-center gap-2.5 border-t border-border pt-3 sm:border-t-0 sm:border-l sm:pl-4 sm:pt-0">
                <div className="rounded-xl border border-border bg-background px-3 py-2 text-center min-w-[72px]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Builders</p>
                  <p className="mt-0.5 text-base font-bold tabular-nums text-foreground">{feedSummary.activeBuilders}</p>
                </div>
                <div className="rounded-xl border border-border bg-background px-3 py-2 text-center min-w-[72px]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Hiring</p>
                  <p className="mt-0.5 text-base font-bold tabular-nums text-foreground">{feedSummary.hiringPosts}</p>
                </div>
              </div>
            </div>
          </header>

          <FeedClient
            initialPosts={rankedPosts}
            currentUser={{
              id: user.id,
              username: profile?.username ?? user.email?.split("@")[0] ?? "builder",
              full_name: profile?.full_name ?? null,
              avatar_url: profile?.avatar_url ?? null,
            }}
            initialQuery={query}
            initialFilter={initialFilter}
            profileHref={profile?.username ? `/dashboard/founders/${profile.username}` : `/founders/${profile?.id}`}
            followerCount={followersCount || 0}
            momentumScore={momentumScore}
            trendingTopics={trendingTopics}
            initialPreferredTopics={preferredTopics}
          />

          <UserSuggestionBar initialSuggestions={rankedSuggestions} />
        </div>

        {/* Right Sidebar - Live Momentum, Trending Topics & Execution Arena */}
        <div className="sticky top-24 hidden space-y-5 lg:col-span-3 lg:block">
          <LiveBuilders viewerInterests={viewerInterests} viewerId={user.id} />

          {/* Algorithmic Trending Topics */}
          <div className="rounded-2xl border border-border bg-card p-5 text-left">
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-foreground flex items-center gap-2 text-sm tracking-tight">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                Trending Topics
              </h3>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Ranked
              </span>
            </div>
            <div className="space-y-1.5">
              {trendingTopics.length > 0 ? (
                trendingTopics.map((item, idx) => (
                  <Link
                    key={item.tag}
                    href={`/dashboard/feed?tag=${encodeURIComponent(item.slug)}`}
                    className="group flex items-center justify-between rounded-xl border border-transparent p-2.5 transition-colors hover:border-border hover:bg-muted/40"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] font-bold text-muted-foreground">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                            {item.tag}
                          </p>
                          {item.matchesPreference && (
                            <span className="rounded-full bg-blue-500/10 px-1.5 py-0.5 text-[9px] font-bold text-blue-600 dark:text-blue-400">
                              For you
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground font-medium">
                          {item.postCount} post{item.postCount === 1 ? "" : "s"}
                          {item.totalViews > 0 ? ` · ${item.totalViews} views` : ""}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Link>
                ))
              ) : (
                <p className="text-xs text-muted-foreground font-medium py-3 text-center rounded-xl border border-dashed border-border">
                  Tag posts with #topics to seed trending velocity.
                </p>
              )}
            </div>
          </div>

          {/* Personalized Execution Arena */}
          <div className="rounded-2xl border border-border bg-card p-5 text-left">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-foreground flex items-center gap-2 text-sm tracking-tight">
                <Zap className="h-4 w-4 text-muted-foreground" />
                Execution Arena
              </h3>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Matched
              </span>
            </div>
            <div className="space-y-2 text-xs">
              {arenaItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="group flex items-center justify-between p-2.5 rounded-xl border border-border bg-background/60 hover:bg-muted/40 transition-colors"
                >
                  <div className="min-w-0 pr-2">
                    <span className="font-semibold text-foreground block truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {item.title}
                    </span>
                    <span className="text-[10px] text-muted-foreground block truncate">
                      {item.subtitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-semibold text-muted-foreground">{item.meta}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function isSvgImage(src?: string | null) {
  return !!src && (src.includes(".svg") || src.includes("/svg?"));
}
