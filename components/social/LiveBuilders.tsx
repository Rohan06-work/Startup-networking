import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { createClient } from "@/lib/supabase/server";
import { profileRepository } from "@/src/config/dependencies";
import { calculateFeedTrendingScore } from "@/lib/feed/operations";
import { extractPostTopics } from "@/lib/feed/personalization";

type LiveBuilder = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  momentumScore: number;
  recentSignals: number;
  totalViews: number;
  matchedTopic: string | null;
  activeLast24h: boolean;
};

type RecentPostRow = {
  author_id: string | null;
  content: string | null;
  likes_count: number | null;
  comments_count: number | null;
  reposts_count: number | null;
  views_count: number | null;
  ai_stack_tags: string[] | null;
  created_at: string;
};

interface LiveBuildersProps {
  viewerInterests?: string[];
  viewerId?: string;
}

export async function LiveBuilders({ viewerInterests = [], viewerId }: LiveBuildersProps = {}) {
  const supabase = await createClient();
  const now = new Date();
  const dayAgoMs = now.getTime() - 24 * 60 * 60 * 1000;
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data: recentPosts } = await (supabase as any)
    .from("posts")
    .select("author_id, content, likes_count, comments_count, reposts_count, views_count, ai_stack_tags, created_at")
    .gte("created_at", sevenDaysAgo)
    .order("created_at", { ascending: false })
    .limit(150);

  const interestSet = new Set(
    viewerInterests.map((item) => item.trim().replace(/^#+/, "").toLowerCase()).filter(Boolean),
  );

  const authorStats = new Map<
    string,
    {
      score: number;
      signals: number;
      views: number;
      matchedTopic: string | null;
      activeLast24h: boolean;
    }
  >();

  for (const row of (recentPosts || []) as RecentPostRow[]) {
    if (!row.author_id) continue;
    const topics = extractPostTopics({
      content: row.content || "",
      ai_stack_tags: row.ai_stack_tags,
    });
    const matched = topics.find((topic) => interestSet.has(topic)) || null;
    const postMomentum = calculateFeedTrendingScore(
      {
        likes_count: row.likes_count ?? 0,
        comments_count: row.comments_count ?? 0,
        reposts_count: row.reposts_count ?? 0,
        views_count: row.views_count ?? 0,
        created_at: row.created_at,
      },
      now,
    );
    const is24h = new Date(row.created_at).getTime() >= dayAgoMs;
    const affinityBoost = matched ? 0.5 : 0;
    const selfPenalty = viewerId && row.author_id === viewerId ? -0.15 : 0;
    const prev = authorStats.get(row.author_id) ?? {
      score: 0,
      signals: 0,
      views: 0,
      matchedTopic: null,
      activeLast24h: false,
    };

    authorStats.set(row.author_id, {
      score: prev.score + Math.max(0.35, postMomentum) + affinityBoost + selfPenalty,
      signals: prev.signals + 1,
      views: prev.views + (row.views_count ?? 0),
      matchedTopic: prev.matchedTopic ?? matched,
      activeLast24h: prev.activeLast24h || is24h,
    });
  }

  const rankedAuthorIds = [...authorStats.entries()]
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, 12)
    .map(([id]) => id);

  let builders: LiveBuilder[] = [];
  if (rankedAuthorIds.length > 0) {
    const candidates = await Promise.all(
      rankedAuthorIds.map((id) => profileRepository.getProfileById(id)),
    );
    builders = candidates
      .filter((profile): profile is NonNullable<typeof profile> => !!profile && !!profile.username)
      .map((profile) => {
        const meta = authorStats.get(profile.id)!;
        return {
          id: profile.id,
          username: profile.username,
          full_name: profile.full_name,
          avatar_url: profile.avatar_url,
          momentumScore: Math.round(meta.score * 100) / 100,
          recentSignals: meta.signals,
          totalViews: meta.views,
          matchedTopic: meta.matchedTopic,
          activeLast24h: meta.activeLast24h,
        };
      })
      .sort((a, b) => b.momentumScore - a.momentumScore);
  }

  const visibleBuilders = builders.slice(0, 5);
  const extraCount = Math.max(0, builders.length - visibleBuilders.length);
  const active24hCount = builders.filter((b) => b.activeLast24h).length;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 text-left">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <h3 className="font-display font-bold text-foreground flex items-center gap-2 text-sm tracking-tight">
          <span className="relative flex h-2 w-2">
            {active24hCount > 0 && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                active24hCount > 0 ? "bg-emerald-500" : "bg-muted-foreground/50"
              }`}
            />
          </span>
          Live Momentum
        </h3>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {active24hCount > 0 ? "24h" : "7d"}
        </span>
      </div>

      {visibleBuilders.length > 0 ? (
        <div className="flex -space-x-2 overflow-visible p-0.5">
          {visibleBuilders.map((builder) => (
            <Link
              key={builder.id}
              href={`/dashboard/founders/${builder.username}`}
              className="relative group cursor-pointer"
            >
              <Avatar className="h-9 w-9 ring-2 ring-card group-hover:scale-105 group-hover:z-20 transition-transform duration-150">
                <AvatarImage src={builder.avatar_url || ""} />
                <AvatarFallback className="bg-muted text-foreground font-bold text-xs">
                  {(builder.full_name?.[0] || builder.username[0] || "B").toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div
                className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card ${
                  builder.activeLast24h ? "bg-emerald-500" : "bg-zinc-400"
                }`}
              />

              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2.5 py-1.5 bg-popover border border-border rounded-xl text-[10px] text-popover-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-150 shadow-md whitespace-nowrap z-50 pointer-events-none">
                <span className="font-bold">{builder.full_name || `@${builder.username}`}</span>
                {" · "}
                {builder.matchedTopic
                  ? `#${builder.matchedTopic}`
                  : `${builder.recentSignals} signal${builder.recentSignals === 1 ? "" : "s"}`}
                {builder.totalViews > 0 ? ` · ${builder.totalViews} views` : ""}
              </div>
            </Link>
          ))}
          {extraCount > 0 && (
            <Link
              href="/dashboard/founders"
              className="h-9 w-9 rounded-full bg-muted/60 border border-border flex items-center justify-center text-[10px] text-muted-foreground hover:text-foreground hover:bg-muted font-bold relative z-10 translate-x-1 transition-colors"
            >
              +{extraCount}
            </Link>
          )}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">No builder posts recorded in the last 7 days.</p>
      )}

      <p className="mt-3 text-[11px] text-muted-foreground font-medium">
        {active24hCount > 0
          ? `${active24hCount} builder${active24hCount === 1 ? "" : "s"} shipped in the last 24h`
          : `${builders.length} active builder${builders.length === 1 ? "" : "s"} ranked by 7-day velocity`}
      </p>
    </div>
  );
}
