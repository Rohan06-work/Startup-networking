import type { Database, Json } from "@/types/database.types";
import {
  NOTIFICATION_TYPES,
  type Notification,
  type NotificationPayload,
  type NotificationType,
} from "@/types/notification.types";

type NotificationRow =
  Database["public"]["Tables"]["notifications"]["Row"];

const notificationTypeSet = new Set<string>(NOTIFICATION_TYPES);

export function isNotificationType(value: string): value is NotificationType {
  return notificationTypeSet.has(value);
}

function normalizePayload(payload: Json | null): NotificationPayload {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {};
  }

  return payload as NotificationPayload;
}

export function normalizeNotification(
  row: NotificationRow,
): Notification | null {
  if (!isNotificationType(row.type)) return null;

  return {
    id: row.id,
    recipient_id: row.recipient_id,
    type: row.type,
    payload: normalizePayload(row.payload),
    read_at: row.read_at,
    created_at: row.created_at ?? new Date(0).toISOString(),
  };
}
