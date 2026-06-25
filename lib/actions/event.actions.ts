"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { eventSchema } from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { syncAchievements } from "@/lib/actions/achievement.actions";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export async function createEvent(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required" };

  const limit = await checkRateLimit(`event-create:${user.id}`, 10, 86_400);
  if (!limit.success) return { error: limit.error };

  const parsed = eventSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    event_type: formData.get("event_type"),
    format: formData.get("format"),
    location: formData.get("location"),
    meeting_url: formData.get("meeting_url"),
    visibility: formData.get("visibility"),
    capacity: formData.get("capacity") || undefined,
    starts_at: formData.get("starts_at"),
    ends_at: formData.get("ends_at"),
    status: formData.get("status") || "published",
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };

  const value = parsed.data;
  const { error } = await (supabase as any).from("events").insert({
    organizer_id: user.id,
    title: value.title,
    slug: `${slugify(value.title)}-${crypto.randomUUID().slice(0, 8)}`,
    description: value.description || null,
    event_type: value.event_type,
    format: value.format,
    location: value.location || null,
    meeting_url: value.meeting_url || null,
    visibility: value.visibility,
    capacity: value.capacity || null,
    starts_at: value.starts_at.toISOString(),
    ends_at: value.ends_at.toISOString(),
    status: value.status,
  });
  if (error) return { error: "Unable to publish event" };

  revalidatePath("/dashboard/events");
  return { success: true };
}

export async function rsvpEvent(
  eventId: string,
  attendeeVisibility: "public" | "members" | "private" = "members",
) {
  const parsed = z.object({
    eventId: z.string().uuid(),
    attendeeVisibility: z.enum(["public", "members", "private"]),
  }).safeParse({ eventId, attendeeVisibility });
  if (!parsed.success) return { error: "Invalid RSVP" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required" };

  const { data: event } = await (supabase as any)
    .from("events")
    .select("id, capacity, status")
    .eq("id", parsed.data.eventId)
    .single();
  if (!event || event.status !== "published") {
    return { error: "Event is not accepting RSVPs" };
  }

  const { count } = await (supabase as any)
    .from("event_rsvps")
    .select("profile_id", { count: "exact", head: true })
    .eq("event_id", parsed.data.eventId)
    .eq("status", "going");
  const status =
    event.capacity && (count ?? 0) >= event.capacity ? "waitlist" : "going";

  const { error } = await (supabase as any).from("event_rsvps").upsert({
    event_id: parsed.data.eventId,
    profile_id: user.id,
    status,
    attendee_visibility: parsed.data.attendeeVisibility,
    updated_at: new Date().toISOString(),
  });
  if (error) return { error: "Unable to save RSVP" };

  revalidatePath("/dashboard/events");
  await syncAchievements(user.id);
  return { success: true, status };
}
