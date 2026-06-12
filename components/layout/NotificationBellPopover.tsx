"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, UserPlus, Briefcase, MessageSquare, Rocket, CheckCheck, Inbox, Check } from "lucide-react";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { Avatar } from "@/components/shared/Avatar";
import { createClient } from "@/lib/supabase/client";
import { formatRelativeTime } from "@/lib/utils/helpers";

const TYPE_CONFIG: Record<
  string,
  { icon: typeof Bell; colorClass: string; bgClass: string; borderClass: string }
> = {
  connection_request: { icon: UserPlus, colorClass: "text-blue-500 dark:text-blue-400", bgClass: "bg-blue-500/10", borderClass: "border-blue-500/20" },
  connection_accepted: { icon: CheckCheck, colorClass: "text-emerald-500 dark:text-emerald-400", bgClass: "bg-emerald-500/10", borderClass: "border-emerald-500/20" },
  job_application: { icon: Briefcase, colorClass: "text-violet-500 dark:text-violet-400", bgClass: "bg-violet-500/10", borderClass: "border-violet-500/20" },
  application_update: { icon: Briefcase, colorClass: "text-indigo-500 dark:text-indigo-400", bgClass: "bg-indigo-500/10", borderClass: "border-indigo-500/20" },
  new_message: { icon: MessageSquare, colorClass: "text-amber-500 dark:text-amber-400", bgClass: "bg-amber-500/10", borderClass: "border-amber-500/20" },
  startup_follow: { icon: Rocket, colorClass: "text-rose-500 dark:text-rose-400", bgClass: "bg-rose-500/10", borderClass: "border-rose-500/20" },
};

const PRIORITY_TYPES = ["connection_request", "new_message", "application_update"];

interface NotificationBellPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

export function NotificationBellPopover({ isOpen, onClose, triggerRef }: NotificationBellPopoverProps) {
  const { notifications, unreadCount, markRead, markAllRead } = useNotificationStore();
  const [activeTab, setActiveTab] = useState<"priority" | "general">("priority");
  const popoverRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose, triggerRef]);

  // Separate notifications by priority
  const priorityList = notifications.filter((n) => PRIORITY_TYPES.includes(n.type));
  const generalList = notifications.filter((n) => !PRIORITY_TYPES.includes(n.type));

  const unreadPriority = priorityList.filter((n) => !n.read_at).length;
  const unreadGeneral = generalList.filter((n) => !n.read_at).length;

  const currentList = activeTab === "priority" ? priorityList : generalList;

  const handleMarkAllRead = async () => {
    await markAllRead(supabase);
  };

  const handleItemClick = async (n: any) => {
    onClose();
    await markRead(n.id, supabase);

    const payload = n.payload || {};
    const href =
      n.type === "new_message" && payload?.thread_id
        ? `/dashboard/messages/${payload.thread_id}`
        : (n.type.includes("job") || n.type.includes("application")) && payload?.job_id
        ? `/dashboard/jobs/${payload.job_id}`
        : payload?.actor_username
        ? `/dashboard/founders/${payload.actor_username}`
        : "/dashboard/notifications";

    router.push(href);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={popoverRef}
          initial={{ opacity: 0, y: 15, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 15, scale: 0.95, transition: { duration: 0.15 } }}
          className="absolute right-0 top-14 z-40 w-96 overflow-hidden rounded-2xl border border-border bg-card/90 shadow-[0_24px_50px_-16px_rgba(0,0,0,0.25)] backdrop-blur-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border/80 px-4 py-3 bg-muted/40">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-foreground">Notifications</span>
              {unreadCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-black text-white">
                  {unreadCount}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="flex items-center gap-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline transition-colors"
              >
                <Check className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>

          {/* Tabs Switcher */}
          <div className="flex border-b border-border/80 bg-muted/20 px-2 py-1.5">
            <button
              onClick={() => setActiveTab("priority")}
              className={`flex-1 relative flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition-all ${
                activeTab === "priority"
                  ? "bg-background text-foreground shadow-sm border border-border/60"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Priority
              {unreadPriority > 0 && (
                <span className="h-2 w-2 rounded-full bg-blue-600" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("general")}
              className={`flex-1 relative flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition-all ${
                activeTab === "general"
                  ? "bg-background text-foreground shadow-sm border border-border/60"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              General
              {unreadGeneral > 0 && (
                <span className="h-2 w-2 rounded-full bg-slate-500" />
              )}
            </button>
          </div>

          {/* List Area */}
          <div className="max-h-[320px] overflow-y-auto divide-y divide-border/60">
            {currentList.length > 0 ? (
              currentList.slice(0, 10).map((n) => {
                const config = TYPE_CONFIG[n.type] ?? {
                  icon: Bell,
                  colorClass: "text-slate-500 dark:text-zinc-400",
                  bgClass: "bg-slate-500/10",
                  borderClass: "border-slate-500/20",
                };
                const Icon = config.icon;
                const payload = n.payload || {};

                return (
                  <div
                    key={n.id}
                    onClick={() => handleItemClick(n)}
                    className={`group flex items-start gap-3 px-4 py-3.5 hover:bg-muted/40 cursor-pointer transition-colors text-left ${
                      !n.read_at ? "bg-blue-500/[0.02] dark:bg-blue-500/[0.03]" : ""
                    }`}
                  >
                    <div className="relative shrink-0 mt-0.5">
                      {payload?.actor_avatar ? (
                        <Avatar src={payload.actor_avatar} name={payload.actor_name} size="sm" />
                      ) : (
                        <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${config.bgClass} ${config.borderClass}`}>
                          <Icon className={`h-4.5 w-4.5 ${config.colorClass}`} />
                        </div>
                      )}
                      {payload?.actor_avatar && (
                        <div className={`absolute -bottom-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-lg border border-white dark:border-zinc-950 ${config.bgClass} ${config.borderClass} shadow-sm`}>
                          <Icon className={`h-2.5 w-2.5 ${config.colorClass}`} />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold leading-relaxed text-slate-800 dark:text-zinc-200">
                        <span className="font-extrabold text-slate-950 dark:text-white group-hover:underline">
                          {payload?.actor_name || "Someone"}
                        </span>{" "}
                        <span className="text-slate-600 dark:text-zinc-300 font-medium">
                          {n.type === "connection_request" && "sent a connection request"}
                          {n.type === "connection_accepted" && "accepted your connection"}
                          {n.type === "job_application" && `applied to ${payload?.job_title}`}
                          {n.type === "application_update" && `updated application status for ${payload?.job_title}`}
                          {n.type === "new_message" && "sent you a message"}
                          {n.type === "startup_follow" && `followed your startup ${payload?.startup_name}`}
                        </span>
                      </p>
                      <p className="mt-1 text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
                        {formatRelativeTime(n.created_at)}
                      </p>
                    </div>

                    {!n.read_at && (
                      <div className="mt-2 shrink-0 h-2 w-2 rounded-full bg-blue-500" />
                    )}
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <Inbox className="h-8 w-8 text-muted-foreground opacity-30 mb-2" />
                <p className="text-xs font-semibold text-muted-foreground">No updates here yet</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <Link
            href="/dashboard/notifications"
            onClick={onClose}
            className="flex items-center justify-center border-t border-border/80 bg-muted/40 px-4 py-2.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-muted/80 transition-colors"
          >
            View all in Inbox
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
