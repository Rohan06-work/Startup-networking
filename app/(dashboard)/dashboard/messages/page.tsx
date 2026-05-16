import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquare, Search, Plus, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getThreadsForUser } from "@/lib/queries/message.queries";
import { Avatar } from "@/components/shared/Avatar";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatRelativeTime } from "@/lib/utils/helpers";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const threads = await getThreadsForUser(user.id);

  return (
    <div className="mx-auto max-w-4xl px-6 py-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            Messages
            <span className="bg-brand-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">{threads.length}</span>
          </h1>
          <p className="text-muted-foreground mt-1">Connect with founders and builders.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
            <Input 
              placeholder="Search messages..." 
              className="pl-9 bg-white/5 border-white/10 w-[250px] rounded-xl focus-visible:ring-brand-500/50" 
            />
          </div>
          <button className="h-10 w-10 bg-brand-600 hover:bg-brand-500 text-white rounded-xl flex items-center justify-center transition-colors shadow-lg shadow-brand-500/20">
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {threads.length > 0 ? (
          threads.map((thread) => {
            const others = thread.participants?.filter((p: { profile: { id: string } }) => p.profile.id !== user.id) ?? [];
            const otherUser = others[0]?.profile;
            const lastMsg = thread.messages?.[thread.messages.length - 1];
            const isUnread = false; // Mock unread status for now

            return (
              <Link 
                key={thread.id} 
                href={`/dashboard/messages/${thread.id}`} 
                className="flex items-center gap-4 rounded-[1.5rem] p-5 glass-panel border border-white/5 hover:border-brand-500/30 hover:bg-white/[0.04] transition-all group relative overflow-hidden"
              >
                {isUnread && (
                  <div className="absolute top-1/2 left-0 -translate-y-1/2 w-1 h-8 bg-brand-400 rounded-r-full shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
                )}
                
                <div className="relative">
                  <Avatar src={otherUser?.avatar_url} name={otherUser?.full_name} size="lg" className="border border-white/10" />
                  {isUnread && (
                    <div className="absolute -bottom-1 -right-1 h-3.5 w-3.5 bg-brand-400 rounded-full border-2 border-background" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <p className={`text-base font-bold truncate group-hover:text-brand-300 transition-colors ${isUnread ? 'text-white' : 'text-zinc-200'}`}>
                      {otherUser?.full_name ?? otherUser?.username ?? "Unknown"}
                    </p>
                    {lastMsg && (
                      <span className={`shrink-0 text-xs font-medium ml-2 ${isUnread ? 'text-brand-400' : 'text-muted-foreground'}`}>
                        {formatRelativeTime(lastMsg.created_at)}
                      </span>
                    )}
                  </div>
                  {lastMsg && (
                    <p className={`text-sm truncate ${isUnread ? 'text-zinc-200 font-medium' : 'text-muted-foreground'}`}>
                      {lastMsg.body}
                    </p>
                  )}
                </div>
              </Link>
            );
          })
        ) : (
          <div className="py-20 text-center glass-panel rounded-[2rem] border border-white/5">
            <div className="h-16 w-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Sparkles className="h-8 w-8 text-brand-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No messages yet</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-6">
              Start networking by visiting a founder's profile or applying to a startup.
            </p>
            <Link href="/dashboard/startups">
              <button className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white font-medium transition-colors">
                Discover Startups
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
