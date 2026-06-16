import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getThreadsForUser } from "@/lib/queries/message.queries";
import { ThreadsList } from "@/components/messaging/ThreadsList";
import { redirect } from "next/navigation";

interface Props {
  children: React.ReactNode;
}

export default async function MessagesLayout({ children }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const threads = await getThreadsForUser(user.id);

  return (
    <div className="flex h-[calc(100vh-6rem)] w-full gap-2 sm:gap-6 overflow-hidden">
      {/* Thread list on the left */}
      <ThreadsList initialThreads={threads} currentUserId={user.id} />
      
      {/* Active chat or empty state on the right */}
      <div className="flex-1 h-full min-w-0">
        {children}
      </div>
    </div>
  );
}
