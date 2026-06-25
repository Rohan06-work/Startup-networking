export const NOTIFICATION_TYPES = [
  "connection_request",
  "connection_accepted",
  "job_application",
  "application_update",
  "new_message",
  "startup_follow",
  "new_post",
  "build_log_update",
  "match_suggestion",
  "event_reminder",
  "product_update",
  "billing_notice",
  "security_notice",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface NotificationPayload extends Record<string, unknown> {
  actor_id?: string;
  actor_name?: string | null;
  actor_username?: string;
  actor_avatar?: string | null;
  role?: string | null;
  thread_id?: string;
  job_id?: string;
  job_title?: string | null;
  startup_name?: string | null;
  excerpt?: string | null;
  title?: string | null;
}

export interface Notification {
  id: string;
  recipient_id: string;
  type: NotificationType;
  payload: NotificationPayload;
  read_at: string | null;
  created_at: string;
}
