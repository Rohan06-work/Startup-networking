import { z } from "zod";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import type { Database, Json } from "@/types/database.types";
import {
  NOTIFICATION_TYPES,
  type NotificationPayload,
  type NotificationType,
} from "@/types/notification.types";
import {
  shouldDeliverNotification,
  type NotificationPreferenceMap,
} from "@/lib/launch/policies";
import type { NotificationCategory } from "@/lib/launch/types";

const MAX_NOTIFICATION_BATCH_SIZE = 100;
const MAX_PAYLOAD_BYTES = 16 * 1024;
const MATCH_SUGGESTION_COOLDOWN_HOURS = 12;
const MINIMUM_MATCH_SCORE = 75;

type NotificationInsert =
  Database["public"]["Tables"]["notifications"]["Insert"];

export interface CreateNotificationInput {
  recipient_id: string;
  type: NotificationType;
  payload?: NotificationPayload;
}

export type MatchSuggestionResult =
  | "created"
  | "skipped_recent"
  | "skipped_no_match"
  | "skipped_unauthenticated"
  | "failed";

interface MatchProfile {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  role: string | null;
}

interface MatchRecommendationRow {
  target_profile_id: string | null;
  target_profile: MatchProfile | MatchProfile[] | null;
}

const notificationInputSchema = z
  .object({
    recipient_id: z.string().uuid(),
    type: z.enum(NOTIFICATION_TYPES),
    payload: z.record(z.unknown()).default({}),
  })
  .strict();

function prepareNotification(
  input: CreateNotificationInput,
): NotificationInsert | null {
  const parsed = notificationInputSchema.safeParse(input);
  if (!parsed.success) {
    console.error("prepareNotification Zod validation failed:", parsed.error.format(), "for input:", input);
    return null;
  }

  // Sanitize payload: strip large base64 image data URIs to avoid exceeding payload size limits
  const sanitizedPayload = { ...parsed.data.payload };
  for (const key of Object.keys(sanitizedPayload)) {
    const value = sanitizedPayload[key];
    if (typeof value === "string" && value.startsWith("data:image/")) {
      sanitizedPayload[key] = null;
    }
  }

  try {
    const serializedPayload = JSON.stringify(sanitizedPayload);
    if (Buffer.byteLength(serializedPayload, "utf8") > MAX_PAYLOAD_BYTES) {
      console.error("prepareNotification payload exceeded size limit:", serializedPayload);
      return null;
    }

    // Round-tripping removes undefined values and guarantees Postgres receives JSON.
    const payload = JSON.parse(serializedPayload) as Json;
    return {
      recipient_id: parsed.data.recipient_id,
      type: parsed.data.type,
      payload,
    };
  } catch {
    return null;
  }
}

function getMatchProfile(
  recommendation: MatchRecommendationRow,
): MatchProfile | null {
  if (Array.isArray(recommendation.target_profile)) {
    return recommendation.target_profile[0] ?? null;
  }
  return recommendation.target_profile;
}

const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferenceMap = {
  messages: true,
  connections: true,
  jobs: true,
  events: true,
  matches: true,
  product_updates: true,
};

export function notificationCategoryForType(
  type: NotificationType,
): NotificationCategory {
  if (type === "new_message") return "messages";
  if (type === "connection_request" || type === "connection_accepted") {
    return "connections";
  }
  if (type === "job_application" || type === "application_update") return "jobs";
  if (type === "event_reminder") return "events";
  if (type === "match_suggestion") return "matches";
  if (type === "billing_notice") return "billing";
  if (type === "security_notice") return "security";
  return "product_updates";
}

async function recipientAllowsNotification(
  adminSupabase: Awaited<ReturnType<typeof createAdminClient>>,
  notification: NotificationInsert,
) {
  const category = notificationCategoryForType(
    notification.type as NotificationType,
  );
  if (category === "billing" || category === "security" || category === "account") {
    return true;
  }

  try {
    const preferenceQuery = (adminSupabase as any)
      .from("notification_preferences")
      .select("messages, connections, jobs, events, matches, product_updates")
      .eq("profile_id", notification.recipient_id)
      .maybeSingle();
    const { data, error } = await preferenceQuery;
    if (error || !data) return true;
    return shouldDeliverNotification(category, {
      ...DEFAULT_NOTIFICATION_PREFERENCES,
      ...data,
    });
  } catch {
    // Existing accounts have permissive defaults until a preference row exists.
    return true;
  }
}

