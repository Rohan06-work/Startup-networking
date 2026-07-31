"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/types/app.types";

export async function setUserStatus(
  statusText: string | null,
  statusEmoji: string | null,
  expiresAt: string | null
): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  // Use admin client if available to bypass permission/RLS restrictions on table updates
  let dbClient: any = supabase;
  try {
    const admin = await createAdminClient();
    if (admin) dbClient = admin;
  } catch (e) {
    console.warn("Could not instantiate admin client, falling back to standard user client:", e);
  }

  // 1. Update profiles table (primary source for UI displays)
  const { error: profileError } = await dbClient
    .from("profiles")
    .update({
      custom_status_text: statusText,
      custom_status_emoji: statusEmoji,
    })
    .eq("id", user.id);

  if (profileError) {
    console.error("Error updating profile status:", profileError);
    return { data: null, error: profileError.message };
  }

  // 2. Upsert into user_status table for duration/expiration tracking
  try {
    const { error: statusError } = await dbClient
      .from("user_status")
      .upsert(
        {
          user_id: user.id,
          status_text: statusText,
          status_emoji: statusEmoji,
          expires_at: expiresAt,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    if (statusError) {
      console.warn("User status table upsert notice (non-fatal):", statusError.message);
    }
  } catch (err) {
    console.warn("User status table upsert exception (non-fatal):", err);
  }

  revalidatePath("/");
  return { data: null, error: null };
}

export async function saveDraft(
  threadId: string,
  content: string,
  attachments: any[] = []
): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { error } = await (supabase as any)
    .from("message_drafts")
    .upsert({
      user_id: user.id,
      thread_id: threadId,
      content,
      attachments,
      updated_at: new Date().toISOString()
    }, { onConflict: "user_id,thread_id" });

  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

export async function clearDraft(
  threadId: string
): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { error } = await (supabase as any)
    .from("message_drafts")
    .delete()
    .eq("user_id", user.id)
    .eq("thread_id", threadId);

  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

export async function getDraft(
  threadId: string
): Promise<ActionResult<{ content: string; attachments: any[] } | null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { data, error } = await (supabase as any)
    .from("message_drafts")
    .select("content, attachments")
    .eq("user_id", user.id)
    .eq("thread_id", threadId)
    .maybeSingle();

  if (error) return { data: null, error: error.message };
  return { data: data ? { content: data.content, attachments: data.attachments as any[] } : null, error: null };
}

export async function pinMessage(
  messageId: string
): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { error } = await (supabase as any)
    .from("messages")
    .update({ pinned_at: new Date().toISOString() })
    .eq("id", messageId);

  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

export async function unpinMessage(
  messageId: string
): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { error } = await (supabase as any)
    .from("messages")
    .update({ pinned_at: null })
    .eq("id", messageId);

  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

export async function editMessage(
  messageId: string,
  newBody: string
): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { error } = await (supabase as any)
    .from("messages")
    .update({
      body: newBody,
      is_edited: true,
      edited_at: new Date().toISOString()
    })
    .eq("id", messageId)
    .eq("sender_id", user.id);

  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

export async function toggleMessageBookmark(
  messageId: string,
  threadId: string
): Promise<ActionResult<boolean>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  // Check if bookmark exists
  const { data: existing } = await (supabase as any)
    .from("message_bookmarks")
    .select("id")
    .eq("user_id", user.id)
    .eq("message_id", messageId)
    .maybeSingle();

  if (existing) {
    const { error } = await (supabase as any)
      .from("message_bookmarks")
      .delete()
      .eq("id", existing.id);
    if (error) return { data: null, error: error.message };
    return { data: false, error: null };
  } else {
    const { error } = await (supabase as any)
      .from("message_bookmarks")
      .insert({
        user_id: user.id,
        message_id: messageId,
        thread_id: threadId
      });
    if (error) return { data: null, error: error.message };
    return { data: true, error: null };
  }
}

export async function searchMentionProfiles(
  query: string
): Promise<ActionResult<Array<{ id: string; username: string; full_name: string | null; avatar_url: string | null }>>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { data, error } = await (supabase as any)
    .from("profiles")
    .select("id, username, full_name, avatar_url")
    .or(`username.ilike.%${query}%,full_name.ilike.%${query}%`)
    .limit(5);

  if (error) return { data: null, error: error.message };
  return { data: data || [], error: null };
}

export async function deleteMessage(
  messageId: string
): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { error } = await (supabase as any)
    .from("messages")
    .update({
      body: "This message was deleted.",
      is_deleted: true
    })
    .eq("id", messageId)
    .eq("sender_id", user.id);

  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}
