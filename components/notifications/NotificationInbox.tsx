"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Bell, CheckCheck, Inbox, Sparkles, TriangleAlert } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { createClient } from "@/lib/supabase/client";
import {
  getNotificationDestination,
  getNotificationMessage,
  isPriorityNotification,
} from "@/lib/notifications/presentation";
import { formatRelativeTime } from "@/lib/utils/helpers";
import { useNotificationStore } from "@/stores/useNotificationStore";
import type { Notification } from "@/types/notification.types";
import { NOTIFICATION_VISUALS } from "./notification-config";

type NotificationFilter = "all" | "priority" | "unread";

const FILTERS: Array<{ id: NotificationFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "priority", label: "Priority" },
  { id: "unread", label: "Unread" },
];

interface NotificationInboxProps {
  initialNotifications: Notification[];
}

export function NotificationInbox({
  initialNotifications,
}: NotificationInboxProps) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const supabase = useMemo(() => createClient(), []);
  const [activeFilter, setActiveFilter] =
    useState<NotificationFilter>("all");
  const [isMarkingAllRead, setIsMarkingAllRead] = useState(false);
  const {
    notifications,
    unreadCount,
    mutationError,
    hydrateNotifications,
    markRead,
    markAllRead,
    clearMutationError,
  } = useNotificationStore();

  useEffect(() => {
    hydrateNotifications(initialNotifications);
  }, [hydrateNotifications, initialNotifications]);

  const sourceNotifications =
    notifications.length > 0 ? notifications : initialNotifications;

  const counts = useMemo(
    () => ({
      all: sourceNotifications.length,
      priority: sourceNotifications.filter(({ type }) =>
        isPriorityNotification(type),
      ).length,
      unread: sourceNotifications.filter(({ read_at }) => !read_at).length,
    }),
    [sourceNotifications],
  );

  const visibleNotifications = useMemo(() => {
    if (activeFilter === "priority") {
      return sourceNotifications.filter(({ type }) =>
        isPriorityNotification(type),
      );
    }
    if (activeFilter === "unread") {
      return sourceNotifications.filter(({ read_at }) => !read_at);
    }
    return sourceNotifications;
  }, [activeFilter, sourceNotifications]);

  async function handleMarkAllRead() {
    setIsMarkingAllRead(true);
    await markAllRead(supabase);
    setIsMarkingAllRead(false);
  }

  function handleNotificationClick(notification: Notification) {
    void markRead(notification.id, supabase);
    router.push(
      getNotificationDestination(notification.type, notification.payload),
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 pb-24 sm:py-8">
      <section className="relative overflow-hidden rounded-3xl border border-blue-500/15 bg-gradient-to-br from-blue-500/[0.06] via-background to-indigo-500/[0.04] p-5 shadow-[0_24px_70px_-46px_rgba(37,99,235,0.8)] sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-blue-700 dark:text-blue-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Signal center
            </div>
            <div>
              <h1 className="font-display text-2xl font-black tracking-tight text-foreground sm:text-4xl">
                Notifications
              </h1>
              <p className="mt-1 text-sm font-medium text-muted-foreground">
                {unreadCount > 0
                  ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"} need your attention.`
                  : "You’re all caught up. Nicely done."}
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={isMarkingAllRead}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-black text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:translate-y-0 disabled:cursor-wait disabled:opacity-60"
            >
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              {isMarkingAllRead ? "Marking as read…" : "Mark all as read"}
            </button>
          )}
        </div>
      </section>

      {mutationError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-4 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-100"
        >
          <div className="flex items-start gap-3">
            <TriangleAlert
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{mutationError}</span>
          </div>
          <button
            type="button"
            onClick={clearMutationError}
            className="shrink-0 text-xs font-black underline underline-offset-4"
          >
            Dismiss
          </button>
        </div>
      )}

      <div
        role="tablist"
        aria-label="Filter notifications"
        className="grid grid-cols-3 gap-1 rounded-2xl border border-border bg-muted/40 p-1.5"
      >
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter.id;
          return (
            <button
              key={filter.id}
              id={`notification-filter-${filter.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="notification-list"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveFilter(filter.id)}
              className={`flex min-h-10 items-center justify-center gap-2 rounded-xl px-3 text-xs font-black transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isActive
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
              }`}
            >
              {filter.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                  isActive ? "bg-blue-500/10 text-blue-700 dark:text-blue-300" : "bg-muted"
                }`}
              >
                {counts[filter.id]}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="notification-list"
        role="tabpanel"
        aria-labelledby={`notification-filter-${activeFilter}`}
        className="space-y-3"
      >
        {visibleNotifications.length > 0 ? (
          visibleNotifications.map((notification, index) => {
            const visual = NOTIFICATION_VISUALS[notification.type];
            const Icon = visual.icon;
            const { actorName, action } = getNotificationMessage(
              notification.type,
              notification.payload,
            );

            return (
              <motion.button
                key={notification.id}
                type="button"
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduceMotion ? 0 : Math.min(index, 8) * 0.035 }}
                onClick={() => handleNotificationClick(notification)}
                aria-label={`${actorName} ${action}`}
                className={`group flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:gap-4 sm:p-5 ${
                  notification.read_at
                    ? "border-border bg-card/70 hover:border-blue-500/25 hover:bg-card"
                    : "border-blue-500/25 bg-blue-500/[0.055] shadow-[0_14px_40px_-32px_rgba(37,99,235,0.7)] hover:border-blue-500/40 hover:bg-blue-500/[0.08]"
                }`}
              >
                <div className="relative mt-0.5 shrink-0">
                  {notification.payload.actor_avatar ? (
                    <Avatar
                      src={notification.payload.actor_avatar}
                      name={actorName}
                      size="sm"
                    />
                  ) : (
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border ${visual.bgClass} ${visual.borderClass}`}
                    >
                      <Icon
                        className={`h-4.5 w-4.5 ${visual.colorClass}`}
                        aria-hidden="true"
                      />
                    </div>
                  )}
                  {notification.payload.actor_avatar && (
                    <div
                      className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-lg border border-background ${visual.bgClass} ${visual.borderClass}`}
                    >
                      <Icon
                        className={`h-2.5 w-2.5 ${visual.colorClass}`}
                        aria-hidden="true"
                      />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[10px] font-black uppercase tracking-[0.14em] text-muted-foreground">
                      {visual.label}
                    </span>
                    {!notification.read_at && (
                      <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-blue-700 dark:text-blue-300">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-medium leading-6 text-muted-foreground">
                    <span className="font-black text-foreground group-hover:text-blue-700 dark:group-hover:text-blue-300">
                      {actorName}
                    </span>{" "}
                    {action}
                  </p>
                  <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80">
                    {formatRelativeTime(notification.created_at)}
                  </p>
                </div>

                {!notification.read_at && (
                  <span
                    className="mt-3 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500 shadow-[0_0_0_4px_rgba(59,130,246,0.12)]"
                    aria-label="Unread"
                  />
                )}
              </motion.button>
            );
          })
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/45 px-6 text-center">
            {activeFilter === "unread" ? (
              <CheckCheck
                className="mb-4 h-11 w-11 text-emerald-500/60"
                aria-hidden="true"
              />
            ) : activeFilter === "priority" ? (
              <Sparkles
                className="mb-4 h-11 w-11 text-amber-500/60"
                aria-hidden="true"
              />
            ) : (
              <Inbox
                className="mb-4 h-11 w-11 text-muted-foreground/50"
                aria-hidden="true"
              />
            )}
            <h2 className="text-sm font-black text-foreground">
              {activeFilter === "unread"
                ? "Nothing unread"
                : activeFilter === "priority"
                  ? "No priority updates"
                  : "Your inbox is quiet"}
            </h2>
            <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
              {activeFilter === "all"
                ? "New connections, messages, opportunities, and match suggestions will appear here."
                : "Try another filter to see the rest of your notification history."}
            </p>
          </div>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visibleNotifications.length} notifications.
      </p>
    </div>
  );
}
