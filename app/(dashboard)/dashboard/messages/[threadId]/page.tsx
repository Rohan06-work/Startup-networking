import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getMessagesForThread } from "@/lib/queries/message.queries";
import { markThreadRead } from "@/lib/actions/message.actions";
import { MessageThread } from "@/components/messaging/MessageThread";

export const metadata: Metadata = { title: "Conversation" };

interface Props { params: Promise<{ threadId: string }> }

export default async function MessageThreadPage({ params }: Props) {
  const { threadId } = await params;
  const user = await getCurrentUser();
  if (!user) notFound();

  const { createAdminClient } = await import("@/lib/supabase/server");
  const supabase = await createAdminClient();

  // Verify participant & fetch other participants in parallel
  const [{ data: participant }, { data: participants }] = await Promise.all([
    (supabase as any)
      .from("thread_participants")
      .select("thread_id")
      .eq("thread_id", threadId)
      .eq("profile_id", user.id)
      .is("deleted_at", null)
      .maybeSingle(),
    (supabase as any)
      .from("thread_participants")
      .select("profile:profiles(*)")
      .eq("thread_id", threadId)
      .neq("profile_id", user.id),
  ]);

  if (!participant) notFound();

  const participantIds = (participants ?? [])
    .map((p: any) => p.profile?.id)
    .filter(Boolean);

  // Fetch tags, messages, and mark thread read in parallel
  const [{ data: tagsData }, messages] = await Promise.all([
    (supabase as any)
      .from("profile_tags")
      .select("profile_id, tag:tags(name)")
      .in("profile_id", [...participantIds, user.id]),
    getMessagesForThread(threadId),
    markThreadRead(threadId),
  ]);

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
