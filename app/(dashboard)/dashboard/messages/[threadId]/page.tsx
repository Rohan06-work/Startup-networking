import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getMessagesForThread } from "@/lib/queries/message.queries";
import { markThreadRead } from "@/lib/actions/message.actions";
import { MessageThread } from "@/components/messaging/MessageThread";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Conversation" };

interface Props { params: Promise<{ threadId: string }> }

export default async function MessageThreadPage({ params }: Props) {
  const { threadId } = await params;
  const user = await getCurrentUser();
  if (!user) notFound();

  const supabase = await createClient();

  // Verify participant
  const { data: participant } = await supabase
    .from("thread_participants")
    .select("thread_id")
    .eq("thread_id", threadId)
    .eq("profile_id", user.id)
    .maybeSingle();

  if (!participant) notFound();

  // Get participants
  const { data: participants } = await supabase
    .from("thread_participants")
    .select("profile:profiles(id, username, full_name, avatar_url)")
    .eq("thread_id", threadId)
    .neq("profile_id", user.id);

  const otherParticipants = (participants ?? []).map((p) => (p as { profile: { id: string; username: string; full_name: string | null; avatar_url: string | null } }).profile);

  const messages = await getMessagesForThread(threadId);

  // Mark messages as read
  await markThreadRead(threadId);

  return (
    <div className="h-full">
      <MessageThread
        threadId={threadId}
        initialMessages={messages}
        currentUser={user}
        otherParticipants={otherParticipants}
      />
    </div>
  );
}
