"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Inbox, Loader2, MessageCircle, Plus, Search, Trash2, UserPlus, Users, X } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { formatRelativeTime, cn } from "@/lib/utils/helpers";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { deleteThread, fetchThreadsAction, startConversation, updateThreadCategory } from "@/lib/actions/message.actions";
import { searchMentionProfiles } from "@/lib/actions/message-premium.actions";
import type { ThreadInboxCategory } from "@/lib/validations/schemas";
import { useRealtimePresence } from "@/hooks/useRealtimePresence";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "@/components/ui/use-toast";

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
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [busyThreadId, setBusyThreadId] = useState<string | null>(null);
  const [showNewChat, setShowNewChat] = useState(false);
  const [newChatQuery, setNewChatQuery] = useState("");
  const [newChatResults, setNewChatResults] = useState<Array<{ id: string; username: string; full_name: string | null; avatar_url: string | null }>>([]);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [startingUserId, setStartingUserId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const supabase = useMemo(() => createClient(), []);
  const refetchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const params = useParams();
  const router = useRouter();
  const { profile } = useUserStore();

  useEffect(() => {
    setThreads(initialThreads);
  }, [initialThreads]);

  // Track online presence across all threads
  const presenceUser = useMemo(
    () =>
      profile
        ? ({ id: profile.id, full_name: profile.full_name, username: profile.username } as any)
        : ({ id: currentUserId, full_name: "", username: "" } as any),
    [profile, currentUserId]
  );

  const { onlineUsers } = useRealtimePresence(`global:messages`, presenceUser);

  const activeThreadId = params?.threadId as string | undefined;

  const getCurrentParticipant = (thread: any) =>
    thread.participants?.find((p: any) => p.profile_id === currentUserId || p.profile?.id === currentUserId);

  const getThreadCategory = (thread: any): ThreadInboxCategory => {
    const category = getCurrentParticipant(thread)?.inbox_category;
    return inboxCategories.some((item) => item.value === category) ? category : "primary";
  };

  // Search users when New Chat panel is open
  useEffect(() => {
    if (!showNewChat) return;
    let active = true;
    const timer = setTimeout(async () => {
      setSearchingUsers(true);
      const res = await searchMentionProfiles(newChatQuery.trim());
      if (active && res.data) {
        setNewChatResults(res.data.filter((u) => u.id !== currentUserId));
      }
      if (active) setSearchingUsers(false);
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [showNewChat, newChatQuery, currentUserId]);

  useEffect(() => {
    let active = true;
    let channel: any = null;

    const setup = async () => {
      await supabase.auth.getSession();
      if (!active) return;

      const existingChannels = supabase.getChannels();
      const duplicateChannel = existingChannels.find(
        (c: any) => c.topic === "realtime:realtime-threads" || c.topic === "realtime-threads"
      );
      if (duplicateChannel) {
        await supabase.removeChannel(duplicateChannel);
      }

      if (!active) return;

      channel = supabase
        .channel("realtime-threads")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "messages" },
          (payload: any) => {
            if (!active) return;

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
                  updated_at: newMessage.created_at,
                };

                const nextThreads = [...current];
                nextThreads.splice(threadIndex, 1);
                return [updatedThread, ...nextThreads];
              });
            } else if (payload.eventType === "UPDATE") {
              const updatedMessage = payload.new as any;
              setThreads((current) =>
                current.map((thread) => {
                  if (thread.id !== updatedMessage.thread_id) return thread;
                  return {
                    ...thread,
                    messages: (thread.messages || []).map((m: any) =>
                      m.id === updatedMessage.id ? { ...m, ...updatedMessage } : m
                    ),
                  };
                })
              );
            }

            // Debounce full refetch to coalesce bursts (e.g. marking many messages read)
            if (refetchTimerRef.current) {
              clearTimeout(refetchTimerRef.current);
            }
            refetchTimerRef.current = setTimeout(() => {
              if (!active) return;
              startTransition(async () => {
                const res = await fetchThreadsAction();
                if (res.data && active) {
                  setThreads(res.data);
                }
              });
            }, 800);
          }
        )
        .subscribe();
    };

    setup();

    return () => {
      active = false;
      if (refetchTimerRef.current) {
        clearTimeout(refetchTimerRef.current);
      }
      if (channel) {
        supabase.removeChannel(channel);
      } else {
        const existing = supabase
          .getChannels()
          .find((c: any) => c.topic === "realtime:realtime-threads" || c.topic === "realtime-threads");
        if (existing) {
          supabase.removeChannel(existing);
        }
      }
    };
  }, [supabase]);

  const categoryCounts = useMemo(
    () =>
      inboxCategories.reduce<Record<ThreadInboxCategory, number>>(
        (acc, category) => {
          acc[category.value] = threads.filter((thread) => getThreadCategory(thread) === category.value).length;
          return acc;
        },
        { primary: 0, general: 0, requests: 0 }
      ),
    [threads, currentUserId]
  );

  const getLatestMessage = (thread: any) => {
    const msgs = thread.messages ?? [];
    if (msgs.length === 0) return null;
    return msgs.reduce((latest: any, m: any) =>
      new Date(m.created_at).getTime() > new Date(latest.created_at).getTime() ? m : latest
    );
  };

  const getUnreadCount = (thread: any) =>
    (thread.messages ?? []).filter((m: any) => m.sender_id !== currentUserId && !m.read_at).length;

  const totalUnreadCount = useMemo(
    () => threads.reduce((sum, thread) => sum + getUnreadCount(thread), 0),
    [threads, currentUserId]
  );

  const filteredThreads = useMemo(() => {
    const visible = threads.filter((thread) => {
      if (getThreadCategory(thread) !== activeCategory) return false;
      if (unreadOnly && getUnreadCount(thread) === 0) return false;
      return true;
    });

    const query = searchQuery.trim().toLowerCase();
    if (!query) return visible;

    return visible.filter((thread) => {
      const others = thread.participants?.filter((p: any) => p.profile?.id !== currentUserId) ?? [];
      const otherUser = others[0]?.profile;
      const lastMsg = getLatestMessage(thread);

      const nameMatch =
        otherUser?.full_name?.toLowerCase().includes(query) ||
        otherUser?.username?.toLowerCase().includes(query);
      const msgMatch = lastMsg?.body?.toLowerCase().includes(query);

      return Boolean(nameMatch || msgMatch);
    });
  }, [threads, activeCategory, unreadOnly, searchQuery, currentUserId]);

  const handleStartConversation = async (otherUserId: string) => {
    setStartingUserId(otherUserId);
    const res = await startConversation(otherUserId);
    setStartingUserId(null);
    if (res.error || !res.data?.threadId) {
      toast({
        title: "Could not start conversation",
        description: res.error || "Please try again.",
        variant: "destructive",
      });
      return;
    }
    setShowNewChat(false);
    setNewChatQuery("");
    router.push(`/dashboard/messages/${res.data.threadId}`);
    startTransition(async () => {
      const refreshed = await fetchThreadsAction();
      if (refreshed.data) setThreads(refreshed.data);
    });
  };

  const handleMarkThreadOpenedLocally = (threadId: string) => {
    const now = new Date().toISOString();
    setThreads((current) =>
      current.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: (t.messages || []).map((m: any) =>
                m.sender_id !== currentUserId && !m.read_at ? { ...m, read_at: now } : m
              ),
            }
          : t
      )
    );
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
        toast({ title: "Failed to move chat", description: res.error, variant: "destructive" });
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
        toast({ title: "Failed to delete chat", description: res.error, variant: "destructive" });
      } else if (threadId === activeThreadId) {
        router.push("/dashboard/messages");
      }
      setBusyThreadId(null);
    });
  };

  // Responsive class: collapse to narrow bar on mobile if a thread is active
  const containerClass = cn(
    "h-full shrink-0 border-r border-slate-200/40 dark:border-border/60 flex flex-col gap-5 overflow-hidden select-none transition-all duration-300 bg-white/40 dark:bg-background/80 backdrop-blur-xl",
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
            {totalUnreadCount > 0 ? `${totalUnreadCount} new` : threads.length}
          </span>
        </h1>
        <button
          type="button"
          onClick={() => setShowNewChat((prev) => !prev)}
          title={showNewChat ? "Close new message" : "New message"}
          aria-label={showNewChat ? "Close new message" : "New message"}
          className={cn(
            "h-9 w-9 rounded-xl flex items-center justify-center transition-all shadow-sm active:scale-95",
            showNewChat
              ? "bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:text-zinc-200"
              : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/10"
          )}
        >
          {showNewChat ? <X className="h-4 w-4" /> : <Plus className="h-4.5 w-4.5" />}
        </button>
      </div>

      {/* Inline New Conversation Picker */}
      {showNewChat && (
        <div className={cn("rounded-2xl border border-indigo-500/25 bg-indigo-50/40 dark:bg-indigo-950/20 p-3 space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-200", activeThreadId ? "hidden sm:block" : "block")}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Start New Chat
            </span>
            <button
              type="button"
              onClick={() => setShowNewChat(false)}
              className="text-[10px] font-bold text-muted-foreground hover:text-foreground"
            >
              Esc
            </button>
          </div>
          <Input
            autoFocus
            placeholder="Search founder or builder by name..."
            value={newChatQuery}
            onChange={(e: any) => setNewChatQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setShowNewChat(false);
            }}
            className="h-9 bg-white/90 dark:bg-zinc-950/80 border-slate-200/70 dark:border-zinc-800 rounded-xl text-xs"
          />
          <div className="max-h-44 overflow-y-auto space-y-1">
            {searchingUsers ? (
              <div className="flex items-center gap-2 px-2 py-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Searching members...
              </div>
            ) : newChatResults.length > 0 ? (
              newChatResults.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  disabled={startingUserId === member.id}
                  onClick={() => handleStartConversation(member.id)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left hover:bg-white dark:hover:bg-zinc-900 transition-colors disabled:opacity-60"
                >
                  <Avatar src={member.avatar_url} name={member.full_name ?? member.username} size="xs" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold truncate text-slate-900 dark:text-white">
                      {member.full_name || member.username}
                    </p>
                    <p className="text-[10px] text-muted-foreground truncate">@{member.username}</p>
                  </div>
                  {startingUserId === member.id && <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />}
                </button>
              ))
            ) : (
              <p className="px-2 py-2 text-[11px] text-muted-foreground">
                No matching members found.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Search Row */}
      <div className={cn("relative group", activeThreadId ? "hidden sm:block" : "block")}>
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-indigo-500 transition-colors" />
        <Input
          placeholder="Search messages or people..."
          value={searchQuery}
          onChange={(e: any) => setSearchQuery(e.target.value)}
          className="pl-9 pr-8 h-10 bg-slate-100/80 dark:bg-card/60 border-slate-200/60 dark:border-border/80 w-full rounded-xl focus-visible:ring-indigo-500/50 text-slate-900 dark:text-white placeholder:text-muted-foreground font-semibold text-xs"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 rounded"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className={cn("grid grid-cols-3 gap-1 rounded-2xl bg-slate-100/80 p-1 dark:bg-card/70", activeThreadId ? "hidden sm:grid" : "grid")}>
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
                  : "text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-foreground"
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

      {/* Community Channels Shortcut (Slack / Discord Style) */}
      <div className={cn("space-y-1 pb-2 border-b border-slate-200/50 dark:border-border/50", activeThreadId ? "hidden sm:block" : "block")}>
        <p className="px-2 text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500 mb-1 flex items-center justify-between">
          <span># Community Channels</span>
        </p>
        <Link
          href="/dashboard/community?channel=general-chat"
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <span className="text-muted-foreground dark:text-zinc-500 font-extrabold text-sm">#</span>
          <span className="truncate">general-chat</span>
        </Link>
        <Link
          href="/dashboard/community?channel=cofounder-matching"
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <span className="text-muted-foreground dark:text-zinc-500 font-extrabold text-sm">#</span>
          <span className="truncate">cofounder-matching</span>
        </Link>
        <Link
          href="/dashboard/community?channel=ai-shipyard"
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <span className="text-muted-foreground dark:text-zinc-500 font-extrabold text-sm">#</span>
          <span className="truncate">ai-shipyard</span>
        </Link>
      </div>

      {/* Conversations List Header */}
      <div className={cn("px-2 items-center justify-between -mb-1", activeThreadId ? "hidden sm:flex" : "flex")}>
        <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500">
          Direct Messages
        </p>
        <button
          type="button"
          onClick={() => setUnreadOnly((prev) => !prev)}
          className={cn(
            "px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors border",
            unreadOnly
              ? "bg-indigo-600 text-white border-indigo-600"
              : "border-slate-200/70 dark:border-zinc-800 text-muted-foreground hover:text-foreground"
          )}
        >
          Unread{totalUnreadCount > 0 ? ` (${totalUnreadCount})` : ""}
        </button>
      </div>

      {/* Conversations List */}
      <div className={cn("flex-1 overflow-y-auto pr-1 space-y-2 pb-4 scrollbar-thin", activeThreadId ? "px-1 sm:px-0" : "")}>
        {filteredThreads.length > 0 ? (
          filteredThreads.map((thread) => {
            const others = thread.participants?.filter((p: any) => p.profile?.id !== currentUserId) ?? [];
            const otherUser = others[0]?.profile;
            const lastMsg = getLatestMessage(thread);
            const unreadCount = getUnreadCount(thread);
            const isUnread = unreadCount > 0;
            const isActive = thread.id === activeThreadId;

            return (
              <div
                key={thread.id}
                className={cn(
                  "flex items-center gap-2 rounded-2xl border transition-all duration-200 group relative overflow-hidden text-left",
                  isActive
                    ? "bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-transparent border-blue-500/30 dark:border-blue-500/40 shadow-xs"
                    : "bg-slate-50/40 dark:bg-card/30 border-slate-200/50 dark:border-border/60 hover:bg-white dark:hover:bg-card/80 dark:bg-card/80 hover:border-blue-500/30 dark:hover:border-blue-500/25",
                  activeThreadId ? "justify-center sm:justify-start p-2 sm:p-2.5" : "p-2.5"
                )}
              >
                {isUnread && (
                  <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-blue-500 to-indigo-600 shadow-[0_0_12px_rgba(59,130,246,0.8)] animate-pulse" />
                )}

                <Link
                  href={`/dashboard/messages/${thread.id}`}
                  onClick={() => handleMarkThreadOpenedLocally(thread.id)}
                  className="flex min-w-0 flex-1 items-center gap-3.5"
                >
                  <div className="relative shrink-0">
                    <Avatar
                      src={otherUser?.avatar_url}
                      name={otherUser?.full_name}
                      size="md"
                      className={cn(
                        "border transition-all duration-200",
                        isActive
                          ? "border-indigo-400/50 dark:border-indigo-500/50 ring-2 ring-indigo-500/20"
                          : "border-slate-200/50 dark:border-zinc-800"
                      )}
                    />
                    {otherUser?.id && onlineUsers[otherUser.id] ? (
                      <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 shadow-[0_0_6px_rgba(16,185,129,0.6)]" />
                    ) : isUnread ? (
                      <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-indigo-600 rounded-full border-2 border-white dark:border-zinc-900 animate-pulse" />
                    ) : null}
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
                          isUnread ? "text-indigo-650 dark:text-indigo-400" : "text-muted-foreground dark:text-zinc-500"
                        )}>
                          {formatRelativeTime(lastMsg.created_at)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 mt-0.5">
                      {lastMsg ? (
                        <p className={cn(
                          "text-xs truncate leading-snug flex-1",
                          isUnread
                            ? "text-slate-900 dark:text-zinc-100 font-bold"
                            : "text-slate-500 dark:text-zinc-400"
                        )}>
                          {lastMsg.sender_id === currentUserId ? "You: " : ""}
                          {lastMsg.body || (lastMsg.attachments?.length ? "Sent an attachment" : "")}
                        </p>
                      ) : (
                        <p className="text-xs italic text-muted-foreground/70 truncate flex-1">
                          No messages yet
                        </p>
                      )}
                      {unreadCount > 0 && (
                        <span className="shrink-0 min-w-4 h-4 px-1 rounded-full bg-indigo-600 text-white text-[9px] font-black flex items-center justify-center">
                          {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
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
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                  >
                    {busyThreadId === thread.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-12 px-4 text-center border border-slate-200/60 dark:border-border/60 rounded-2xl bg-white/30 dark:bg-card/20">
            <MessageCircle className="mx-auto mb-3 h-6 w-6 text-muted-foreground dark:text-zinc-650" />
            <h4 className="text-xs font-bold text-slate-800 dark:text-white">No {activeCategory} chats</h4>
            <p className="text-[10px] text-muted-foreground dark:text-zinc-500 mt-1">Start a conversation from a builder profile.</p>
          </div>
        )}
      </div>
    </div>
  );
}
