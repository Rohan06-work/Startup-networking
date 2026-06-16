"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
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
  const params = useParams();

  const activeThreadId = params?.threadId as string | undefined;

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

  // Responsive class: collapse to narrow bar on mobile if a thread is active
  const containerClass = cn(
    "h-full shrink-0 border-r border-slate-200/60 dark:border-zinc-800/60 flex flex-col gap-6 overflow-hidden select-none transition-all duration-300",
    activeThreadId 
      ? "w-20 pr-2 sm:pr-6 sm:w-[280px] md:w-[350px]" 
      : "w-full pr-6 md:w-[350px]"
  );

  return (
    <div className={containerClass}>
      {/* Sidebar Header */}
      <div className={cn("items-center justify-between", activeThreadId ? "hidden sm:flex" : "flex")}>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          Messages
          <span className="bg-indigo-600 dark:bg-indigo-500 text-white text-[10px] px-2.5 py-0.5 rounded-full font-bold">
            {threads.length}
          </span>
        </h1>
        <button className="h-9 w-9 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center justify-center transition-colors shadow-sm active:scale-95 shadow-indigo-500/10">
          <Plus className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Search Row */}
      <div className={cn("relative group", activeThreadId ? "hidden sm:block" : "block")}>
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
        <Input
          placeholder="Search messages..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 h-10 bg-slate-100/80 dark:bg-zinc-900/60 border-slate-200/60 dark:border-zinc-800/80 w-full rounded-xl focus-visible:ring-indigo-500/50 text-slate-900 dark:text-white placeholder:text-slate-400 font-semibold text-xs"
        />
      </div>

      {/* Conversations List */}
      <div className={cn("flex-1 overflow-y-auto pr-1 space-y-3 pb-4 scrollbar-thin", activeThreadId ? "px-1 sm:px-0" : "")}>
        {filteredThreads.length > 0 ? (
          filteredThreads.map((thread) => {
            const others = thread.participants?.filter((p: any) => p.profile.id !== currentUserId) ?? [];
            const otherUser = others[0]?.profile;
            const lastMsg = thread.messages?.[thread.messages.length - 1];
            
            // True unread calculation
            const isUnread = thread.messages?.some(
              (m: any) => m.sender_id !== currentUserId && !m.read_at
            ) ?? false;

            const isActive = thread.id === activeThreadId;

            return (
              <Link
                key={thread.id}
                href={`/dashboard/messages/${thread.id}`}
                className={cn(
                  "flex items-center gap-3.5 rounded-2xl border transition-all duration-200 group relative overflow-hidden",
                  isActive
                    ? "bg-indigo-600/10 dark:bg-indigo-500/15 border-indigo-500/30 dark:border-indigo-500/40 shadow-xs"
                    : "bg-white/60 dark:bg-zinc-900/40 border-slate-200/50 dark:border-zinc-800/60 hover:bg-white dark:hover:bg-zinc-900/70 hover:border-indigo-500/30 dark:hover:border-indigo-500/25",
                  activeThreadId ? "justify-center sm:justify-start p-2 sm:p-4" : "p-4"
                )}
              >
                {isUnread && (
                  <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.8)] animate-pulse" />
                )}

                <div className="relative shrink-0">
                  <Avatar
                    src={otherUser?.avatar_url}
                    name={otherUser?.full_name}
                    size="md"
                    className="border border-slate-200/50 dark:border-zinc-800"
                  />
                  {isUnread && (
                    <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-indigo-600 rounded-full border-2 border-background animate-pulse" />
                  )}
                </div>

                <div className={cn("flex-1 min-w-0 text-left", activeThreadId ? "hidden sm:block" : "block")}>
                  <div className="flex justify-between items-baseline mb-0.5">
                    <p className={cn(
                      "text-xs font-bold truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors",
                      isActive 
                        ? "text-indigo-650 dark:text-indigo-400 font-black" 
                        : isUnread 
                          ? "text-slate-900 dark:text-white font-black" 
                          : "text-slate-700 dark:text-zinc-300"
                    )}>
                      {otherUser?.full_name ?? otherUser?.username ?? "Unknown"}
                    </p>
                    {lastMsg && (
                      <span className={cn(
                        "shrink-0 text-[10px] ml-2 font-bold",
                        isUnread ? "text-indigo-650 dark:text-indigo-400" : "text-slate-400 dark:text-zinc-500"
                      )}>
                        {formatRelativeTime(lastMsg.created_at)}
                      </span>
                    )}
                  </div>
                  {lastMsg && (
                    <p className={cn(
                      "text-xs truncate leading-snug",
                      isUnread 
                        ? "text-slate-900 dark:text-zinc-100 font-bold" 
                        : "text-slate-500 dark:text-zinc-400"
                    )}>
                      {lastMsg.body}
                    </p>
                  )}
                </div>
              </Link>
            );
          })
        ) : (
          <div className="py-12 px-4 text-center border border-slate-200/60 dark:border-zinc-800/60 rounded-2xl bg-white/30 dark:bg-zinc-900/20">
            <h4 className="text-xs font-bold text-slate-800 dark:text-white">No results</h4>
            <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-1">Start a conversation from a builder profile.</p>
          </div>
        )}
      </div>
    </div>
  );
}
