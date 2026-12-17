"use client";

import { useEffect, useState } from "react";
import { X, Heart, Eye, Repeat2, BadgeCheck, UserPlus, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import Link from "next/link";
import { getPostEngagementAction } from "@/lib/actions/post-analytics.actions";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils/helpers";

interface PostEngagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  initialTab?: "likers" | "viewers" | "reposters";
}

export function PostEngagementModal({
  isOpen,
  onClose,
  postId,
  initialTab = "likers",
}: PostEngagementModalProps) {
  const [activeTab, setActiveTab] = useState<"likers" | "viewers" | "reposters">(initialTab);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    viewsCount: number;
    likers: Array<{ user: any; liked_at: string }>;
    reposters: Array<{ user: any; reposted_at: string }>;
    viewers: Array<{ user: any; viewed_at: string }>;
  }>({
    viewsCount: 0,
    likers: [],
    reposters: [],
    viewers: [],
  });

  useEffect(() => {
    if (!isOpen || !postId) return;
    setLoading(true);
    getPostEngagementAction(postId)
      .then((res) => {
        setData(res as any);
      })
      .finally(() => setLoading(false));
  }, [isOpen, postId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 dark:border-zinc-800 bg-white/95 dark:bg-background/80 backdrop-blur-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-border/60 px-6 py-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Post Engagement</h3>
            <p className="text-xs text-muted-foreground dark:text-zinc-500 mt-0.5">
              {data.viewsCount.toLocaleString()} total impressions
            </p>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-600 dark:hover:text-zinc-300 transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 gap-1 p-2 bg-slate-100/60 dark:bg-card/50 border-b border-slate-200/60 dark:border-border/60">
          <button
            onClick={() => setActiveTab("likers")}
            className={cn(
              "flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all",
              activeTab === "likers"
                ? "bg-white dark:bg-zinc-800 text-rose-600 dark:text-rose-400 shadow-sm"
                : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-foreground"
            )}
          >
            <Heart className="h-3.5 w-3.5 fill-rose-500/20" />
            <span>Liked ({data.likers.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("viewers")}
            className={cn(
              "flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all",
              activeTab === "viewers"
                ? "bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-foreground"
            )}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Viewers ({data.viewers.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("reposters")}
            className={cn(
              "flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all",
              activeTab === "reposters"
                ? "bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-foreground"
            )}
          >
            <Repeat2 className="h-3.5 w-3.5" />
            <span>Reposted ({data.reposters.length})</span>
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="py-12 text-center text-muted-foreground dark:text-zinc-500 flex flex-col items-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
              <span className="text-xs font-medium">Loading engagement...</span>
            </div>
          ) : (
            <>
              {activeTab === "likers" && (
                data.likers.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground dark:text-zinc-500">No likes on this post yet</p>
                ) : (
                  data.likers.map((item, idx) => (
                    <UserRow key={idx} user={item.user} timestamp={item.liked_at} label="Liked" />
                  ))
                )
              )}

              {activeTab === "viewers" && (
                data.viewers.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground dark:text-zinc-500">No recorded viewers yet</p>
                ) : (
                  data.viewers.map((item, idx) => (
                    <UserRow key={idx} user={item.user} timestamp={item.viewed_at} label="Viewed" />
                  ))
                )
              )}

              {activeTab === "reposters" && (
                data.reposters.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground dark:text-zinc-500">No reposts on this post yet</p>
                ) : (
                  data.reposters.map((item, idx) => (
                    <UserRow key={idx} user={item.user} timestamp={item.reposted_at} label="Reposted" />
                  ))
                )
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function UserRow({ user, timestamp, label }: { user: any; timestamp: string; label: string }) {
  if (!user) return null;

  return (
    <div className="flex items-center justify-between gap-3 p-2.5 rounded-2xl border border-slate-200/50 dark:border-border/60 bg-slate-50/50 dark:bg-card/30 hover:bg-slate-100/60 dark:hover:bg-card/80 dark:bg-card/70 transition-all">
      <Link href={`/dashboard/founders/${user.username}`} className="flex items-center gap-3 min-w-0 flex-1">
        <Avatar className="h-10 w-10 border border-slate-200 dark:border-zinc-800 shrink-0">
          <AvatarImage src={user.avatar_url || ""} />
          <AvatarFallback className="bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold text-xs">
            {user.full_name?.[0] || user.username?.[0]}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 text-left">
          <p className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate flex items-center gap-1">
            {user.full_name || `@${user.username}`}
            {user.verification_status === "trusted" && (
              <BadgeCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            )}
          </p>
          <p className="text-[10px] text-muted-foreground dark:text-zinc-500 capitalize">
            {user.role || "Member"} · {formatDistanceToNow(new Date(timestamp))} ago
          </p>
        </div>
      </Link>
      <Link
        href={`/dashboard/founders/${user.username}`}
        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 border border-blue-200/50 dark:border-blue-800/50 transition-all shrink-0"
      >
        View Profile
      </Link>
    </div>
  );
}
