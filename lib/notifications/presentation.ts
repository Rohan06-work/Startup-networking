import type {
  NotificationPayload,
  NotificationType,
} from "@/types/notification.types";

const PRIORITY_NOTIFICATION_TYPES = new Set<NotificationType>([
  "connection_request",
  "new_message",
  "application_update",
]);

function readPayloadText(
  payload: NotificationPayload,
  key: keyof NotificationPayload,
): string | undefined {
  const value = payload[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function withContext(prefix: string, context?: string): string {
  return context ? `${prefix} ${context}` : prefix;
}

export function isPriorityNotification(type: NotificationType): boolean {
  return PRIORITY_NOTIFICATION_TYPES.has(type);
}

export function getNotificationDestination(
  type: NotificationType,
  payload: NotificationPayload,
): string {
  const threadId = readPayloadText(payload, "thread_id");
  const jobId = readPayloadText(payload, "job_id");
  const username = readPayloadText(payload, "actor_username");

  if (type === "new_message" && threadId) {
    return `/dashboard/messages/${encodeURIComponent(threadId)}`;
  }

  if (
    (type === "job_application" || type === "application_update") &&
    jobId
  ) {
    return `/dashboard/jobs/${encodeURIComponent(jobId)}`;
  }

  if (type === "new_post") return "/dashboard/feed";
  if (type === "build_log_update") return "/dashboard/build-log";

  if (username) {
    return `/dashboard/founders/${encodeURIComponent(username)}`;
  }

  return "/dashboard/notifications";
}

export function getNotificationMessage(
  type: NotificationType,
  payload: NotificationPayload,
): { actorName: string; action: string } {
  const actorName = readPayloadText(payload, "actor_name") ?? "Someone";
  const jobTitle = readPayloadText(payload, "job_title");
  const startupName = readPayloadText(payload, "startup_name");
  const excerpt = readPayloadText(payload, "excerpt");
  const title = readPayloadText(payload, "title");

  const actionByType: Record<NotificationType, string> = {
    connection_request: "sent you a connection request",
    connection_accepted: "accepted your connection request",
    job_application: withContext(
      "applied to",
      jobTitle ? `your posting “${jobTitle}”` : "one of your job postings",
    ),
    application_update: withContext(
      "updated your application",
      jobTitle ? `for “${jobTitle}”` : undefined,
    ),
    new_message: "sent you a message",
    startup_follow: withContext(
      "followed",
      startupName ? `your startup ${startupName}` : "your startup",
    ),
    new_post: withContext(
      "published a new post",
      excerpt ? `“${excerpt}”` : undefined,
    ),
    build_log_update: withContext(
      "published a build update",
      title ? `“${title}”` : undefined,
    ),
    match_suggestion: "could be a strong synergy partner for you",
    event_reminder: withContext("sent an event reminder", title),
    product_update: withContext("shared a product update", title),
    billing_notice: title || "sent a billing notice",
    security_notice: title || "sent a security notice",
  };

  return { actorName, action: actionByType[type] };
}
