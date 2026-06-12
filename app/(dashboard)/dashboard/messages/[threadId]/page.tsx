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

  // Get participants - select full profile columns for PlatformIntelligence calculations
  const { data: participants } = await supabase
    .from("thread_participants")
    .select("profile:profiles(*)")
    .eq("thread_id", threadId)
    .neq("profile_id", user.id);

  const participantIds = (participants ?? []).map((p: any) => p.profile.id);

  // Fetch tags for current user and other participants
  const { data: tagsData } = await supabase
    .from("profile_tags")
    .select("profile_id, tag:tags(name)")
    .in("profile_id", [...participantIds, user.id]);

  const tagsMap: Record<string, string[]> = {};
  (tagsData ?? []).forEach((item: any) => {
    if (!tagsMap[item.profile_id]) tagsMap[item.profile_id] = [];
    if (item.tag?.name) tagsMap[item.profile_id].push(item.tag.name);
  });

  const otherParticipants = (participants ?? []).map((p: any) => ({
    ...p.profile,
    tags: tagsMap[p.profile.id] ?? [],
  }));

  const currentUserWithTags = {
    ...user,
    tags: tagsMap[user.id] ?? [],
  };

  const messages = await getMessagesForThread(threadId);

  // Mark messages as read
  await markThreadRead(threadId);

  return (
    <div className="h-full">
      <MessageThread
        threadId={threadId}
        initialMessages={messages as any}
        currentUser={currentUserWithTags as any}
        otherParticipants={otherParticipants as any}
      />
    </div>
  );
}

