import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getThreadsForUser } from "@/lib/queries/message.queries";
import { ThreadsList } from "@/components/messaging/ThreadsList";
import { redirect } from "next/navigation";
import { ShieldCheck, Sparkles, Lock } from "lucide-react";

interface Props {
  children: React.ReactNode;
}

export default async function MessagesLayout({ children }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const threads = await getThreadsForUser(user.id);

  return (
    <div className="h-[calc(100vh-5.5rem)] w-full p-2 sm:p-4 md:p-6 overflow-hidden flex flex-col gap-3 text-left">
      {/* Structured Breadcrumbs & Dealroom Security Indicator */}
      <div className="flex items-center justify-between gap-4 px-2 shrink-0">
        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground dark:text-zinc-500 uppercase tracking-wider">
          <Link href="/dashboard" className="hover:text-slate-700 dark:hover:text-zinc-300 transition-colors">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white">Messages &amp; Dealroom Channels</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Lock className="h-3 w-3" />
            Dealroom Encryption Active
          </span>
        </div>
      </div>

      <div className="h-full w-full flex gap-3 sm:gap-6 bg-card/60 border border-border/80 rounded-[2.5rem] p-2 sm:p-3 shadow-2xl backdrop-blur-2xl overflow-hidden relative">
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
