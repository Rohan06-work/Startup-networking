import { createClient } from "@/lib/supabase/server";
import { postRepository, profileRepository, jobRepository, platformIntelligenceService } from "@/src/config/dependencies";
import { TrendingUp, Users, Rocket, Zap, Activity, BriefcaseBusiness, Sparkles, Orbit, Hash, ChevronRight } from "lucide-react";
import { LiveBuilders } from "@/components/social/LiveBuilders";
import Image from "next/image";
import Link from "next/link";
import { FeedClient } from "@/components/social/FeedClient";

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

  // Dynamic Feed Ranking & Personalization using the PlatformIntelligenceService
  let rankedPosts = posts || [];
  if (profile && posts && posts.length > 0) {
    const userSignal = {
      id: profile.id,
      role: profile.role as any,
      bio: profile.bio,
      location: profile.location,
      open_to_connect: profile.open_to_connect,
      tags: profile.tags?.map((t: any) => t.name) || [],
    };

    const feedPostInputs = posts.map((post: any) => ({
      id: post.id,
      content: post.content || "",
      type: post.type as any || "text",
      likes_count: post.likes_count ?? 0,
      comments_count: post.comments_count ?? 0,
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

  return (
    <div className="w-full px-3 py-4 sm:px-5 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in">
      {/* Premium Command Center Header */}
      <div className="mb-6 rounded-2xl border border-blue-500/15 dark:border-blue-500/25 bg-gradient-to-br from-blue-500/[0.02] via-transparent to-indigo-500/[0.02] dark:from-blue-950/[0.04] dark:to-indigo-950/[0.02] p-6 backdrop-blur-xl sm:p-8 relative overflow-hidden shadow-[0_20px_50px_-32px_rgba(37,99,235,0.12)] text-left">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] rounded-full pointer-events-none" />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1.5 text-[10px] uppercase tracking-wider font-extrabold text-blue-700 dark:text-blue-400">
              <Orbit className="h-3.5 w-3.5 signal-pulse text-blue-500" />
              Signal Network Active
            </span>
            <h1 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-4xl">
              Founder Feed Command Center
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-semibold max-w-xl">
              Real-time ecosystem momentum, strategic hiring moves, new launches, and execution signals from local builders. Sorted dynamically by personal relevance score.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <div className="group relative rounded-xl border border-blue-500/10 dark:border-blue-500/20 bg-blue-500/[0.02] dark:bg-blue-500/[0.04] p-4 min-w-[100px] text-center transition-all duration-300 hover:border-blue-500/30 hover:scale-102 hover:shadow-[0_12px_24px_-16px_rgba(37,99,235,0.2)]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600/70 dark:text-blue-400/70 mb-1.5 font-display">Followers</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white transition-all group-hover:scale-105 duration-300">{followersCount || 0}</p>
            </div>
            <div className="group relative rounded-xl border border-indigo-500/10 dark:border-indigo-500/20 bg-indigo-500/[0.02] dark:bg-indigo-500/[0.04] p-4 min-w-[100px] text-center transition-all duration-300 hover:border-indigo-500/30 hover:scale-102 hover:shadow-[0_12px_24px_-16px_rgba(99,102,241,0.2)]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600/70 dark:text-indigo-400/70 mb-1.5 font-display">Momentum</p>
              <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 transition-all group-hover:scale-105 duration-300">{momentumScore}</p>
            </div>
            <div className="group relative rounded-xl border border-violet-500/10 dark:border-violet-500/20 bg-violet-500/[0.02] dark:bg-violet-500/[0.04] p-4 min-w-[100px] text-center transition-all duration-300 hover:border-violet-500/30 hover:scale-102 hover:shadow-[0_12px_24px_-16px_rgba(139,92,246,0.2)]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-violet-600/70 dark:text-violet-400/70 mb-1.5 font-display">Jobs</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white transition-all group-hover:scale-105 duration-300">{openJobsCount || 0}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Left Sidebar - Profile & Nav */}
        <div className="sticky top-24 hidden space-y-4 lg:col-span-3 lg:block">
          {/* Profile Card */}
          <div className="premium-card p-5 relative overflow-hidden text-left group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full pointer-events-none group-hover:bg-blue-500/10 transition-all duration-500" />
            <div className="text-center mb-5 relative z-10">
              <Link
                href={profile?.username ? `/dashboard/founders/${profile.username}` : `/founders/${profile?.id}`}
                className="relative block h-20 w-20 rounded-2xl mx-auto mb-4 cursor-pointer overflow-hidden p-[1.5px] bg-gradient-to-br from-blue-500/20 via-indigo-500/30 to-violet-500/20 shadow-lg transition-transform duration-300 hover:scale-105"
              >
                <div className="h-full w-full rounded-2xl bg-card flex items-center justify-center overflow-hidden relative">
                  {profile?.avatar_url ? (
                    <Image
                      src={profile.avatar_url}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized={isSvgImage(profile.avatar_url)}
                    />
                  ) : (
                    <div className="h-full w-full bg-blue-500/10 flex items-center justify-center text-blue-500 font-black text-2xl font-display">
                      {profile?.username?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </Link>
              <h3 className="font-display font-bold text-slate-950 dark:text-slate-100 text-base tracking-tight leading-tight">{profile?.full_name || profile?.username}</h3>
              <p className="text-xs text-muted-foreground mt-1.5 font-semibold">@{profile?.username}</p>
            </div>

            <div className="space-y-3.5 border-t border-border/80 pt-4 relative z-10">
              <div className="flex justify-between items-center text-sm font-semibold">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-500" /> Followers
                </span>
                <span className="text-slate-900 dark:text-slate-100 font-black font-display">{followersCount || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-semibold">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Activity className="h-4 w-4 text-indigo-500" /> Momentum
                </span>
                <span className="text-indigo-600 dark:text-indigo-400 font-black font-display">{momentumScore}/100</span>
              </div>
              <div className="flex justify-between items-center text-sm font-semibold">
                <span className="text-muted-foreground flex items-center gap-2">
                  <BriefcaseBusiness className="h-4 w-4 text-violet-500" /> Active Jobs
                </span>
                <span className="text-slate-900 dark:text-slate-100 font-black font-display">{openJobsCount || 0}</span>
              </div>
            </div>
          </div>

          {/* Control Deck */}
          <div className="premium-card p-4 space-y-1.5 text-left">
            <p className="px-3 pb-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-bold font-display">
              Your Control Deck
            </p>
            <Link
              href="/dashboard/feed"
              className="nav-item nav-item-active"
            >
              <TrendingUp className="h-4 w-4" /> Global Feed
            </Link>
            <Link
              href="/dashboard/community"
              className="nav-item nav-item-muted group"
            >
              <Users className="h-4 w-4 group-hover:text-blue-500 transition-colors" /> My Network
            </Link>
            <Link
              href="/dashboard/startups"
              className="nav-item nav-item-muted group"
            >
              <Rocket className="h-4 w-4 group-hover:text-blue-500 transition-colors" /> Discovery
            </Link>
            <Link
              href="/dashboard/jobs"
              className="nav-item nav-item-muted group"
            >
              <Zap className="h-4 w-4 group-hover:text-blue-500 transition-colors" /> Opportunities
            </Link>
            <Link
              href="/dashboard/ai-shipyard"
              className="nav-item nav-item-muted group"
            >
              <Activity className="h-4 w-4 group-hover:text-blue-500 transition-colors" /> AI Shipyard
            </Link>
          </div>

          {/* Signature Widget */}
          <div className="premium-card p-5 text-left relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 blur-2xl rounded-full pointer-events-none" />
            <div className="mb-2.5 flex items-center gap-2 text-sm font-bold text-foreground font-display">
              <Sparkles className="h-4 w-4 text-violet-500 signal-pulse" />
              Signature Ranking
            </div>
            <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
              Feed prioritization highlights active build updates, hiring velocity, and launches over vanity engagements. Sorted in real-time by interest synergy parameters.
            </p>
          </div>
        </div>

        {/* Main Feed Container */}
        <div className="lg:col-span-6 min-w-0">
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
        </div>

        {/* Right Sidebar - Trending & Suggestions */}
        <div className="sticky top-24 hidden space-y-4 lg:col-span-3 lg:block">
          <LiveBuilders />

          {/* Trending Topics */}
          <div className="premium-card p-5 text-left">
            <h3 className="font-display font-extrabold text-slate-950 dark:text-slate-100 mb-4 flex items-center gap-2 text-base tracking-tight">
              <TrendingUp className="h-4.5 w-4.5 text-blue-500" /> Trending Topics
            </h3>
            <div className="space-y-2">
              {trendingTags.length > 0 ? (
                trendingTags.map((item) => (
                  <Link
                    key={item.tag}
                    href={`/dashboard/feed?tag=${encodeURIComponent(item.tag.slice(1))}`}
                    className="group flex items-center justify-between rounded-xl border border-transparent p-2.5 transition-all duration-300 hover:border-blue-500/20 hover:bg-blue-500/[0.02]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/20 transition-all duration-300 group-hover:rotate-12">
                        <Hash className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground group-hover:text-blue-500 transition-colors truncate">{item.tag}</p>
                        <p className="text-[10px] text-muted-foreground font-semibold mt-0.5">{item.count} momentum signals</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-blue-500" />
                  </Link>
                ))
              ) : (
                <p className="text-[11px] text-muted-foreground font-semibold py-2">No trending topics active.</p>
              )}
            </div>
          </div>

          {/* Who to Follow */}
          <div className="premium-card p-5 text-left">
            <h3 className="font-display font-extrabold text-slate-950 dark:text-slate-100 mb-4 text-base tracking-tight">Who to Follow</h3>
            <div className="space-y-3.5">
              {suggestions.slice(0, 4).map((person) => (
                <div key={person.id} className="flex items-center justify-between gap-3">
                  <Link href={`/dashboard/founders/${person.username}`} className="flex items-center gap-3 group min-w-0">
                    <div className="h-9 w-9 shrink-0 rounded-xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 flex items-center justify-center text-xs font-black text-indigo-600 dark:text-indigo-400 border border-border group-hover:border-indigo-500/40 transition-all duration-300">
                      {(person.full_name?.[0] || person.username?.[0] || "B").toUpperCase()}
                    </div>
                    <div className="min-w-0 text-left">
                      <p className="text-sm font-bold text-foreground group-hover:text-indigo-500 transition-colors truncate">{person.full_name || `@${person.username}`}</p>
                      <p className="text-[10px] text-muted-foreground capitalize font-semibold mt-0.5">{person.role}</p>
                    </div>
                  </Link>
                  <Link
                    href={`/dashboard/founders/${person.username}`}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 shrink-0 inline-flex items-center gap-0.5 transition-colors"
                  >
                    Connect &rarr;
                  </Link>
                </div>
              ))}
              {suggestions.length === 0 && (
                <p className="text-xs text-muted-foreground font-semibold">No active connect recommendations.</p>
              )}
            </div>
          </div>

          {/* Bottom Card */}
          <div className="premium-card p-4 relative overflow-hidden group">
            <h3 className="font-semibold text-foreground mb-2 text-xs font-display">StartupSync India</h3>
            <p className="text-[10.5px] text-muted-foreground font-medium leading-relaxed">
              Prioritizing active build-in-public velocity, equity sharing transparency, and high-context local networking.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function isSvgImage(src?: string | null) {
  return !!src && (src.includes(".svg") || src.includes("/svg?"));
}
