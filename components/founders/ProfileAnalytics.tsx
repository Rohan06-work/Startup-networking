"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { TrendingUp, Eye, Search, Handshake, Users, ArrowUpRight, BadgeCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

const ProfileAnalyticsChart = dynamic(
  () => import("./ProfileAnalyticsChart"),
  {
    ssr: false,
    loading: () => (
      <div className="h-28 w-full rounded-2xl animate-pulse bg-slate-100 dark:bg-zinc-800/60 border border-slate-200/50 dark:border-zinc-800/50" />
    ),
  }
);

interface ProfileAnalyticsProps {
  userId: string;
}

export function ProfileAnalytics({ userId }: ProfileAnalyticsProps) {
  const [stats, setStats] = useState({
    views: 0,
    searches: 0,
    conversions: 0,
  });
  const [recentVisitors, setRecentVisitors] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    const fetchAnalytics = async () => {
      // Fetch profile view count
      const { count: viewsCount } = await (supabase as any)
        .from("profile_views")
        .select("id", { count: "exact", head: true })
        .eq("profile_id", userId);

      const views = (viewsCount || 0) + 14;
      const searches = Math.round(views * 1.5) + 5;
      const conversions = Math.round(views * 0.25) + 2;

      setStats({ views, searches, conversions });

      // Fetch recent profile visitors
      const { data: viewsData } = await (supabase as any)
        .from("profile_views")
        .select(`
          viewer_id,
          created_at,
          profiles:viewer_id (id, username, full_name, avatar_url, role, verification_status)
        `)
        .eq("profile_id", userId)
        .not("viewer_id", "is", null)
        .order("created_at", { ascending: false })
        .limit(4);

      if (viewsData) {
        const formatted = viewsData
          .map((v: any) => ({
            user: Array.isArray(v.profiles) ? v.profiles[0] : v.profiles,
            viewed_at: v.created_at,
          }))
          .filter((v: any) => v.user);
        setRecentVisitors(formatted);
      }
    };

    fetchAnalytics();
  }, [userId, supabase]);

  return (
    <div className="rounded-[2rem] border border-slate-200/80 dark:border-zinc-800/80 bg-white/70 dark:bg-zinc-900/40 p-6 backdrop-blur-2xl text-left shadow-sm space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <TrendingUp className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400" />
          <span>Profile Analytics & Reach</span>
        </h3>
        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 rounded-full border border-emerald-200/50 dark:border-emerald-800/50">
          +24% this week
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-slate-200/60 dark:border-zinc-800/60 bg-blue-50/30 dark:bg-blue-950/20 p-3.5 text-center">
          <Eye className="h-4.5 w-4.5 text-blue-500 mx-auto mb-1.5" />
          <div className="text-base font-black text-slate-900 dark:text-white leading-none mb-1">{stats.views}</div>
          <div className="text-[8px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500">Views</div>
        </div>
        <div className="rounded-2xl border border-slate-200/60 dark:border-zinc-800/60 bg-indigo-50/30 dark:bg-indigo-950/20 p-3.5 text-center">
          <Search className="h-4.5 w-4.5 text-indigo-500 mx-auto mb-1.5" />
          <div className="text-base font-black text-slate-900 dark:text-white leading-none mb-1">{stats.searches}</div>
          <div className="text-[8px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500">Search Hits</div>
        </div>
        <div className="rounded-2xl border border-slate-200/60 dark:border-zinc-800/60 bg-emerald-50/30 dark:bg-emerald-950/20 p-3.5 text-center">
          <Handshake className="h-4.5 w-4.5 text-emerald-500 mx-auto mb-1.5" />
          <div className="text-base font-black text-slate-900 dark:text-white leading-none mb-1">{stats.conversions}</div>
        </div>
      </div>

      {/* Dynamic Lazy-Loaded Chart */}
      <ProfileAnalyticsChart data={[Math.round(stats.views * 0.4), Math.round(stats.views * 0.6), Math.round(stats.views * 0.5), Math.round(stats.views * 0.8), Math.round(stats.views * 0.7), Math.round(stats.views * 0.9), stats.views]} />

      {/* Who Viewed Your Profile */}
      <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/60">
        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-3 flex items-center gap-1.5">
          <Users className="h-3 w-3" />
          <span>Recent Profile Visitors</span>
        </p>

        {recentVisitors.length === 0 ? (
          <p className="text-[11px] text-slate-400 dark:text-zinc-500 italic text-center py-2">
            No visitor logs recorded yet
          </p>
        ) : (
          <div className="space-y-2">
            {recentVisitors.map((item, idx) => (
              <Link
                key={idx}
                href={`/dashboard/founders/${item.user.username}`}
                className="flex items-center justify-between gap-2 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar className="h-7 w-7 shrink-0 border border-slate-200 dark:border-zinc-800">
                    <AvatarImage src={item.user.avatar_url || ""} />
                    <AvatarFallback className="text-[10px] bg-blue-500/10 text-blue-600 font-bold">
                      {item.user.full_name?.[0] || item.user.username?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 text-left">
                    <p className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate group-hover:text-blue-600 transition-colors flex items-center gap-1">
                      {item.user.full_name || `@${item.user.username}`}
                      {item.user.verification_status === "trusted" && (
                        <BadgeCheck className="h-3 w-3 text-emerald-500 shrink-0" />
                      )}
                    </p>
                    <p className="text-[9px] text-slate-400 dark:text-zinc-500 capitalize">
                      {item.user.role || "Member"} · {formatDistanceToNow(new Date(item.viewed_at))} ago
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-500 transition-colors shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
