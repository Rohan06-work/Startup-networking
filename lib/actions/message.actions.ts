"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { messageSchema } from "@/lib/validations/schemas";
import { findOrCreateThread } from "@/lib/queries/message.queries";
import { createNotifications } from "@/lib/actions/notification.actions";
import type { ActionResult } from "@/types/app.types";

export async function sendMessage(formData: FormData): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const parsed = messageSchema.safeParse({
    body: formData.get("body"),
    thread_id: formData.get("thread_id"),
  });

  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  // Enforce Builder billing tier limits (5 messages/day)
  const { data: profileData } = await supabase
    .from("profiles")
    .select("billing_tier")
    .eq("id", user.id)
    .single();

  const billingTier = (profileData as any)?.billing_tier || "builder";
  if (billingTier === "builder") {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const { count, error: countError } = await supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("sender_id", user.id)
      .gte("created_at", today.toISOString());

    if (countError) {
      console.error("Failed to check message limits:", countError);
    } else if (count !== null && count >= 5) {
      return { 
        data: null, 
        error: "LIMIT_REACHED: Daily message limit (5) reached for Builder tier. Please upgrade to send unlimited messages!" 
      };
    }
  }

  // Verify user is a participant
  const { data: participant, error: participantError } = await supabase
    .from("thread_participants")
    .select("thread_id")
    .eq("thread_id", parsed.data.thread_id)
    .eq("profile_id", user.id)
    .maybeSingle();

  if (participantError) {
    console.error("Participant verification query failed:", participantError);
    return { data: null, error: `Verification failed: ${participantError.message}` };
  }

  if (!participant) {
    console.warn(`Participant verification returned empty. User ID: ${user.id}, Thread ID: ${parsed.data.thread_id}`);
    return { data: null, error: "Not a thread participant" };
  }

  const { error } = await (supabase as any).from("messages").insert({
    thread_id: parsed.data.thread_id,
    sender_id: user.id,
    body: parsed.data.body,
  });

  if (error) return { data: null, error: error.message };

  // Update thread timestamp
  await (supabase as any)
    .from("message_threads")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", parsed.data.thread_id);

  // Notify other participants
  const { data: participants } = await supabase
    .from("thread_participants")
    .select("profile_id")
    .eq("thread_id", parsed.data.thread_id)
    .neq("profile_id", user.id);

  if (participants?.length) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, username, avatar_url")
      .eq("id", user.id)
      .single();

    const notificationError = await createNotifications(
      (participants as any[]).map((p) => ({
        recipient_id: p.profile_id,
        type: "new_message",
        payload: {
          actor_name: (profile as any)?.full_name,
          actor_username: (profile as any)?.username,
          actor_avatar: (profile as any)?.avatar_url,
          thread_id: parsed.data.thread_id,
        },
      }))
    );
    if (notificationError) return { data: null, error: notificationError };
  }

  revalidatePath(`/messages/${parsed.data.thread_id}`);
  return { data: null, error: null };
}

export async function startConversation(
  otherUserId: string
): Promise<ActionResult<{ threadId: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const threadId = await findOrCreateThread(user.id, otherUserId);
    return { data: { threadId }, error: null };
  } catch (error: any) {
    return { data: null, error: error?.message || "Failed to create thread" };
  }
}

export async function markThreadRead(threadId: string): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await (supabase as any)
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("thread_id", threadId)
    .neq("sender_id", user.id)
    .is("read_at", null);
}

export async function markNotificationsRead(): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await (supabase as any)
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("recipient_id", user.id)
    .is("read_at", null);

  revalidatePath("/dashboard/notifications");
}

export async function fetchThreadsAction(): Promise<ActionResult<any[]>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { getThreadsForUser } = await import("@/lib/queries/message.queries");
    const threads = await getThreadsForUser(user.id);
    return { data: threads as any[], error: null };
  } catch (e: any) {
    return { data: null, error: e.message || "Failed to fetch threads" };
  }
}
