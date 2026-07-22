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
    <div className="h-[calc(100vh-5.5rem)] w-full p-2 sm:p-4 md:p-6 overflow-hidden">
      <div className="h-full w-full flex gap-3 sm:gap-6 bg-white/40 dark:bg-zinc-950/30 border border-slate-200/60 dark:border-zinc-800/60 rounded-[2.5rem] p-2 sm:p-3 shadow-2xl backdrop-blur-2xl overflow-hidden relative">
        {/* Thread list on the left */}
        <ThreadsList initialThreads={threads} currentUserId={user.id} />
        
        {/* Active chat or empty state on the right */}
        <div className="flex-1 h-full min-w-0 relative overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