export async function createNotification(
  notification: CreateNotificationInput,
): Promise<string | null> {
  const preparedNotification = prepareNotification(notification);
  if (!preparedNotification) return "Invalid notification data";

  const adminSupabase = await createAdminClient();
  if (!(await recipientAllowsNotification(adminSupabase, preparedNotification))) {
    return null;
  }
  const { error } = await adminSupabase
    .from("notifications")
    .insert(preparedNotification);

  if (error) {
    console.error("Notification insert failed", {
      code: error.code,
      recipientId: preparedNotification.recipient_id,
      type: preparedNotification.type,
    });
    return "Unable to create notification";
  }

  return null;
}

export async function createNotifications(
  notifications: CreateNotificationInput[],
): Promise<string | null> {
  if (notifications.length === 0) return null;
  if (notifications.length > MAX_NOTIFICATION_BATCH_SIZE) {
    return `A notification batch cannot exceed ${MAX_NOTIFICATION_BATCH_SIZE} items`;
  }

  // Validation is O(n); the database write remains a single bulk insert.
  const preparedNotifications = notifications.map(prepareNotification);
  if (preparedNotifications.some((notification) => notification === null)) {
    return "Invalid notification data";
  }

  const adminSupabase = await createAdminClient();
  const allowedNotifications = (
    await Promise.all(
      (preparedNotifications as NotificationInsert[]).map(async (notification) =>
        (await recipientAllowsNotification(adminSupabase, notification))
          ? notification
          : null,
      ),
    )
  ).filter((notification): notification is NotificationInsert => notification !== null);
  if (allowedNotifications.length === 0) return null;
  const { error } = await adminSupabase
    .from("notifications")
    .insert(allowedNotifications);

  if (error) {
    console.error("Notification batch insert failed", {
      code: error.code,
      count: preparedNotifications.length,
    });
    return "Unable to create notifications";
  }

  return null;
}

export async function generateMatchSuggestionNotification(): Promise<MatchSuggestionResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return "skipped_unauthenticated";

    const cooldownStart = new Date(
      Date.now() - MATCH_SUGGESTION_COOLDOWN_HOURS * 60 * 60 * 1000,
    ).toISOString();

    const { count: recentSuggestions, error: recentSuggestionError } =
      await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("recipient_id", user.id)
        .eq("type", "match_suggestion")
        .gte("created_at", cooldownStart);

    if (recentSuggestionError) {
      console.error("Match suggestion cooldown query failed", {
        code: recentSuggestionError.code,
        userId: user.id,
      });
      return "failed";
    }

    if ((recentSuggestions ?? 0) > 0) return "skipped_recent";

    const { data, error: recommendationError } = await supabase
      .from("match_recommendations")
      .select(`
        target_profile_id,
        target_profile:profiles!match_recommendations_target_profile_id_fkey(
          id,
          full_name,
          username,
          avatar_url,
          role
        )
      `)
      .eq("profile_id", user.id)
      .eq("status", "pending")
      .gte("score", MINIMUM_MATCH_SCORE)
      .not("target_profile_id", "is", null)
      .order("score", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (recommendationError) {
      console.error("Match suggestion recommendation query failed", {
        code: recommendationError.code,
        userId: user.id,
      });
      return "failed";
    }

    const recommendation = data as MatchRecommendationRow | null;
    const target = recommendation ? getMatchProfile(recommendation) : null;
    if (!recommendation?.target_profile_id || !target) {
      return "skipped_no_match";
    }

    const notificationError = await createNotification({
      recipient_id: user.id,
      type: "match_suggestion",
      payload: {
        actor_id: target.id,
        actor_name:
          target.full_name?.trim() ||
          (target.username ? `@${target.username}` : "Recommended founder"),
        actor_username: target.username ?? undefined,
        actor_avatar: target.avatar_url,
        role: target.role,
      },
    });

    return notificationError ? "failed" : "created";
  } catch (error) {
    console.error("Failed to generate match suggestion notification", error);
    return "failed";
  }
}
