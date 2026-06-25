"use server";

import { z } from "zod";
import { createAdminClient, createClient } from "@/lib/supabase/server";

const eventNames = [
  "onboarding_started",
  "onboarding_completed",
  "search_performed",
  "profile_viewed",
  "connection_requested",
  "connection_accepted",
  "application_submitted",
  "message_replied",
  "subscription_started",
  "subscription_cancelled",
] as const;

const analyticsSchema = z.object({
  profileId: z.string().uuid().nullable(),
  eventName: z.enum(eventNames),
  properties: z.record(z.unknown()).default({}),
  sessionId: z.string().max(120).optional(),
});

export async function recordProductEvent(
  profileId: string | null,
  eventName: (typeof eventNames)[number],
  properties: Record<string, unknown> = {},
  sessionId?: string,
) {
  const parsed = analyticsSchema.safeParse({
    profileId,
    eventName,
    properties,
    sessionId,
  });
  if (!parsed.success) return;

  const admin = (await createAdminClient()) as any;
  const { error } = await admin.from("product_analytics").insert({
    profile_id: parsed.data.profileId,
    event_name: parsed.data.eventName,
    properties: parsed.data.properties,
    session_id: parsed.data.sessionId || null,
  });
  if (error) {
    console.error("Analytics event insert failed", {
      code: error.code,
      eventName: parsed.data.eventName,
    });
  }
}

export async function trackProfileView(targetProfileId: string) {
  const target = z.string().uuid().safeParse(targetProfileId);
  if (!target.success) return;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user?.id === target.data) return;
  await recordProductEvent(user?.id ?? null, "profile_viewed", {
    target_profile_id: target.data,
  });
}
