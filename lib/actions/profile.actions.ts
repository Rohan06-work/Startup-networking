"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validations/schemas";
import type { ActionResult } from "@/types/app.types";
import { profileRepository } from "@/src/config/dependencies";
import { getCurrentUser } from "./auth.actions";
import { createNotification } from "@/lib/actions/notification.actions";
import { syncAchievements } from "@/lib/actions/achievement.actions";
import { recordProductEvent } from "@/lib/actions/analytics.actions";
import { saveProfileContactMethods } from "@/lib/profile/contact-methods";
import { updateProfileEmbedding } from "@/lib/ai/embeddings";
import { logSecurityEvent } from "./security.actions";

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
      skills: formData.getAll("skills").filter(Boolean),
      looking_for: formData.getAll("looking_for").filter(Boolean),
      languages: formData.getAll("languages").filter(Boolean),
      previous_startups: formData.getAll("previous_startups").filter(Boolean),
      availability_mode: formData.getAll("availability_mode").filter(Boolean),
    });

    if (!parsed.success) {
      return { data: null, error: parsed.error.errors[0].message };
    }

    const {
      tag_ids,
      website,
      linkedin_url,
      twitter_handle,
      github_url,
      ...profileData
    } = parsed.data;

    if (typeof profileData.avatar_url === "string" && profileData.avatar_url.startsWith("data:image/")) {
      profileData.avatar_url = await persistAvatarDataUrl(user.id, profileData.avatar_url);
    }

    try {
      await profileRepository.updateProfile(user.id, profileData as any);
      await saveProfileContactMethods(supabase as any, user.id, {
        website,
        linkedin: linkedin_url,
        twitter: twitter_handle,
        github: github_url,
      });

      // Generate vector embedding asynchronously
      profileRepository.getProfileById(user.id).then((fullProfile: any) => {
        if (fullProfile) {
          updateProfileEmbedding(user.id, fullProfile);
        }
      }).catch((err: any) => {
        console.error("Failed to generate embedding for profile update:", err);
      });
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

    await logSecurityEvent(
      user.id,
      "Profile Updated",
      "User successfully updated their profile details and visibility configuration"
    );

    revalidatePath(`/founders/${(profile as any)?.username}`);
    revalidatePath(`/dashboard/founders/${(profile as any)?.username}`);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/feed");
    revalidatePath("/dashboard/messages");
    revalidatePath("/dashboard/settings");
    return { data: null, error: null };
  } catch (error: any) {
    console.error("updateProfile: unhandled Server Action error:", error);
    return { data: null, error: error.message || "An unexpected error occurred" };
  }
}

function normalizeProfileFormValues(raw: Record<string, FormDataEntryValue>) {
  const normalized = { ...raw };
  const urlFields = [
    "avatar_url", 
    "website", 
    "linkedin_url", 
    "portfolio_url", 
    "calendar_url",
    "github_url"
  ] as const;
  
  for (const field of urlFields) {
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
  if (trimmed.startsWith("data:") || /^[a-z][a-z\d+\-.]*:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

async function persistAvatarDataUrl(userId: string, dataUrl: string): Promise<string> {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return dataUrl;

  const mimeType = match[1].toLowerCase();
  const base64Body = match[2];
  const ext = mimeType.includes("svg")
    ? "svg"
    : mimeType.includes("png")
      ? "png"
      : mimeType.includes("webp")
        ? "webp"
        : mimeType.includes("gif")
          ? "gif"
          : "jpg";

  try {
    const admin = await createAdminClient();
    if (!admin?.storage) return dataUrl;

    const bytes = Buffer.from(base64Body, "base64");
    const storagePath = `${userId}/avatar-${Date.now()}.${ext}`;
    const bucket = "post-media";

    let { error } = await admin.storage
      .from(bucket)
      .upload(storagePath, bytes, { contentType: mimeType, upsert: false });

    if (error?.message?.toLowerCase().includes("bucket not found")) {
      await admin.storage.createBucket(bucket, {
        public: true,
        fileSizeLimit: 5 * 1024 * 1024,
      });
      const retry = await admin.storage
        .from(bucket)
        .upload(storagePath, bytes, { contentType: mimeType, upsert: false });
      error = retry.error;
    }

    if (error) {
      console.warn("Avatar upload to storage failed, falling back:", error.message);
      return dataUrl;
    }

    const { data } = admin.storage.from(bucket).getPublicUrl(storagePath);
    return data?.publicUrl || dataUrl;
  } catch (err) {
    console.warn("Avatar upload exception, falling back:", err);
    return dataUrl;
  }
}

export async function sendConnectionRequest(
  addresseeId: string
): Promise<ActionResult<any>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };
  if (user.id === addresseeId) return { data: null, error: "Cannot connect with yourself" };

  const admin = (await createAdminClient()) as any;
  const { data: blockedRelationship } = await admin
    .from("profile_blocks")
    .select("blocker_id")
    .or(
      `and(blocker_id.eq.${user.id},blocked_id.eq.${addresseeId}),and(blocker_id.eq.${addresseeId},blocked_id.eq.${user.id})`,
    )
    .maybeSingle();
  if (blockedRelationship) {
    return { data: null, error: "This connection is unavailable" };
  }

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
  await recordProductEvent(user.id, "connection_requested", {
    target_profile_id: addresseeId,
  });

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
    await Promise.all([
      syncAchievements((conn as any).requester_id),
      syncAchievements(user.id),
    ]);
    await recordProductEvent(user.id, "connection_accepted", {
      requester_id: (conn as any).requester_id,
    });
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
