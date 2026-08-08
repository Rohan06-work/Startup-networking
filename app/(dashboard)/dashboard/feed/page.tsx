import { createClient } from "@/lib/supabase/server";
import { postRepository, profileRepository, jobRepository, platformIntelligenceService } from "@/src/config/dependencies";
import { TrendingUp, Users, Rocket, Zap, Activity, BriefcaseBusiness, Sparkles, Hash, ChevronRight } from "lucide-react";
import { LiveBuilders } from "@/components/social/LiveBuilders";
import Image from "next/image";
import Link from "next/link";
import { FeedClient } from "@/components/social/FeedClient";
import { UserSuggestionBar } from "@/components/social/UserSuggestionBar";
import { summarizeFeedOperations } from "@/lib/feed/operations";
import { rankFeedSuggestions } from "@/lib/feed/suggestions";

interface FeedPageProps {
  searchParams?: Promise<{ tag?: string; q?: string; filter?: string }>;
}

type SuggestedProfileRow = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
};

export default async function FeedPage({ searchParams }: FeedPageProps) {
  const params = searchParams ? await searchParams : undefined;
  const query = params?.q || (params?.tag ? `#${params.tag}` : "");
  const allowedFilters = new Set(["all", "hiring", "updates", "launches", "ai_builds"]);
  const initialFilter = allowedFilters.has(params?.filter || "") ? (params?.filter as "all" | "hiring" | "updates" | "launches" | "ai_builds") : "all";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Retrieve comprehensive profile details with tags
  const profile = await profileRepository.getFounderDetails(user.id);
  const { data: posts } = await postRepository.getPosts({ limit: 40 }, user.id);
  
  const [stats, trendingTags, suggestions, openJobsCount] = await Promise.all([
    profileRepository.getFounderStats(user.id),
    postRepository.getTrendingHashtags(5),
    profileRepository.getSuggestedProfiles(user.id, 6),
    jobRepository.getOpenJobsCount(),
  ]);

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
        tags: profile.tags?.map((t: any) => t.name) || [],
      }
    : null;

  // Dynamic Feed Ranking & Personalization using the PlatformIntelligenceService
  let rankedPosts = posts || [];
  if (userSignal && posts && posts.length > 0) {
    const feedPostInputs = posts.map((post: any) => ({
      id: post.id,
      content: post.content || "",
      type: post.type as any || "text",
      likes_count: post.likes_count ?? 0,
      comments_count: post.comments_count ?? 0,
      reposts_count: post.reposts_count ?? 0,
      created_at: post.created_at,
      tags: post.tags?.map((t: any) => typeof t === "string" ? t : t.name) || [],
      author_id: post.author_id,
    }));

    const intelligenceRankings = platformIntelligenceService.rankFeed(userSignal, feedPostInputs);
    const rankedMap = new Map(intelligenceRankings.map((item) => [item.id, item]));

    rankedPosts = posts.map((post: any) => {
      const matchDetails = rankedMap.get(post.id);
      return {
        ...post,
        matchScore: matchDetails?.score ?? 0.5,
        matchReasons: matchDetails?.reasons ?? ["Community signal"],
      };
    }).sort((a: any, b: any) => (b.matchScore || 0) - (a.matchScore || 0));
  }

  const feedSummary = summarizeFeedOperations(rankedPosts, {
    openJobs: openJobsCount,
    trendingTags: trendingTags.length,
    suggestedProfiles: suggestions.length,
  });
  const rankedSuggestions = userSignal
    ? rankFeedSuggestions(userSignal, suggestions)
    : suggestions.map((suggestion) => ({
        ...suggestion,
        matchScore: 0,
        matchReason: "Active member of the network",
      }));

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in relative">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Sidebar - Profile & Nav */}
        <div className="sticky top-24 hidden space-y-6 lg:col-span-3 lg:block">
          {/* Profile Card */}
          <div className="rounded-lg border border-border bg-card p-5 text-left shadow-sm">
            <div className="mb-5 text-center">
              <Link
                href={profile?.username ? `/dashboard/founders/${profile.username}` : `/founders/${profile?.id}`}
                className="relative block h-24 w-24 rounded-2xl mx-auto mb-4 cursor-pointer overflow-hidden p-[2px] bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-500 shadow-lg transition-transform duration-500 hover:scale-105 hover:rotate-3"
              >
                <div className="h-full w-full rounded-xl bg-white dark:bg-zinc-900 flex items-center justify-center overflow-hidden relative">
                  {profile?.avatar_url ? (
                    <Image
                      src={profile.avatar_url}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized={isSvgImage(profile.avatar_url)}
                    />
                  ) : (
                    <div className="h-full w-full bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-black text-3xl font-display">
                      {profile?.username?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </Link>
              <h3 className="font-display font-black text-slate-900 dark:text-white text-lg tracking-tight leading-tight">{profile?.full_name || profile?.username}</h3>
              <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1 font-semibold">@{profile?.username}</p>
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex justify-between items-center text-sm font-semibold">
                <span className="text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500"><Users className="h-4 w-4" /></div> Followers
                </span>
                <span className="text-slate-900 dark:text-white font-black font-display text-base">{followersCount || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-semibold">
                <span className="text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500"><Activity className="h-4 w-4" /></div> Momentum
                </span>
                <span className="text-indigo-600 dark:text-indigo-400 font-black font-display text-base">{momentumScore}/100</span>
              </div>
              <div className="flex justify-between items-center text-sm font-semibold">
                <span className="text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-violet-500/10 text-violet-500"><BriefcaseBusiness className="h-4 w-4" /></div> Active Jobs
                </span>
                <span className="text-slate-900 dark:text-white font-black font-display text-base">{openJobsCount || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Feed */}
        <div className="lg:col-span-6 min-w-0">
          <header className="mb-6 border-b border-border pb-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-blue-600 dark:text-blue-400">Community</p>
                <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-foreground">Network feed</h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Signals from founders, builders, and teams moving work forward.</p>
              </div>
              <dl className="grid grid-cols-2 gap-x-5 border-t border-border pt-4 text-left sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0 sm:text-right">
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Active builders</dt>
                  <dd className="mt-1 text-lg font-black tabular-nums text-foreground">{feedSummary.activeBuilders}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Hiring signals</dt>
                  <dd className="mt-1 text-lg font-black tabular-nums text-foreground">{feedSummary.hiringPosts}</dd>
                </div>
              </dl>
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
          />

          <UserSuggestionBar initialSuggestions={rankedSuggestions} />
        </div>

        {/* Right Sidebar - Live Builders & Trending Topics */}
        <div className="sticky top-24 hidden space-y-6 lg:col-span-3 lg:block">
          <LiveBuilders />

          {/* Trending Topics */}
          <div className="rounded-lg border border-border bg-card p-5 text-left shadow-sm">
            <h3 className="font-display font-black text-slate-900 dark:text-white mb-5 flex items-center gap-2 text-lg tracking-tight">
              <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 border border-blue-500/20"><TrendingUp className="h-4 w-4" /></div> 
              Trending Topics
            </h3>
            <div className="space-y-3">
              {trendingTags.length > 0 ? (
                trendingTags.map((item) => (
                  <Link
                    key={item.tag}
                    href={`/dashboard/feed?tag=${encodeURIComponent(item.tag.slice(1))}`}
                    className="group flex items-center justify-between rounded-lg border border-transparent p-3 transition-colors hover:border-blue-500/30 hover:bg-blue-500/[0.04]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                        <Hash className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">{item.tag}</p>
                        <p className="text-[10px] text-slate-500 dark:text-zinc-400 font-semibold mt-1">{item.count} momentum signals</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-blue-500" />
                  </Link>
                ))
              ) : (
                <p className="text-xs text-slate-500 dark:text-zinc-500 font-semibold py-3 text-center bg-white/30 dark:bg-black/20 rounded-xl border border-dashed border-slate-300 dark:border-zinc-700">No trending topics active.</p>
              )}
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
