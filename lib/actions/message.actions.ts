"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { messageSchema, threadIdSchema, threadInboxCategorySchema } from "@/lib/validations/schemas";
import { findOrCreateThread } from "@/lib/queries/message.queries";
import { createNotifications } from "@/lib/actions/notification.actions";
import type { ActionResult } from "@/types/app.types";
import type { ThreadInboxCategory } from "@/lib/validations/schemas";
import { recordProductEvent } from "@/lib/actions/analytics.actions";

export async function sendMessage(formData: FormData): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const parsed = messageSchema.safeParse({
    body: formData.get("body") || "",
    thread_id: formData.get("thread_id"),
  });

  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  const attachmentsJson = (formData.get("attachments") as string) || "[]";
  let attachments = [];
  try {
    attachments = JSON.parse(attachmentsJson);
  } catch (e) {
    return { data: null, error: "Invalid attachments format" };
  }

  if (!parsed.data.body?.trim() && attachments.length === 0) {
    return { data: null, error: "Message cannot be empty" };
  }

  // Fetch billing tier and verify participation in parallel
  const [{ data: profileData }, { data: participant, error: participantError }] = await Promise.all([
    supabase
      .from("profiles")
      .select("billing_tier")
      .eq("id", user.id)
      .single(),
    supabase
      .from("thread_participants")
      .select("thread_id")
      .eq("thread_id", parsed.data.thread_id)
      .eq("profile_id", user.id)
      .maybeSingle(),
  ]);

  if (participantError) {
    console.error("Participant verification query failed:", participantError);
    return { data: null, error: `Verification failed: ${participantError.message}` };
  }

  if (!participant) {
    console.warn(`Participant verification returned empty. User ID: ${user.id}, Thread ID: ${parsed.data.thread_id}`);
    return { data: null, error: "Not a thread participant" };
  }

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

  const replyToId = formData.get("reply_to_id") as string | null;
  const parsedReplyToId = replyToId && /^[0-9a-fA-F-]{36}$/.test(replyToId) ? replyToId : null;

  const { error } = await (supabase as any).from("messages").insert({
    thread_id: parsed.data.thread_id,
    sender_id: user.id,
    body: parsed.data.body || "",
    attachments: attachments,
    reply_to_id: parsedReplyToId,
  });

  if (error) return { data: null, error: error.message };

  const nowIso = new Date().toISOString();

  // Update thread timestamp, restore sender's thread visibility, and fetch other participants in parallel
  const [, , { data: participants }] = await Promise.all([
    (supabase as any)
      .from("message_threads")
      .update({ updated_at: nowIso })
      .eq("id", parsed.data.thread_id),
    (supabase as any)
      .from("thread_participants")
      .update({ deleted_at: null })
      .eq("thread_id", parsed.data.thread_id)
      .eq("profile_id", user.id),
    supabase
      .from("thread_participants")
      .select("profile_id")
      .eq("thread_id", parsed.data.thread_id)
      .neq("profile_id", user.id),
  ]);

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

  revalidatePath(`/dashboard/messages/${parsed.data.thread_id}`);
  await recordProductEvent(user.id, "message_replied", {
    thread_id: parsed.data.thread_id,
  });
  return { data: null, error: null };
}

export async function startConversation(
  otherUserId: string
): Promise<ActionResult<{ threadId: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };
  if (user.id === otherUserId) return { data: null, error: "Cannot message yourself" };

  const admin = (await createAdminClient()) as any;
  const { data: blockedRelationship } = await admin
    .from("profile_blocks")
    .select("blocker_id")
    .or(
      `and(blocker_id.eq.${user.id},blocked_id.eq.${otherUserId}),and(blocker_id.eq.${otherUserId},blocked_id.eq.${user.id})`,
    )
    .maybeSingle();
  if (blockedRelationship) {
    return { data: null, error: "This conversation is unavailable" };
  }

  try {
    const threadId = await findOrCreateThread(user.id, otherUserId);
    return { data: { threadId }, error: null };
  } catch (error: any) {
    return { data: null, error: error?.message || "Failed to create thread" };
  }
}

export async function updateThreadCategory(
  threadId: string,
  category: ThreadInboxCategory
): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const parsedThreadId = threadIdSchema.safeParse(threadId);
  if (!parsedThreadId.success) {
    return { data: null, error: "Invalid thread" };
  }

  const parsedCategory = threadInboxCategorySchema.safeParse(category);
  if (!parsedCategory.success) {
    return { data: null, error: parsedCategory.error.errors[0].message };
  }

  const { createAdminClient } = await import("@/lib/supabase/server");
  const adminClient = await createAdminClient();

  const { error } = await (adminClient as any)
    .from("thread_participants")
    .update({ inbox_category: parsedCategory.data })
    .eq("thread_id", parsedThreadId.data)
    .eq("profile_id", user.id);

  if (error) return { data: null, error: error.message };

  revalidatePath("/dashboard/messages");
  revalidatePath(`/dashboard/messages/${parsedThreadId.data}`);
  return { data: null, error: null };
}

