"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validations/schemas";
import type { ActionResult } from "@/types/app.types";
import { profileRepository } from "@/src/config/dependencies";
import { getCurrentUser } from "./auth.actions";
import { createNotification } from "@/lib/actions/notification.actions";

export async function updateProfile(formData: FormData): Promise<ActionResult<any>> {
  try {
    const supabase = await createClient();
    const user = await getCurrentUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const raw = Object.fromEntries(formData.entries());
    const normalized = normalizeProfileFormValues(raw);
    const parsed = profileSchema.safeParse({
      ...normalized,
      open_to_connect: normalized.open_to_connect === "true",
      tag_ids: formData.getAll("tag_ids"),
    });

    if (!parsed.success) {
      return { data: null, error: parsed.error.errors[0].message };
    }

    const { tag_ids, ...profileData } = parsed.data;

    try {
      await profileRepository.updateProfile(user.id, profileData as any);
    } catch (error: any) {
      console.error("updateProfile: DB repository error:", error);
      return { data: null, error: error.message };
    }

    if (tag_ids !== undefined) {
      await (supabase as any).from("profile_tags").delete().eq("profile_id", user.id);
      if (tag_ids.length) {
        await (supabase as any).from("profile_tags").insert(
          tag_ids.map((tag_id) => ({ profile_id: user.id, tag_id }))
        );
      }
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .single();

    revalidatePath(`/founders/${(profile as any)?.username}`);
    revalidatePath("/dashboard/settings");
    return { data: null, error: null };
  } catch (error: any) {
    console.error("updateProfile: unhandled Server Action error:", error);
    return { data: null, error: error.message || "An unexpected error occurred" };
  }
}

function normalizeProfileFormValues(raw: Record<string, FormDataEntryValue>) {
  const normalized = { ...raw };
  for (const field of ["avatar_url", "website", "linkedin_url"] as const) {
    const value = normalized[field];
    if (typeof value === "string") {
      normalized[field] = normalizeOptionalUrl(value);
    }
  }

  const twitterHandle = normalized.twitter_handle;
  if (typeof twitterHandle === "string") {
    normalized.twitter_handle = twitterHandle.trim().replace(/^@/, "");
  }

  return normalized;
}

function normalizeOptionalUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^[a-z][a-z\d+\-.]*:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export async function sendConnectionRequest(
  addresseeId: string
): Promise<ActionResult<any>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };
  if (user.id === addresseeId) return { data: null, error: "Cannot connect with yourself" };

  const { data: existing } = await supabase
    .from("connections")
    .select("id, status")
    .or(
      `and(requester_id.eq.${user.id},addressee_id.eq.${addresseeId}),and(requester_id.eq.${addresseeId},addressee_id.eq.${user.id})`
    )
    .maybeSingle();

  if (existing) return { data: null, error: "Connection already exists" };

  const { error: connectionError } = await (supabase as any).from("connections").insert({
    requester_id: user.id,
    addressee_id: addresseeId,
    status: "pending",
  });
  if (connectionError) return { data: null, error: connectionError.message };

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, username, avatar_url")
    .eq("id", user.id)
    .single();

  const notificationError = await createNotification({
    recipient_id: addresseeId,
    type: "connection_request",
    payload: {
      actor_name: (profile as any)?.full_name,
      actor_username: (profile as any)?.username,
      actor_avatar: (profile as any)?.avatar_url,
    },
  });
  if (notificationError) return { data: null, error: notificationError };

  revalidatePath("/founders");
  return { data: null, error: null };
}

export async function respondToConnection(
  connectionId: string,
  accept: boolean
): Promise<ActionResult<any>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { data: conn } = await supabase
    .from("connections")
    .select("*")
    .eq("id", connectionId)
    .eq("addressee_id", user.id)
    .single();

  if (!conn) return { data: null, error: "Not authorized" };

  const { error: updateError } = await (supabase as any)
    .from("connections")
    .update({ status: accept ? "accepted" : "blocked" })
    .eq("id", connectionId);
  if (updateError) return { data: null, error: updateError.message };

  if (accept) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, username, avatar_url")
      .eq("id", user.id)
      .single();

    const notificationError = await createNotification({
      recipient_id: (conn as any).requester_id,
      type: "connection_accepted",
      payload: {
        actor_name: (profile as any)?.full_name,
        actor_username: (profile as any)?.username,
        actor_avatar: (profile as any)?.avatar_url,
      },
    });
    if (notificationError) return { data: null, error: notificationError };
  }

  revalidatePath("/dashboard/notifications");
  revalidatePath("/dashboard/settings");
  return { data: null, error: null };
}

export async function toggleFollowFounder(
  founderId: string
): Promise<ActionResult<{ following: boolean }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };
  if (user.id === founderId) return { data: null, error: "Cannot follow yourself" };

  try {
    const { data: existing } = await supabase
      .from("follows")
      .select("id")
      .eq("follower_id", user.id)
      .eq("following_founder_id", founderId)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from("follows")
        .delete()
        .eq("id", (existing as any).id);
      if (error) throw error;
      revalidatePath(`/dashboard/founders`);
      return { data: { following: false }, error: null };
    } else {
      const { error } = await (supabase as any).from("follows").insert({
        follower_id: user.id,
        following_founder_id: founderId,
      });
      if (error) throw error;
      revalidatePath(`/dashboard/founders`);
      return { data: { following: true }, error: null };
    }
  } catch (error: any) {
    return { data: null, error: error.message };
  }
}

export async function removeConnection(
  connectionId: string
): Promise<ActionResult<any>> {
  try {
    const supabase = await createClient();
    const user = await getCurrentUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const { error } = await supabase
      .from("connections")
      .delete()
      .eq("id", connectionId)
      .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`);

    if (error) return { data: null, error: error.message };

    revalidatePath("/dashboard/connections");
    revalidatePath("/dashboard/founders");
    return { data: null, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}
