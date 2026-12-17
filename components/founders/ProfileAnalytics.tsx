"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { TrendingUp, Eye, Users, ArrowUpRight, BadgeCheck, CalendarDays } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

const ProfileAnalyticsChart = dynamic(
  () => import("./ProfileAnalyticsChart"),
  {
    ssr: false,
    loading: () => (
      <div className="h-28 w-full rounded-2xl animate-pulse bg-muted/60 border border-border" />
    ),
  }
);

interface ProfileAnalyticsProps {
  userId: string;
}

export function ProfileAnalytics({ userId }: ProfileAnalyticsProps) {
  const [stats, setStats] = useState({
    views: 0,
    uniqueVisitors: 0,
    viewsToday: 0,
  });
  const [dailySeries, setDailySeries] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [recentVisitors, setRecentVisitors] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    const fetchAnalytics = async () => {
      const now = new Date();
      const startOfWindow = new Date(now);
      startOfWindow.setUTCHours(0, 0, 0, 0);
      startOfWindow.setUTCDate(startOfWindow.getUTCDate() - 6);

      const [{ count: viewsCount }, { data: recentWindowRows }, { data: viewsData }] =
        await Promise.all([
          (supabase as any)
            .from("profile_views")
            .select("id", { count: "exact", head: true })
            .eq("profile_id", userId),
          (supabase as any)
            .from("profile_views")
            .select("viewer_id, viewed_at")
            .eq("profile_id", userId)
            .gte("viewed_at", startOfWindow.toISOString()),
          (supabase as any)
            .from("profile_views")
            .select(`
              viewer_id,
              viewed_at,
              profiles:viewer_id (id, username, full_name, avatar_url, role, verification_status)
            `)
            .eq("profile_id", userId)
            .not("viewer_id", "is", null)
            .order("viewed_at", { ascending: false })
            .limit(5),
        ]);

      const buckets = [0, 0, 0, 0, 0, 0, 0];
      const uniqueViewerIds = new Set<string>();
      const windowMs = startOfWindow.getTime();

      for (const row of recentWindowRows || []) {
        if (row.viewer_id) uniqueViewerIds.add(row.viewer_id);
        const ts = new Date(row.viewed_at).getTime();
        if (!Number.isFinite(ts)) continue;
        const dayIndex = Math.floor((ts - windowMs) / (24 * 60 * 60 * 1000));
        if (dayIndex >= 0 && dayIndex < 7) {
          buckets[dayIndex] += 1;
        }
      }

      setStats({
        views: viewsCount || 0,
        uniqueVisitors: uniqueViewerIds.size,
        viewsToday: buckets[6] || 0,
      });
      setDailySeries(buckets);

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

    void fetchAnalytics();
  }, [userId, supabase]);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 text-left space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <span>Profile Analytics &amp; Reach</span>
        </h3>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Real telemetry
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-background/60 p-3.5 text-center">
          <Eye className="h-4 w-4 text-blue-500 mx-auto mb-1.5" />
          <div className="text-base font-bold tabular-nums text-foreground leading-none mb-1">{stats.views}</div>
          <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Total Views</div>
        </div>
        <div className="rounded-xl border border-border bg-background/60 p-3.5 text-center">
          <Users className="h-4 w-4 text-muted-foreground mx-auto mb-1.5" />
          <div className="text-base font-bold tabular-nums text-foreground leading-none mb-1">{stats.uniqueVisitors}</div>
          <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Unique (7d)</div>
        </div>
        <div className="rounded-xl border border-border bg-background/60 p-3.5 text-center">
          <CalendarDays className="h-4 w-4 text-emerald-500 mx-auto mb-1.5" />
          <div className="text-base font-bold tabular-nums text-foreground leading-none mb-1">{stats.viewsToday}</div>
          <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Today</div>
        </div>
      </div>

      <ProfileAnalyticsChart data={dailySeries} />

      <div className="pt-2 border-t border-border">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
          <Users className="h-3 w-3" />
          <span>Recent Profile Visitors</span>
        </p>

        {recentVisitors.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-2">
            No visitor logs recorded yet
          </p>
        ) : (
          <div className="space-y-1.5">
            {recentVisitors.map((item, idx) => (
              <Link
                key={idx}
                href={`/dashboard/founders/${item.user.username}`}
                className="flex items-center justify-between gap-2 p-2 rounded-xl hover:bg-muted/60 transition-colors group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar className="h-7 w-7 shrink-0 border border-border">
                    <AvatarImage src={item.user.avatar_url || ""} />
                    <AvatarFallback className="text-[10px] bg-muted text-foreground font-bold">
                      {item.user.full_name?.[0] || item.user.username?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 text-left">
                    <p className="text-xs font-semibold text-foreground truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center gap-1">
                      {item.user.full_name || `@${item.user.username}`}
                      {item.user.verification_status === "trusted" && (
                        <BadgeCheck className="h-3 w-3 text-emerald-500 shrink-0" />
                      )}
                    </p>
                    <p className="text-[10px] text-muted-foreground capitalize">
                      {item.user.role || "Member"} · {formatDistanceToNow(new Date(item.viewed_at))} ago
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
