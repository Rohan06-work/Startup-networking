import type { Metadata } from "next";
import Link from "next/link";
import { Bell, UserPlus, Briefcase, MessageSquare, Rocket, CheckCheck, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/shared/Avatar";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatRelativeTime } from "@/lib/utils/helpers";
import { MarkAllReadButton } from "./mark-read-button";

export const metadata: Metadata = { title: "Notifications | StartupSync" };

const TYPE_CONFIG: Record<string, { icon: typeof Bell; colorClass: string; bgClass: string; borderClass: string }> = {
  connection_request: { icon: UserPlus, colorClass: "text-blue-400", bgClass: "bg-blue-500/10", borderClass: "border-blue-500/25" },
  connection_accepted: { icon: CheckCheck, colorClass: "text-emerald-400", bgClass: "bg-emerald-500/10", borderClass: "border-emerald-500/25" },
  job_application: { icon: Briefcase, colorClass: "text-violet-400", bgClass: "bg-violet-500/10", borderClass: "border-violet-500/25" },
  application_update: { icon: Briefcase, colorClass: "text-indigo-400", bgClass: "bg-indigo-500/10", borderClass: "border-indigo-500/25" },
  new_message: { icon: MessageSquare, colorClass: "text-amber-400", bgClass: "bg-amber-500/10", borderClass: "border-amber-500/25" },
  startup_follow: { icon: Rocket, colorClass: "text-rose-400", bgClass: "bg-rose-500/10", borderClass: "border-rose-500/25" },
  new_post: { icon: MessageSquare, colorClass: "text-blue-400", bgClass: "bg-blue-500/10", borderClass: "border-blue-500/25" },
  build_log_update: { icon: Rocket, colorClass: "text-indigo-400", bgClass: "bg-indigo-500/10", borderClass: "border-indigo-500/25" },
  match_suggestion: { icon: Sparkles, colorClass: "text-amber-400", bgClass: "bg-amber-500/10", borderClass: "border-amber-500/25" },
};

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: notifications, error } = await (supabase as any)
    .from("notifications")
    .select("*")
    .eq("recipient_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const items = notifications ?? [];
  const unreadCount = items.filter((n: any) => !n.read_at).length;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-6 pb-20 text-left">
      {/* Header Panel - Signal Center styled */}
      <div className="relative overflow-hidden rounded-2xl border border-blue-500/15 dark:border-blue-500/25 bg-gradient-to-br from-blue-500/[0.02] via-transparent to-indigo-500/[0.02] dark:from-blue-950/[0.04] dark:to-indigo-950/[0.02] p-6 sm:p-8 backdrop-blur-xl shadow-[0_20px_50px_-32px_rgba(37,99,235,0.12)]">
        <div className="pointer-events-none absolute -right-[20%] -top-[40%] h-[200px] w-[200px] rounded-full bg-blue-500/5 blur-[80px]" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              <Sparkles className="h-3 w-3 signal-pulse text-blue-500" /> Inbox Hub
            </div>
            <h1 className="font-display text-gradient text-2xl font-black tracking-tight sm:text-3xl">
              Notifications
            </h1>
            <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
              {unreadCount > 0 ? `You have ${unreadCount} unread update${unreadCount > 1 ? "s" : ""}.` : "You are completely up to date!"}
            </p>
          </div>
          {unreadCount > 0 && (
            <div className="shrink-0">
              <MarkAllReadButton />
            </div>
          )}
        </div>
      </div>

      {/* Notifications List Container */}
      <div className="space-y-3">
        {items.length > 0 ? (
          items.map((n: any) => {
            const config = TYPE_CONFIG[n.type] ?? { icon: Bell, colorClass: "text-slate-500 dark:text-zinc-400", bgClass: "bg-slate-500/10", borderClass: "border-slate-500/20" };
            const Icon = config.icon;
            const payload = n.payload as any;
            
            // Fixed dashboard router nested paths
            const href = n.type === "new_message" && payload?.thread_id
              ? `/dashboard/messages/${payload.thread_id}`
              : (n.type.includes("job") || n.type.includes("application")) && payload?.job_id
              ? `/dashboard/jobs/${payload.job_id}`
              : n.type === "new_post"
              ? `/dashboard/feed`
              : n.type === "build_log_update"
              ? `/dashboard/build-log`
              : payload?.actor_username 
              ? `/dashboard/founders/${payload.actor_username}` 
              : "/dashboard/notifications";

            return (
              <Link 
                key={n.id} 
                href={href} 
                className={`group flex items-start gap-4 rounded-2xl border p-5 transition-all duration-300 backdrop-blur-xl ${
                  !n.read_at 
                    ? "bg-blue-500/[0.03] dark:bg-blue-500/[0.05] border-blue-500/20 shadow-md shadow-blue-500/5 hover:border-blue-500/40 hover:bg-blue-500/[0.06] dark:hover:bg-blue-500/[0.08]" 
                    : "bg-white/85 dark:bg-zinc-950/45 border-zinc-200 dark:border-zinc-800/80 hover:border-blue-500/20 dark:hover:border-blue-500/35 hover:bg-white dark:hover:bg-zinc-900/60 shadow-[0_8px_30px_rgba(0,0,0,0.02)]"
                }`}
              >
                {/* Left: Avatar or Icon */}
                <div className="relative shrink-0">
                  {payload?.actor_avatar ? (
                    <Avatar src={payload.actor_avatar} name={payload.actor_name} size="sm" />
                  ) : (
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${config.bgClass} ${config.borderClass}`}>
                      <Icon className={`h-4.5 w-4.5 ${config.colorClass}`} />
                    </div>
                  )}
                  {/* Miniature indicator overlay badge for type */}
                  {payload?.actor_avatar && (
                    <div className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-lg border border-white dark:border-zinc-950 ${config.bgClass} ${config.borderClass} shadow-sm`}>
                      <Icon className={`h-2.5 w-2.5 ${config.colorClass}`} />
                    </div>
                  )}
                </div>

                {/* Middle: Content */}
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-sm font-semibold leading-relaxed text-slate-800 dark:text-zinc-200 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                    <span className="font-extrabold text-slate-950 dark:text-white hover:underline decoration-blue-500/50">{payload?.actor_name ?? "Someone"}</span>{" "}
                    <span className="text-slate-600 dark:text-zinc-300 font-medium">
                      {n.type === "connection_request" && "sent you a connection request"}
                      {n.type === "connection_accepted" && "accepted your connection"}
                      {n.type === "job_application" && `applied to your posting ${payload?.job_title}`}
                      {n.type === "application_update" && `updated your application state for ${payload?.job_title}`}
                      {n.type === "new_message" && "sent you a message in your thread"}
                      {n.type === "startup_follow" && `followed your startup page ${payload?.startup_name}`}
                      {n.type === "new_post" && `published a new post: "${payload?.excerpt}"`}
                      {n.type === "build_log_update" && `published a new build log: "${payload?.title}"`}
                      {n.type === "match_suggestion" && `is suggested as a synergy partner for you! Click to connect.`}
                    </span>
                  </p>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-muted-foreground">
                      {formatRelativeTime(n.created_at)}
                    </span>
                    {!n.read_at && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2 py-0.5 text-[9px] font-bold text-blue-600 dark:text-blue-400 border border-blue-500/20">
                        New
                      </span>
                    )}
                  </div>
                </div>

                {/* Right: Unread Dot Indicator */}
                {!n.read_at && (
                  <div className="mt-2.5 shrink-0 flex h-2.5 w-2.5 rounded-full bg-blue-500 shadow-md shadow-blue-500/50" />
                )}
              </Link>
            );
          })
        ) : error ? (
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-8 text-center backdrop-blur-md">
            <Bell className="mx-auto h-10 w-10 text-amber-600 dark:text-amber-400 mb-4" />
            <h4 className="text-sm font-bold text-foreground mb-1">Notifications could not load</h4>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              {error.message}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-white/60 dark:bg-zinc-950/20 p-16 text-center backdrop-blur-md shadow-sm">
            <Bell className="mx-auto h-12 w-12 text-muted-foreground opacity-40 mb-4" />
            <h4 className="text-sm font-bold text-foreground mb-1">All Caught Up!</h4>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              You don&apos;t have any notifications right now. Check back later for connections, messages, and job applications.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
