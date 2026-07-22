import { createClient } from "@/lib/supabase/server";
import { postRepository, profileRepository, jobRepository, platformIntelligenceService } from "@/src/config/dependencies";
import { TrendingUp, Users, Rocket, Zap, Activity, BriefcaseBusiness, Sparkles, Orbit, Hash, ChevronRight, BarChart3, ShieldCheck } from "lucide-react";
import { LiveBuilders } from "@/components/social/LiveBuilders";
import Image from "next/image";
import Link from "next/link";
import { FeedClient } from "@/components/social/FeedClient";
import { UserSuggestionBar } from "@/components/social/UserSuggestionBar";
import { summarizeFeedOperations } from "@/lib/feed/operations";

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

  const feedSummary = summarizeFeedOperations(rankedPosts, {
    openJobs: openJobsCount,
    trendingTags: trendingTags.length,
    suggestedProfiles: suggestions.length,
  });

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in relative">
      {/* Background Orbs for Feed */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-indigo-500/5 dark:bg-indigo-500/5 blur-[120px] mix-blend-screen animate-pulse [animation-duration:15s]" />
        <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/5 dark:bg-blue-500/5 blur-[150px] mix-blend-screen animate-pulse [animation-duration:22s]" />
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Sidebar - Profile & Nav */}
        <div className="sticky top-24 hidden space-y-6 lg:col-span-3 lg:block">
          {/* Profile Card */}
          <div className="rounded-3xl border border-white/20 bg-white/50 dark:bg-zinc-900/40 p-6 backdrop-blur-3xl shadow-xl relative overflow-hidden text-left group transition-all duration-500 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
            <div className="text-center mb-6 relative z-10">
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

            <div className="space-y-4 border-t border-slate-200/50 dark:border-zinc-800/50 pt-5 relative z-10">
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

          {/* Control Deck */}
          <div className="rounded-3xl border border-white/20 bg-white/50 dark:bg-zinc-900/40 p-5 backdrop-blur-3xl shadow-lg space-y-2 text-left transition-all duration-300">
            <p className="px-4 pb-2 text-[10px] uppercase tracking-[0.2em] text-slate-500 dark:text-zinc-500 font-black font-display">
              Your Control Deck
            </p>
            <Link
              href="/dashboard/feed"
              className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold shadow-[0_0_20px_-10px_rgba(99,102,241,0.4)]"
            >
              <TrendingUp className="h-5 w-5" /> Global Feed
            </Link>
            <Link
              href="/dashboard/community"
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-400 font-semibold hover:bg-white/60 dark:hover:bg-zinc-800/50 hover:text-slate-900 dark:hover:text-white transition-all group"
            >
              <Users className="h-5 w-5 group-hover:text-blue-500 group-hover:scale-110 transition-transform" /> My Network
            </Link>
            <Link
              href="/dashboard/startups"
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-400 font-semibold hover:bg-white/60 dark:hover:bg-zinc-800/50 hover:text-slate-900 dark:hover:text-white transition-all group"
            >
              <Rocket className="h-5 w-5 group-hover:text-indigo-500 group-hover:scale-110 transition-transform" /> Discovery
            </Link>
            <Link
              href="/dashboard/jobs"
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-400 font-semibold hover:bg-white/60 dark:hover:bg-zinc-800/50 hover:text-slate-900 dark:hover:text-white transition-all group"
            >
              <Zap className="h-5 w-5 group-hover:text-emerald-500 group-hover:scale-110 transition-transform" /> Opportunities
            </Link>
            <Link
              href="/dashboard/ai-shipyard"
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-400 font-semibold hover:bg-white/60 dark:hover:bg-zinc-800/50 hover:text-slate-900 dark:hover:text-white transition-all group"
            >
              <Activity className="h-5 w-5 group-hover:text-pink-500 group-hover:scale-110 transition-transform" /> AI Shipyard
            </Link>
          </div>

          {/* Signature Widget */}
          <div className="rounded-3xl border border-white/20 bg-white/50 dark:bg-zinc-900/40 p-6 backdrop-blur-3xl shadow-lg relative overflow-hidden group">
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-blue-500/10 blur-2xl rounded-full pointer-events-none group-hover:bg-blue-500/20 transition-all duration-700" />
            <div className="mb-3 flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white font-display relative z-10">
              <ShieldCheck className="h-5 w-5 text-blue-500" />
              Signature Ranking
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 font-semibold leading-relaxed relative z-10">
              Feed prioritization highlights active build updates, hiring velocity, and launches over vanity engagements. Sorted in real-time by interest synergy parameters.
            </p>
          </div>
        </div>

        {/* Main Feed Container */}
        <div className="lg:col-span-6 min-w-0">
          <UserSuggestionBar
            initialSuggestions={(suggestions || []).map((s: any) => ({
              id: s.id,
              username: s.username,
              full_name: s.full_name,
              avatar_url: s.avatar_url,
              role: s.role || "Founder",
              matchScore: Math.floor(88 + Math.random() * 11),
              matchReason: `High-signal ${s.role || "builder"} in active network`,
            }))}
          />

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
        <div className="sticky top-24 hidden space-y-6 lg:col-span-3 lg:block">
          <LiveBuilders />

          {/* Trending Topics */}
          <div className="rounded-3xl border border-white/20 bg-white/50 dark:bg-zinc-900/40 p-6 backdrop-blur-3xl shadow-xl text-left transition-all hover:shadow-2xl">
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
                    className="group flex items-center justify-between rounded-2xl border border-transparent bg-white/40 dark:bg-black/20 p-3 transition-all duration-300 hover:border-blue-500/30 hover:bg-white/80 dark:hover:bg-zinc-800/80 hover:shadow-md"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-500/20">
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

          {/* Who to Follow */}
          <div className="rounded-3xl border border-white/20 bg-white/50 dark:bg-zinc-900/40 p-6 backdrop-blur-3xl shadow-xl text-left transition-all hover:shadow-2xl">
            <h3 className="font-display font-black text-slate-900 dark:text-white mb-5 text-lg tracking-tight flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20"><Users className="h-4 w-4" /></div>
              Who to Follow
            </h3>
            <div className="space-y-4">
              {suggestions.slice(0, 4).map((person) => (
                <div key={person.id} className="flex items-center justify-between gap-4 p-2 rounded-2xl hover:bg-white/60 dark:hover:bg-zinc-800/50 transition-colors">
                  <Link href={`/dashboard/founders/${person.username}`} className="flex items-center gap-3 group min-w-0">
                    <div className="h-11 w-11 shrink-0 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 flex items-center justify-center text-sm font-black text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 group-hover:border-indigo-500/50 group-hover:shadow-md transition-all duration-300 group-hover:scale-105">
                      {(person.full_name?.[0] || person.username?.[0] || "B").toUpperCase()}
                    </div>
                    <div className="min-w-0 text-left">
                      <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">{person.full_name || `@${person.username}`}</p>
                      <p className="text-[10px] text-slate-500 dark:text-zinc-400 capitalize font-semibold mt-1">{person.role}</p>
                    </div>
                  </Link>
                  <Link
                    href={`/dashboard/founders/${person.username}`}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-white hover:bg-indigo-600 px-3 py-1.5 rounded-lg border border-indigo-500/30 shrink-0 transition-all hover:shadow-lg hover:shadow-indigo-500/20"
                  >
                    Connect
                  </Link>
                </div>
              ))}
              {suggestions.length === 0 && (
                <p className="text-xs text-slate-500 dark:text-zinc-500 font-semibold py-3 text-center bg-white/30 dark:bg-black/20 rounded-xl border border-dashed border-slate-300 dark:border-zinc-700">No active connect recommendations.</p>
              )}
            </div>
          </div>

          {/* Bottom Card */}
          <div className="rounded-3xl border border-white/20 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 dark:from-indigo-900/20 dark:to-purple-900/20 p-5 backdrop-blur-3xl shadow-sm relative overflow-hidden group">
            <h3 className="font-bold text-slate-900 dark:text-white mb-2 text-sm font-display flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-500" /> StartupSync India
            </h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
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
