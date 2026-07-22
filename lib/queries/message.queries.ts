import { createClient } from "@/lib/supabase/server";
import { randomUUID } from "crypto";
import type { ThreadWithParticipants } from "@/types/app.types";

export async function getThreadsForUser(
  userId: string
): Promise<ThreadWithParticipants[]> {
  const supabase = await createClient();

  const { data: participantRows } = await supabase
    .from("thread_participants")
    .select("thread_id")
    .eq("profile_id", userId)
    .is("deleted_at", null);

  if (!participantRows?.length) return [];

  const threadIds = (participantRows as any[]).map((r) => r.thread_id);

  const { data } = await supabase
    .from("message_threads")
    .select(
      `
      *,
      participants:thread_participants(
        profile_id,
        inbox_category,
        deleted_at,
        profile:profiles(
          id,
          username,
          full_name,
          avatar_url,
          bio,
          role,
          location,
          open_to_connect,
          tags:profile_tags(
            tag:tags(name)
          )
        )
      ),
      messages(id, body, created_at, sender_id, read_at, attachments)
    `
    )
    .in("id", threadIds)
    .order("updated_at", { ascending: false });

  return (data ?? []) as unknown as ThreadWithParticipants[];
}

export async function getMessagesForThread(
  threadId: string,
  page = 1,
  limit = 50
) {
  const supabase = await createClient();
  const from = (page - 1) * limit;

  const { data } = await supabase
    .from("messages")
    .select(`
      *,
      sender:profiles!sender_id(id, username, full_name, avatar_url),
      reactions:message_reactions(
        id,
        emoji,
        user_id,
        user:profiles!user_id(id, full_name, username)
      )
    `)
    .eq("thread_id", threadId)
    .order("created_at", { ascending: true })
    .range(from, from + limit - 1);

  return data ?? [];
}

export async function findOrCreateThread(
  userId: string,
  otherUserId: string
): Promise<string> {
  if (userId === otherUserId) {
    throw new Error("Cannot create a thread with yourself");
  }

  const supabase = await createClient();

  const { data: rpcThreadId, error: rpcError } = await (supabase as any).rpc(
    "find_or_create_message_thread",
    { p_other_profile_id: otherUserId }
  );

  if (!rpcError && rpcThreadId) {
    return rpcThreadId as string;
  }

  const rpcMissing =
    rpcError?.code === "42883" ||
    rpcError?.message?.includes("find_or_create_message_thread") ||
    rpcError?.message?.includes("Could not find the function");

  if (rpcError && !rpcMissing) {
    throw new Error(rpcError.message || "Failed to create thread");
  }

  const { createAdminClient } = await import("@/lib/supabase/server");
  const adminClient = await createAdminClient();

  // Check if thread already exists between these two users
  const { data: myThreads } = await supabase
    .from("thread_participants")
    .select("thread_id")
    .eq("profile_id", userId);

  if (myThreads?.length) {
    const myThreadIds = (myThreads as any[]).map((r) => r.thread_id);
    const { data: otherThreads } = await supabase
      .from("thread_participants")
      .select("thread_id")
      .eq("profile_id", otherUserId)
      .in("thread_id", myThreadIds);

    if (otherThreads?.length) {
      return (otherThreads as any[])[0].thread_id;
    }
  }

  // Create new thread with a known UUID. This avoids relying on RETURNING + SELECT
  // visibility under RLS before participants are inserted.
  const threadId = randomUUID();
  const { error: threadError } = await (adminClient as any)
    .from("message_threads")
    .insert({ id: threadId });

  if (threadError) {
    throw new Error(threadError.message || "Failed to create thread");
  }

  const { error: participantError } = await (adminClient as any).from("thread_participants").insert([
    { thread_id: threadId, profile_id: userId },
    { thread_id: threadId, profile_id: otherUserId },
  ]);

  if (participantError) {
    throw new Error(participantError.message || "Failed to create thread participants");
  }

  return threadId;
}
