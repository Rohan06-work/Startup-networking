"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { MessageSquare, Search, Plus, Sparkles } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { formatRelativeTime } from "@/lib/utils/helpers";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { fetchThreadsAction } from "@/lib/actions/message.actions";

interface ThreadsListProps {
  initialThreads: any[];
  currentUserId: string;
}

export function ThreadsList({ initialThreads, currentUserId }: ThreadsListProps) {
  const [threads, setThreads] = useState(initialThreads);
  const [searchQuery, setSearchQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const supabase = createClient();

  useEffect(() => {
    let active = true;
    let channel: any = null;

    const setup = async () => {
      // Synchronize client-side auth state
      await supabase.auth.getSession();

      if (!active) return;

      // Clean up any existing channel with the same name to prevent callbacks after subscribe error
      const existingChannels = supabase.getChannels();
      const duplicateChannel = existingChannels.find(c => c.topic === "realtime-threads");
      if (duplicateChannel) {
        await supabase.removeChannel(duplicateChannel);
      }

      if (!active) return;

      channel = supabase
        .channel("realtime-threads")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "messages" },
          () => {
            console.log("Realtime message database change detected in ThreadsList");
            if (!active) return;
            // Trigger transition to refetch threads in background
            startTransition(async () => {
              const res = await fetchThreadsAction();
              if (res.data && active) {
                setThreads(res.data);
              }
            });
          }
        )
        .subscribe((status) => {
          console.log(`ThreadsList realtime subscription status: ${status}`);
        });
    };

    setup();

    return () => {
      active = false;
      if (channel) {
        supabase.removeChannel(channel);
      } else {
        const existing = supabase.getChannels().find(c => c.topic === "realtime-threads");
        if (existing) {
          supabase.removeChannel(existing);
        }
      }
    };
  }, [supabase]);

  // Filter threads based on search query
  const filteredThreads = searchQuery.trim()
    ? threads.filter((thread) => {
        const others = thread.participants?.filter((p: any) => p.profile.id !== currentUserId) ?? [];
        const otherUser = others[0]?.profile;
        const lastMsg = thread.messages?.[thread.messages.length - 1];
        
        const nameMatch = otherUser?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          otherUser?.username?.toLowerCase().includes(searchQuery.toLowerCase());
        const msgMatch = lastMsg?.body?.toLowerCase().includes(searchQuery.toLowerCase());
        
        return nameMatch || msgMatch;
      })
    : threads;

  return (
    <div className="mx-auto max-w-4xl px-6 py-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4 border-b border-white/5 pb-8 text-left">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            Messages
            <span className="bg-brand-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
              {threads.length}
            </span>
          </h1>
          <p className="text-muted-foreground mt-1">Connect with founders and builders.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
            <Input
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-white/5 border-white/10 w-[250px] rounded-xl focus-visible:ring-brand-500/50 text-white"
            />
          </div>
          <button className="h-10 w-10 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center justify-center transition-colors shadow-sm active:scale-95">
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredThreads.length > 0 ? (
          filteredThreads.map((thread) => {
            const others = thread.participants?.filter((p: any) => p.profile.id !== currentUserId) ?? [];
            const otherUser = others[0]?.profile;
            const lastMsg = thread.messages?.[thread.messages.length - 1];
            
            // True unread calculation
            const isUnread = thread.messages?.some(
              (m: any) => m.sender_id !== currentUserId && !m.read_at
            ) ?? false;

            return (
              <Link
                key={thread.id}
                href={`/dashboard/messages/${thread.id}`}
                className="flex items-center gap-4 rounded-[1.5rem] p-5 glass-panel border border-white/5 hover:border-brand-500/30 hover:bg-white/[0.04] transition-all group relative overflow-hidden"
              >
                {isUnread && (
                  <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-pulse" />
                )}

                <div className="relative shrink-0">
                  <Avatar
                    src={otherUser?.avatar_url}
                    name={otherUser?.full_name}
                    size="lg"
                    className="border border-white/10"
                  />
                  {isUnread && (
                    <div className="absolute -bottom-1 -right-1 h-3.5 w-3.5 bg-blue-500 rounded-full border-2 border-background animate-pulse" />
                  )}
                </div>

                <div className="flex-1 min-w-0 text-left">
                  <div className="flex justify-between items-baseline mb-1">
                    <p className={`text-base font-bold truncate group-hover:text-brand-300 transition-colors ${isUnread ? "text-white" : "text-zinc-200"}`}>
                      {otherUser?.full_name ?? otherUser?.username ?? "Unknown"}
                    </p>
                    {lastMsg && (
                      <span className={`shrink-0 text-xs font-semibold ml-2 ${isUnread ? "text-blue-400" : "text-muted-foreground"}`}>
                        {formatRelativeTime(lastMsg.created_at)}
                      </span>
                    )}
                  </div>
                  {lastMsg && (
                    <p className={`text-sm truncate ${isUnread ? "text-zinc-200 font-extrabold" : "text-muted-foreground"}`}>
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
              <Sparkles className="h-8 w-8 text-brand-400 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No messages found</h3>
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
