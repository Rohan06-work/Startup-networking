"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Inbox, Loader2, MessageCircle, Plus, Search, Trash2, UserPlus, Users } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { formatRelativeTime, cn } from "@/lib/utils/helpers";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { deleteThread, fetchThreadsAction, updateThreadCategory } from "@/lib/actions/message.actions";
import type { ThreadInboxCategory } from "@/lib/validations/schemas";
import { PlatformIntelligenceService } from "@/src/domain/services/PlatformIntelligenceService";

interface ThreadsListProps {
  initialThreads: any[];
  currentUserId: string;
}

const inboxCategories: Array<{
  value: ThreadInboxCategory;
  label: string;
  icon: typeof Inbox;
}> = [
  { value: "primary", label: "Primary", icon: Inbox },
  { value: "general", label: "General", icon: Users },
  { value: "requests", label: "Requests", icon: UserPlus },
];

export function ThreadsList({ initialThreads, currentUserId }: ThreadsListProps) {
  const [threads, setThreads] = useState(initialThreads);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<ThreadInboxCategory>("primary");
  const [busyThreadId, setBusyThreadId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const supabase = createClient();
  const params = useParams();
  const router = useRouter();

  const activeThreadId = params?.threadId as string | undefined;

  const getCurrentParticipant = (thread: any) =>
    thread.participants?.find((p: any) => p.profile?.id === currentUserId);

  const getThreadCategory = (thread: any): ThreadInboxCategory => {
    const category = getCurrentParticipant(thread)?.inbox_category;
    return inboxCategories.some((item) => item.value === category) ? category : "primary";
  };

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
          (payload) => {
            console.log("Realtime message database change detected in ThreadsList:", payload.eventType);
            if (!active) return;

            // Instantly update UI locally if it is a new message (INSERT)
            if (payload.eventType === "INSERT") {
              const newMessage = payload.new as any;
              setThreads((current) => {
                const threadIndex = current.findIndex((t) => t.id === newMessage.thread_id);
                if (threadIndex === -1) return current;

                const thread = current[threadIndex];
                const msgExists = thread.messages?.some((m: any) => m.id === newMessage.id);
                const updatedMessages = msgExists 
                  ? thread.messages 
                  : [...(thread.messages || []), newMessage];

                const updatedThread = {
                  ...thread,
                  messages: updatedMessages,
                  updated_at: newMessage.created_at
                };

                const nextThreads = [...current];
                nextThreads.splice(threadIndex, 1);
                return [updatedThread, ...nextThreads];
              });
            }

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

  const categoryCounts = inboxCategories.reduce<Record<ThreadInboxCategory, number>>(
    (acc, category) => {
      acc[category.value] = threads.filter((thread) => getThreadCategory(thread) === category.value).length;
      return acc;
    },
    { primary: 0, general: 0, requests: 0 }
  );

  const visibleThreads = threads.filter((thread) => getThreadCategory(thread) === activeCategory);

  // Filter threads based on search query
  const filteredThreads = searchQuery.trim()
    ? visibleThreads.filter((thread) => {
        const others = thread.participants?.filter((p: any) => p.profile.id !== currentUserId) ?? [];
        const otherUser = others[0]?.profile;
        const lastMsg = thread.messages?.[thread.messages.length - 1];
        
        const nameMatch = otherUser?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          otherUser?.username?.toLowerCase().includes(searchQuery.toLowerCase());
        const msgMatch = lastMsg?.body?.toLowerCase().includes(searchQuery.toLowerCase());
        
        return nameMatch || msgMatch;
      })
    : visibleThreads;
  const getSynergyScore = (thread: any) => {
    try {
      const me = thread.participants?.find((p: any) => p.profile?.id === currentUserId)?.profile;
      const other = thread.participants?.find((p: any) => p.profile?.id !== currentUserId)?.profile;
      if (!me || !other) return null;

      const meSignal = {
        id: me.id,
        role: me.role || "candidate",
        bio: me.bio,
        location: me.location,
        open_to_connect: me.open_to_connect ?? true,
        tags: me.tags ? me.tags.map((t: any) => t.tag?.name).filter(Boolean) : []
      };

      const otherSignal = {
        id: other.id,
        role: other.role || "candidate",
        bio: other.bio,
        location: other.location,
        open_to_connect: other.open_to_connect ?? true,
        tags: other.tags ? other.tags.map((t: any) => t.tag?.name).filter(Boolean) : []
      };

      const platformIntel = new PlatformIntelligenceService();
      const result = platformIntel.scoreFounderMatch(meSignal, otherSignal);
      return Math.round(result.score * 100);
    } catch (e) {
      console.error("Failed to calculate synergy in sidebar:", e);
      return null;
    }
  };

  const handleCategoryChange = (threadId: string, category: ThreadInboxCategory) => {
    const previousThreads = threads;
    setBusyThreadId(threadId);
    setThreads((current) =>
      current.map((thread) => {
        if (thread.id !== threadId) return thread;

        return {
          ...thread,
          participants: thread.participants?.map((participant: any) =>
            participant.profile?.id === currentUserId
              ? { ...participant, inbox_category: category }
              : participant
          ),
        };
      })
    );

    startTransition(async () => {
      const res = await updateThreadCategory(threadId, category);
      if (res.error) {
        setThreads(previousThreads);
        alert(`Failed to move chat: ${res.error}`);
      }
      setBusyThreadId(null);
    });
  };

  const handleDeleteThread = (threadId: string) => {
    const confirmed = window.confirm("Delete this chat from your inbox?");
    if (!confirmed) return;

    const previousThreads = threads;
    setBusyThreadId(threadId);
    setThreads((current) => current.filter((thread) => thread.id !== threadId));

    startTransition(async () => {
      const res = await deleteThread(threadId);
      if (res.error) {
        setThreads(previousThreads);
        alert(`Failed to delete chat: ${res.error}`);
      } else if (threadId === activeThreadId) {
        router.push("/dashboard/messages");
      }
      setBusyThreadId(null);
    });
  };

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

      <div className={cn("grid grid-cols-3 gap-1 rounded-2xl bg-slate-100/80 p-1 dark:bg-zinc-900/70", activeThreadId ? "hidden sm:grid" : "grid")}>
        {inboxCategories.map((category) => {
          const Icon = category.icon;
          const active = activeCategory === category.value;

          return (
            <button
              key={category.value}
              type="button"
              onClick={() => setActiveCategory(category.value)}
              className={cn(
                "flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[10px] font-black transition-all",
                active
                  ? "bg-white text-indigo-650 shadow-sm dark:bg-zinc-950 dark:text-indigo-300"
                  : "text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{category.label}</span>
              <span className={cn("rounded-full px-1.5 py-0.5 text-[9px]", active ? "bg-indigo-50 dark:bg-indigo-500/15" : "bg-white/70 dark:bg-zinc-800")}>
                {categoryCounts[category.value]}
              </span>
            </button>
          );
        })}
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
            const synergyScore = getSynergyScore(thread);

            return (
              <div
                key={thread.id}
                className={cn(
                  "flex items-center gap-2 rounded-2xl border transition-all duration-200 group relative overflow-hidden",
                  isActive
                    ? "bg-indigo-600/10 dark:bg-indigo-500/15 border-indigo-500/30 dark:border-indigo-500/40 shadow-xs"
                    : "bg-white/60 dark:bg-zinc-900/40 border-slate-200/50 dark:border-zinc-800/60 hover:bg-white dark:hover:bg-zinc-900/70 hover:border-indigo-500/30 dark:hover:border-indigo-500/25",
                  activeThreadId ? "justify-center sm:justify-start p-2 sm:p-3" : "p-3"
                )}
              >
                {isUnread && (
                  <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.8)] animate-pulse" />
                )}

                <Link
                  href={`/dashboard/messages/${thread.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3.5"
                >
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
                    
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {synergyScore !== null && (
                        <span className={cn(
                          "text-[9px] font-black px-1.5 py-0.5 rounded-md leading-none border uppercase tracking-wider shrink-0 transition-all",
                          synergyScore >= 80 
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-450 dark:bg-emerald-500/5"
                            : synergyScore >= 60 
                              ? "bg-indigo-500/10 text-indigo-600 border-indigo-500/20 dark:text-indigo-400 dark:bg-indigo-500/5"
                              : "bg-slate-500/10 text-slate-600 border-slate-500/20 dark:text-zinc-400 dark:bg-zinc-850/20"
                        )}>
                          {synergyScore}% Fit
                        </span>
                      )}
                      {lastMsg && (
                        <p className={cn(
                          "text-xs truncate leading-snug flex-1",
                          isUnread 
                            ? "text-slate-900 dark:text-zinc-100 font-bold" 
                            : "text-slate-500 dark:text-zinc-400"
                        )}>
                          {lastMsg.body}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>

                <div className={cn("items-center gap-1", activeThreadId ? "hidden sm:flex" : "flex")}>
                  <select
                    aria-label="Move chat"
                    value={getThreadCategory(thread)}
                    disabled={busyThreadId === thread.id || isPending}
                    onChange={(event) => handleCategoryChange(thread.id, event.target.value as ThreadInboxCategory)}
                    className="max-w-20 rounded-lg border border-slate-200 bg-white/80 px-2 py-1 text-[10px] font-black text-slate-600 outline-none transition-colors hover:border-indigo-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                  >
                    {inboxCategories.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    title="Delete chat"
                    aria-label="Delete chat"
                    disabled={busyThreadId === thread.id || isPending}
                    onClick={() => handleDeleteThread(thread.id)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                  >
                    {busyThreadId === thread.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-12 px-4 text-center border border-slate-200/60 dark:border-zinc-800/60 rounded-2xl bg-white/30 dark:bg-zinc-900/20">
            <MessageCircle className="mx-auto mb-3 h-6 w-6 text-slate-300 dark:text-zinc-650" />
            <h4 className="text-xs font-bold text-slate-800 dark:text-white">No {activeCategory} chats</h4>
            <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-1">Start a conversation from a builder profile.</p>
          </div>
        )}
      </div>
    </div>
  );
}