export async function deleteThread(threadId: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const parsedThreadId = threadIdSchema.safeParse(threadId);
  if (!parsedThreadId.success) {
    return { data: null, error: "Invalid thread" };
  }

  const { createAdminClient } = await import("@/lib/supabase/server");
  const adminClient = await createAdminClient();

  const { error } = await (adminClient as any)
    .from("thread_participants")
    .update({ deleted_at: new Date().toISOString() })
    .eq("thread_id", parsedThreadId.data)
    .eq("profile_id", user.id);

  if (error) return { data: null, error: error.message };

  revalidatePath("/dashboard/messages");
  return { data: null, error: null };
}

export async function markThreadRead(threadId: string): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  // Verify participant
  const { data: participant } = await supabase
    .from("thread_participants")
    .select("thread_id")
    .eq("thread_id", threadId)
    .eq("profile_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!participant) return;

  const { createAdminClient } = await import("@/lib/supabase/server");
  const adminClient = await createAdminClient();

  await adminClient
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("thread_id", threadId)
    .neq("sender_id", user.id)
    .is("read_at", null);
}

export async function generateAiSmartRepliesAction(threadId: string): Promise<ActionResult<string[]>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  let messages: any[] = [];
  try {
    const { data } = await supabase
      .from("messages")
      .select("body, sender_id, created_at")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: false })
      .limit(5);

    messages = data ?? [];

    if (messages.length === 0) {
      return { data: [], error: null };
    }

    const lastMessage = messages[0];
    if (lastMessage.sender_id === user.id) {
      return { data: [], error: null };
    }

    const { data: participants } = await supabase
      .from("thread_participants")
      .select("profile:profiles(*)")
      .eq("thread_id", threadId);

    const me = (participants ?? []).find((p: any) => p.profile?.id === user.id)?.profile;
    const other = (participants ?? []).find((p: any) => p.profile?.id !== user.id)?.profile;

    if (!me || !other) {
      return { data: null, error: "Participants not found" };
    }

    const { getEffectiveGeminiApiKey } = await import("@/lib/actions/key.actions");
    const geminiKey = await getEffectiveGeminiApiKey(user.id);

    if (geminiKey) {
      const { GoogleGenerativeAI } = await import("@google/generative-ai");
      const genAI = new GoogleGenerativeAI(geminiKey);
      const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        generationConfig: { responseMimeType: "application/json" }
      });

      const messageHistory = [...messages]
        .reverse()
        .map((m) => `${m.sender_id === user.id ? "Me" : "Them"}: ${m.body}`)
        .join("\n");

      const prompt = `
        You are an AI Smart Reply assistant on StartupSync.
        Generate 3 contextual, natural, professional smart reply options (each under 80 characters) for the user ("Me") to respond to the last message.
        
        HISTORY:
        ${messageHistory}
        
        ME (Role: ${me.role}):
        ${me.bio || "N/A"}
        
        THEM (Role: ${other.role}):
        ${other.bio || "N/A"}

        Format output as a JSON string array of 3 replies ONLY:
        ["reply 1", "reply 2", "reply 3"]
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        return { data: parsed.slice(0, 3) as string[], error: null };
      }
    }

    const { PlatformIntelligenceService } = await import("@/src/domain/services/PlatformIntelligenceService");
    const platformIntel = new PlatformIntelligenceService();
    const fallbacks = platformIntel.generateSmartReplies(lastMessage.body, messages.length);
    return { data: fallbacks.slice(0, 3), error: null };

  } catch (error: any) {
    console.error("AI Smart Replies error:", error);
    try {
      const { PlatformIntelligenceService } = await import("@/src/domain/services/PlatformIntelligenceService");
      const platformIntel = new PlatformIntelligenceService();
      const lastMsgText = messages?.[0]?.body || "";
      const fallbacks = platformIntel.generateSmartReplies(lastMsgText, messages?.length || 0);
      return { data: fallbacks.slice(0, 3), error: null };
    } catch {
      return { data: [], error: null };
    }
  }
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

export async function addMessageReaction(
  messageId: string,
  emoji: string
): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  // Verify participant
  const { data: message } = await supabase
    .from("messages")
    .select("thread_id")
    .eq("id", messageId)
    .single();

  if (!message) return { data: null, error: "Message not found" };

  const { data: participant } = await supabase
    .from("thread_participants")
    .select("thread_id")
    .eq("thread_id", message.thread_id)
    .eq("profile_id", user.id)
    .maybeSingle();

  if (!participant) {
    return { data: null, error: "Not authorized to react to this message" };
  }

  const { error } = await supabase
    .from("message_reactions")
    .insert({
      message_id: messageId,
      user_id: user.id,
      emoji,
    });

  if (error) {
    if (error.code === "23505") return { data: null, error: null };
    return { data: null, error: error.message };
  }

  revalidatePath(`/messages/${message.thread_id}`);
  return { data: null, error: null };
}

export async function removeMessageReaction(
  messageId: string,
  emoji: string
): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { data: message } = await supabase
    .from("messages")
    .select("thread_id")
    .eq("id", messageId)
    .single();

  if (!message) return { data: null, error: "Message not found" };

  const { error } = await supabase
    .from("message_reactions")
    .delete()
    .eq("message_id", messageId)
    .eq("user_id", user.id)
    .eq("emoji", emoji);

  if (error) return { data: null, error: error.message };

  revalidatePath(`/messages/${message.thread_id}`);
  return { data: null, error: null };
}
