"use client";

import { useEffect, useState } from "react";
import { Eye, TrendingUp, Users, Heart, MessageCircle, Repeat2, ArrowUpRight, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface AccountAnalyticsCardProps {
  userId: string;
}

export function AccountAnalyticsCard({ userId }: AccountAnalyticsCardProps) {
  const [metrics, setMetrics] = useState({
    profileViews: 0,
    postImpressions: 0,
    totalLikes: 0,
    totalComments: 0,
    engagementRate: "0.0%",
  });
  const [recentVisitors, setRecentVisitors] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    const fetchMetrics = async () => {
      // 1. Profile views count
      const { count: viewsCount } = await (supabase as any)
        .from("profile_views")
        .select("id", { count: "exact", head: true })
        .eq("profile_id", userId);

      // 2. User's posts
      const { data: posts } = await supabase
        .from("posts")
        .select("id, likes_count, comments_count, reposts_count")
        .eq("author_id", userId);

      let totalLikes = 0;
      let totalComments = 0;
      let totalReposts = 0;

      (posts || []).forEach((p: any) => {
        totalLikes += p.likes_count || 0;
        totalComments += p.comments_count || 0;
        totalReposts += p.reposts_count || 0;
      });

      const profileViews = viewsCount || 0;
      const postImpressions = totalLikes + totalComments + totalReposts;

      const rate = (posts || []).length > 0 && profileViews > 0
        ? Math.min(100, (((totalLikes + totalComments + totalReposts) / profileViews) * 100)).toFixed(1) + "%"
        : "0.0%";

      setMetrics({
        profileViews,
        postImpressions,
        totalLikes,
        totalComments,
        engagementRate: rate,
      });

      // Fetch recent profile visitors
      const { data: viewsData } = await (supabase as any)
        .from("profile_views")
        .select(`
          viewer_id,
          viewed_at,
          profiles:viewer_id (id, username, full_name, avatar_url, role, verification_status)
        `)
        .eq("profile_id", userId)
        .not("viewer_id", "is", null)
        .order("viewed_at", { ascending: false })
        .limit(5);

      if (viewsData) {
        const formatted = viewsData
          .map((v: any) => ({
            user: Array.isArray(v.profiles) ? v.profiles[0] : v.profiles,
            viewed_at: v.viewed_at,
          }))
          .filter((v: any) => v.user);
        setRecentVisitors(formatted);
      }
    };

    fetchMetrics();
  }, [userId, supabase]);

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 text-left shadow-sm space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <span>Account Reach & Visitor Analytics</span>
          </h3>
          <p className="text-xs text-muted-foreground dark:text-zinc-500 mt-0.5">
            Real-time track of your content reach, profile impressions and engagement
          </p>
        </div>
        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1 rounded-full border border-emerald-200/50 dark:border-emerald-800/50">
          🔥 Growth active
        </span>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200/60 dark:border-border/60 bg-blue-50/30 dark:bg-blue-950/20 p-4 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500">
              Profile Views
            </span>
            <Eye className="h-4 w-4 text-blue-500" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-white">{metrics.profileViews}</div>
          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-1">Recorded visits</p>
        </div>

        <div className="rounded-2xl border border-slate-200/60 dark:border-border/60 bg-indigo-50/30 dark:bg-indigo-950/20 p-4 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500">
              Content Impressions
            </span>
            <TrendingUp className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-white">{metrics.postImpressions}</div>
          <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold mt-1">Across all posts</p>
        </div>

        <div className="rounded-2xl border border-slate-200/60 dark:border-border/60 bg-rose-50/30 dark:bg-rose-950/20 p-4 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500">
              Total Likes
            </span>
            <Heart className="h-4 w-4 text-rose-500 fill-rose-500/20" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-white">{metrics.totalLikes}</div>
          <p className="text-[10px] text-rose-600 dark:text-rose-400 font-bold mt-1">Community reactions</p>
        </div>

        <div className="rounded-2xl border border-slate-200/60 dark:border-border/60 bg-purple-50/30 dark:bg-purple-950/20 p-4 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500">
              Engagement Rate
            </span>
            <Repeat2 className="h-4 w-4 text-purple-500" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-white">{metrics.engagementRate}</div>
          <p className="text-[10px] text-purple-600 dark:text-purple-400 font-bold mt-1">Interactions / views</p>
        </div>
      </div>

      {/* Visitor Tracking List */}
      <div className="pt-2 border-t border-slate-100 dark:border-border/60">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Users className="h-4 w-4 text-blue-500" />
            <span>Who Viewed Your Profile</span>
          </h4>
          <span className="text-[10px] text-muted-foreground dark:text-zinc-500">Showing recent 5</span>
        </div>

        {recentVisitors.length === 0 ? (
          <p className="text-xs text-muted-foreground dark:text-zinc-500 italic text-center py-4">
            No profile visitors recorded yet
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {recentVisitors.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-200/50 dark:border-border/60 bg-slate-50/50 dark:bg-card/30 hover:bg-slate-100/60 dark:hover:bg-zinc-800/50 transition-all"
              >
                <Link href={`/dashboard/founders/${item.user.username}`} className="flex items-center gap-3 min-w-0 flex-1">
                  <Avatar className="h-9 w-9 border border-slate-200 dark:border-zinc-800 shrink-0">
                    <AvatarImage src={item.user.avatar_url || ""} />
                    <AvatarFallback className="text-xs bg-blue-500/10 text-blue-600 font-bold">
                      {item.user.full_name?.[0] || item.user.username?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 text-left">
                    <p className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate flex items-center gap-1">
                      {item.user.full_name || `@${item.user.username}`}
                      {item.user.verification_status === "trusted" && (
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      )}
                    </p>
                    <p className="text-[10px] text-muted-foreground dark:text-zinc-500 capitalize">
                      {item.user.role || "Member"} · {formatDistanceToNow(new Date(item.viewed_at))} ago
                    </p>
                  </div>
                </Link>
                <Link
                  href={`/dashboard/founders/${item.user.username}`}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-all"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
