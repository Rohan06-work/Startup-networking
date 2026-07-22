"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/types/app.types";

export async function addChannelReaction(messageId: string, emoji: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { error } = await (supabase as any)
    .from("channel_message_reactions")
    .insert({
      message_id: messageId,
      user_id: user.id,
      emoji
    });

  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

export async function removeChannelReaction(messageId: string, emoji: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { error } = await (supabase as any)
    .from("channel_message_reactions")
    .delete()
    .eq("message_id", messageId)
    .eq("user_id", user.id)
    .eq("emoji", emoji);

  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

export async function pinChannelMessage(messageId: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { error } = await (supabase as any)
    .from("channel_messages")
    .update({ pinned_at: new Date().toISOString() })
    .eq("id", messageId);

  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

export async function unpinChannelMessage(messageId: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { error } = await (supabase as any)
    .from("channel_messages")
    .update({ pinned_at: null })
    .eq("id", messageId);

  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

export async function editChannelMessage(messageId: string, newBody: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { error } = await (supabase as any)
    .from("channel_messages")
    .update({
      content: newBody,
      is_edited: true,
      edited_at: new Date().toISOString()
    })
    .eq("id", messageId)
    .eq("sender_id", user.id);

  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

export async function deleteChannelMessage(messageId: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { error } = await (supabase as any)
    .from("channel_messages")
    .update({
      content: "This message was deleted.",
      is_deleted: true
    })
    .eq("id", messageId)
    .eq("sender_id", user.id);

  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

export async function createPoll(
  channelId: string,
  question: string,
  options: string[],
  expiresAt: string | null
): Promise<ActionResult<any>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { data, error } = await (supabase as any)
    .from("channel_polls")
    .insert({
      channel_id: channelId,
      creator_id: user.id,
      question,
      options,
      votes: {},
      expires_at: expiresAt
    })
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function votePoll(pollId: string, optionIndex: number): Promise<ActionResult<any>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { data: poll, error: pollError } = await (supabase as any)
    .from("channel_polls")
    .select("votes")
    .eq("id", pollId)
    .single();

  if (pollError) return { data: null, error: pollError.message };

  const votes = { ...(poll.votes as any) };
  votes[user.id] = optionIndex;

  const { data, error } = await (supabase as any)
    .from("channel_polls")
    .update({ votes })
    .eq("id", pollId)
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}
