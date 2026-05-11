import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getThreadsForUser } from "@/lib/queries/message.queries";
import { Avatar } from "@/components/shared/Avatar";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatRelativeTime } from "@/lib/utils/helpers";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const threads = await getThreadsForUser(user.id);

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-2xl font-bold">Messages</h1>

      <div className="mt-6 space-y-1">
        {threads.length > 0 ? (
          threads.map((thread) => {
            const others = thread.participants?.filter((p: { profile: { id: string } }) => p.profile.id !== user.id) ?? [];
            const otherUser = others[0]?.profile;
            const lastMsg = thread.last_message ?? (thread as { messages?: { body: string; created_at: string; sender_id: string }[] }).messages?.slice(-1)[0];

            return (
              <Link key={thread.id} href={`/messages/${thread.id}`} className="flex items-center gap-3 rounded-xl p-4 hover:bg-muted transition-colors">
                <Avatar src={otherUser?.avatar_url} name={otherUser?.full_name} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{otherUser?.full_name ?? otherUser?.username ?? "Unknown"}</p>
                  {lastMsg && <p className="text-xs text-muted-foreground truncate">{lastMsg.body}</p>}
                </div>
                {lastMsg && <span className="shrink-0 text-xs text-muted-foreground">{formatRelativeTime(lastMsg.created_at)}</span>}
              </Link>
            );
          })
        ) : (
          <EmptyState icon={<MessageSquare className="h-6 w-6" />} title="No messages yet" description="Start a conversation by visiting a founder's profile." />
        )}
      </div>
    </div>
  );
}
