import { createClient } from "@/lib/supabase/server";
import { postRepository, profileRepository } from "@/src/config/dependencies";
import { TrendingUp, Users, Rocket, Zap, Activity, BriefcaseBusiness, Sparkles, Orbit } from "lucide-react";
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

  const profile = await profileRepository.getProfileById(user.id);
  const { data: posts } = await postRepository.getPosts({ limit: 20 }, user.id);
  const [{ count: followersCount }, { count: connectionsCount }, { count: ownPostsCount }, { data: trendingPosts }, { data: suggestedProfiles }, { count: openJobsCount }] =
    await Promise.all([
      supabase.from("follows").select("id", { count: "exact", head: true }).eq("following_founder_id", user.id),
      supabase
        .from("connections")
        .select("id", { count: "exact", head: true })
        .eq("status", "accepted")
        .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`),
      supabase.from("posts").select("id", { count: "exact", head: true }).eq("author_id", user.id),
      supabase.from("posts").select("content").order("created_at", { ascending: false }).limit(200),
      supabase
        .from("profiles")
        .select("id, username, full_name, avatar_url, role")
        .neq("id", user.id)
        .eq("open_to_connect", true)
        .order("created_at", { ascending: false })
        .limit(6),
      supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "open"),
    ]);
  const momentumScore = Math.min(100, (followersCount || 0) * 2 + (connectionsCount || 0) * 3 + (ownPostsCount || 0) * 2);
  const tagMap = new Map<string, number>();
  for (const row of trendingPosts || []) {
    const content = (row as any).content || "";
    const matches = content.match(/#([a-zA-Z0-9_]+)/g) || [];
    for (const tag of matches) {
      tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
    }
  }
  const trendingTags = [...tagMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tag, count]) => ({ tag, count }));
  const suggestions = (suggestedProfiles || []) as SuggestedProfileRow[];

  return (
    <div className="w-full px-3 py-4 sm:px-5 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px]">
      <div className="mb-4 rounded-2xl border border-border/70 bg-card/60 p-4 backdrop-blur-xl sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="neo-pill mb-3 inline-flex items-center gap-1.5 border-brand-500/20 bg-brand-500/10 text-brand-300">
              <Orbit className="h-3.5 w-3.5" />
              Signal Network
            </span>
            <h1 className="text-gradient text-2xl font-bold tracking-tight sm:text-3xl">Founder Feed Command Center</h1>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Real-time founder momentum, hiring moves, launches, and AI build signals.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="rounded-xl border border-border/70 bg-background/40 px-3 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Followers</p>
              <p className="text-lg font-bold text-foreground">{followersCount || 0}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/40 px-3 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Momentum</p>
              <p className="text-lg font-bold text-brand-300">{momentumScore}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/40 px-3 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Open Jobs</p>
              <p className="text-lg font-bold text-foreground">{openJobsCount || 0}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 xl:gap-5 lg:grid-cols-12">
        {/* Left Sidebar - Profile & Nav */}
        <div className="sticky top-24 hidden space-y-4 lg:col-span-3 lg:block">
          <div className="premium-card p-4">
            <div className="text-center mb-6">
              <Link
                href={profile?.username ? `/dashboard/founders/${profile.username}` : `/founders/${profile?.id}`}
                className="block h-16 w-16 rounded-full mx-auto mb-3 cursor-pointer"
              >
                <div className="h-full w-full rounded-full bg-background flex items-center justify-center overflow-hidden relative border border-border">
                  {profile?.avatar_url ? (
                    <Image src={profile.avatar_url} alt="" fill className="object-cover" />
                  ) : (
                    <div className="h-full w-full bg-brand-500/10 flex items-center justify-center text-brand-400 font-bold text-xl">
                      {profile?.username?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </Link>
              <h3 className="font-semibold text-foreground">{profile?.full_name || profile?.username}</h3>
              <p className="text-xs text-muted-foreground mt-1">@{profile?.username}</p>
            </div>

            <div className="space-y-4 border-t border-border pt-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" /> Followers
                </span>
                <span className="text-foreground font-bold">{followersCount || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5" /> Momentum
                </span>
                <span className="text-brand-400 font-bold">{momentumScore}/100</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <BriefcaseBusiness className="h-3.5 w-3.5" /> Active Jobs
                </span>
                <span className="text-foreground font-bold">{openJobsCount || 0}</span>
              </div>
            </div>
          </div>

          <div className="premium-card space-y-1 p-3">
            <p className="px-3 pb-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-semibold">
              Your Control Deck
            </p>
            <Link
              href="/dashboard/feed"
              className="flex w-full items-center gap-3 rounded-lg bg-brand-500/10 px-3 py-2.5 text-sm font-semibold text-brand-400"
            >
              <TrendingUp className="h-4 w-4" /> Global Feed
            </Link>
            <Link
              href="/dashboard/community"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted font-medium text-sm transition-all group"
            >
              <Users className="h-4 w-4 group-hover:text-brand-400 transition-colors" /> My Network
            </Link>
            <Link
              href="/dashboard/startups"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted font-medium text-sm transition-all group"
            >
              <Rocket className="h-4 w-4 group-hover:text-brand-400 transition-colors" /> Discovery
            </Link>
            <Link
              href="/dashboard/jobs"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted font-medium text-sm transition-all group"
            >
              <Zap className="h-4 w-4 group-hover:text-brand-400 transition-colors" /> Opportunities
            </Link>
            <Link
              href="/dashboard/ai-shipyard"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted font-medium text-sm transition-all group"
            >
              <Activity className="h-4 w-4 group-hover:text-brand-400 transition-colors" /> AI Shipyard
            </Link>
          </div>
          <div className="premium-card p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Sparkles className="h-4 w-4 text-brand-300" />
              Signature Ranking
            </div>
            <p className="text-xs text-muted-foreground">
              Feed ranking prioritizes execution momentum, hiring velocity, and launch recency over vanity likes.
            </p>
          </div>
        </div>

        {/* Main Feed */}
        <div className="lg:col-span-6 xl:col-span-6 min-w-0">
          <FeedClient
            initialPosts={posts}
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

          <div className="premium-card p-4">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-brand-400" /> Trending Topics
            </h3>
            <div className="space-y-4">
              {trendingTags.length > 0 ? (
                trendingTags.map((item) => (
                  <Link
                    key={item.tag}
                    href={`/dashboard/feed?tag=${encodeURIComponent(item.tag.slice(1))}`}
                    className="group block rounded-lg border border-transparent p-2 transition hover:border-border/70 hover:bg-card/80"
                  >
                    <p className="text-sm font-semibold text-foreground group-hover:text-brand-500 transition-colors">{item.tag}</p>
                    <p className="text-[10px] text-muted-foreground">{item.count} mentions recently</p>
                  </Link>
                ))
              ) : (
                <p className="text-[10px] text-muted-foreground">No trending tags yet.</p>
              )}
            </div>
          </div>

          <div className="premium-card p-4">
            <h3 className="font-semibold text-foreground mb-3">Who to follow</h3>
            <div className="space-y-4">
              {suggestions.slice(0, 4).map((person) => (
                <div key={person.id} className="flex items-center justify-between">
                  <Link href={`/dashboard/founders/${person.username}`} className="flex items-center gap-3 group min-w-0">
                    <div className="h-9 w-9 rounded-full bg-muted/40 flex items-center justify-center text-xs font-semibold text-brand-500 border border-border group-hover:border-brand-500/40 transition-colors">
                      {(person.full_name?.[0] || person.username?.[0] || "B").toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground group-hover:text-brand-500 transition-colors truncate">{person.full_name || `@${person.username}`}</p>
                      <p className="text-[10px] text-muted-foreground capitalize">{person.role}</p>
                    </div>
                  </Link>
                  <Link
                    href={`/dashboard/founders/${person.username}`}
                    className="text-xs font-semibold text-brand-500 hover:underline"
                  >
                    Follow
                  </Link>
                </div>
              ))}
              {suggestions.length === 0 && (
                <p className="text-xs text-muted-foreground">No suggestions yet.</p>
              )}
            </div>
          </div>

          <div className="premium-card p-4">
            <h3 className="font-semibold text-foreground mb-2">StartupSync Signature</h3>
            <p className="text-xs text-muted-foreground">
              This feed ranks around founder momentum, hiring velocity, and recent build signals, not just likes.
            </p>
          </div>

          
        </div>
      </div>
    </div>
  );
}
