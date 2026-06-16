import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getThreadsForUser } from "@/lib/queries/message.queries";
import { ThreadsList } from "@/components/messaging/ThreadsList";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const threads = await getThreadsForUser(user.id);

  return (
    <ThreadsList initialThreads={threads} currentUserId={user.id} />
  );
}
