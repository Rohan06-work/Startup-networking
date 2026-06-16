"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { MessageSquare, Search, Plus, Sparkles } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { formatRelativeTime, cn } from "@/lib/utils/helpers";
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
    <div className="mx-auto max-w-4xl px-6 py-8 animate-fade-in text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4 border-b border-slate-200/50 dark:border-zinc-800/50 pb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            Messages
            <span className="bg-indigo-600 dark:bg-indigo-500 text-white text-xs px-2.5 py-0.5 rounded-full font-bold">
              {threads.length}
            </span>
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 mt-1.5 text-sm font-semibold">Connect with founders and builders.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <Input
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-slate-100/80 dark:bg-zinc-900/60 border-slate-200/60 dark:border-zinc-800/80 w-[250px] rounded-xl focus-visible:ring-indigo-500/50 text-slate-900 dark:text-white placeholder:text-slate-400 font-semibold"
            />
          </div>
          <button className="h-10 w-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center justify-center transition-colors shadow-sm active:scale-95 shadow-indigo-500/10">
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
                className="flex items-center gap-4 rounded-3xl p-5 bg-white/70 dark:bg-zinc-900/40 border border-slate-200/60 dark:border-zinc-800/60 hover:bg-white dark:hover:bg-zinc-900/80 hover:border-indigo-500/40 dark:hover:border-indigo-500/30 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)] transition-all duration-300 group relative overflow-hidden"
              >
                {isUnread && (
                  <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.8)] animate-pulse" />
                )}

                <div className="relative shrink-0">
                  <Avatar
                    src={otherUser?.avatar_url}
                    name={otherUser?.full_name}
                    size="lg"
                    className="border border-slate-200/50 dark:border-zinc-800"
                  />
                  {isUnread && (
                    <div className="absolute -bottom-1 -right-1 h-3.5 w-3.5 bg-indigo-600 rounded-full border-2 border-background animate-pulse" />
                  )}
                </div>

                <div className="flex-1 min-w-0 text-left">
                  <div className="flex justify-between items-baseline mb-1">
                    <p className={cn(
                      "text-base font-bold truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors",
                      isUnread 
                        ? "text-slate-900 dark:text-white font-black" 
                        : "text-slate-700 dark:text-zinc-300 font-bold"
                    )}>
                      {otherUser?.full_name ?? otherUser?.username ?? "Unknown"}
                    </p>
                    {lastMsg && (
                      <span className={cn(
                        "shrink-0 text-xs ml-2 font-bold",
                        isUnread ? "text-indigo-600 dark:text-indigo-400" : "text-slate-450 dark:text-zinc-500"
                      )}>
                        {formatRelativeTime(lastMsg.created_at)}
                      </span>
                    )}
                  </div>
                  {lastMsg && (
                    <p className={cn(
                      "text-sm truncate",
                      isUnread 
                        ? "text-slate-900 dark:text-zinc-100 font-black" 
                        : "text-slate-500 dark:text-zinc-400 font-semibold"
                    )}>
                      {lastMsg.body}
                    </p>
                  )}
                </div>
              </Link>
            );
          })
        ) : (
          <div className="py-20 text-center bg-white/70 dark:bg-zinc-900/40 border border-slate-200/60 dark:border-zinc-800/60 rounded-[2.5rem] shadow-sm backdrop-blur-xl">
            <div className="h-16 w-16 bg-slate-100 dark:bg-zinc-800/50 border border-slate-200/50 dark:border-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-4 text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-8 w-8 animate-pulse" />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">No messages found</h3>
            <p className="text-slate-500 dark:text-zinc-400 max-w-sm mx-auto mb-6 font-semibold">
              Start networking by visiting a founder's profile or applying to a startup.
            </p>
            <Link href="/dashboard/startups">
              <button className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl text-xs hover:scale-105 active:scale-95 transition-all shadow-md">
                Discover Startups
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
