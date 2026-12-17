"use client";

import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { Pin, ChevronLeft, Search, ChevronDown, Sparkles, Bookmark, ExternalLink, X } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { useRealtimeMessages } from "@/hooks/useRealtimeMessages";
import { useRealtimePresence } from "@/hooks/useRealtimePresence";
import { ProfileHoverCard } from "@/components/shared/ProfileHoverCard";
import { sendMessage, generateAiSmartRepliesAction, markThreadRead } from "@/lib/actions/message.actions";
import {
  pinMessage,
  unpinMessage,
  editMessage,
  deleteMessage,
  toggleMessageBookmark,
} from "@/lib/actions/message-premium.actions";
import { PaywallModal } from "@/components/shared/PaywallModal";
import { cn } from "@/lib/utils/helpers";
import { createClient } from "@/lib/supabase/client";
import { MessageBubble } from "./MessageBubble";
import { MessageComposer } from "./MessageComposer";
import { PinnedMessages } from "./PinnedMessages";
import { toast } from "@/components/ui/use-toast";
import type { Profile } from "@/types/app.types";
import Link from "next/link";
import { format, isToday, isYesterday, isSameDay } from "date-fns";

interface MessageThreadProps {
  threadId: string;
  initialMessages: Message[];
  currentUser: Profile & { tags?: string[] };
  otherParticipants: Array<Profile & { tags?: string[] }>;
}

interface Message {
  id: string;
  body: string;
  sender_id: string;
  read_at: string | null;
  created_at: string;
  pinned_at?: string | null;
  is_edited?: boolean;
  edited_at?: string | null;
  reply_to_id?: string | null;
  is_deleted?: boolean;
  status?: "sending" | "sent" | "failed";
  sender?: Pick<Profile, "id" | "username" | "full_name" | "avatar_url" | "custom_status_emoji" | "custom_status_text">;
  attachments?: Array<{ name: string; url: string; type: string }>;
  reactions?: Array<{ id: string; emoji: string; user_id: string; user?: { full_name: string | null; username: string } }>;
}

function DateSeparator({ date }: { date: Date }) {
  let label: string;
  if (isToday(date)) {
    label = "Today";
  } else if (isYesterday(date)) {
    label = "Yesterday";
  } else {
    label = format(date, "EEEE, MMMM d, yyyy");
  }

  return (
    <div className="flex items-center gap-4 py-4 px-2">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-200/80 dark:via-zinc-700/80 to-transparent" />
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground dark:text-zinc-500 select-none bg-slate-50/50 dark:bg-card/50 px-3 py-1 rounded-full border border-slate-200/50 dark:border-border/50">
        {label}
      </span>
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-200/80 dark:via-zinc-700/80 to-transparent" />
    </div>
  );
}

export function MessageThread({
  threadId,
  initialMessages,
  currentUser,
  otherParticipants,
}: MessageThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const prevLastMessageIdRef = useRef<string | undefined>(initialMessages[initialMessages.length - 1]?.id);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [searchQuery, setSearchQuery] = useState("");
  const [showPaywall, setShowPaywall] = useState(false);
  const [aiReplies, setAiReplies] = useState<string[]>([]);
  const [loadingAiReplies, setLoadingAiReplies] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
  const [replyingToMessage, setReplyingToMessage] = useState<Message | null>(null);
  const [showPinnedPanel, setShowPinnedPanel] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);

  const supabase = useMemo(() => createClient(), []);
  const targetProfile = otherParticipants[0];

  const participantMap = useMemo(
    () => Object.fromEntries(otherParticipants.map((p) => [p.id, p])),
    [otherParticipants]
  );
  const participantMapRef = useRef(participantMap);
  const currentUserRef = useRef(currentUser);
  useEffect(() => {
    participantMapRef.current = participantMap;
    currentUserRef.current = currentUser;
  }, [participantMap, currentUser]);

  // Track scroll position for scroll-to-bottom FAB & smart auto-scroll
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
    isNearBottomRef.current = distanceFromBottom <= 180;
    setShowScrollToBottom(distanceFromBottom > 120);
  }, []);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    bottomRef.current?.scrollIntoView({ behavior });
  }, []);

  const jumpToMessage = useCallback((msgId: string) => {
    const el = document.getElementById(msgId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightedMessageId(msgId);
    setTimeout(() => {
      setHighlightedMessageId((curr) => (curr === msgId ? null : curr));
    }, 1800);
  }, []);

  // Sync prop updates when switching threads
  useEffect(() => {
    setMessages(initialMessages);
    setSearchQuery("");
    setShowSearch(false);
    setShowBookmarkedOnly(false);
    setReplyingToMessage(null);
    prevLastMessageIdRef.current = initialMessages[initialMessages.length - 1]?.id;
    requestAnimationFrame(() => {
      bottomRef.current?.scrollIntoView({ behavior: "auto" });
    });
  }, [threadId, initialMessages]);

  // Load Bookmarks on thread select
  useEffect(() => {
    let active = true;
    const fetchBookmarks = async () => {
      const { data } = await (supabase as any)
        .from("message_bookmarks")
        .select("message_id")
        .eq("user_id", currentUser.id)
        .eq("thread_id", threadId);

      if (active && data) {
        setBookmarkedIds(new Set((data as any[]).map((b) => b.message_id)));
      }
    };
    fetchBookmarks();
    return () => {
      active = false;
    };
  }, [threadId, currentUser.id, supabase]);

  const filteredMessages = useMemo(() => {
    let list = messages;
    if (showBookmarkedOnly) {
      list = list.filter((m) => bookmarkedIds.has(m.id));
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((m) => m.body?.toLowerCase().includes(q));
    }
    return list;
  }, [messages, showBookmarkedOnly, bookmarkedIds, searchQuery]);

  const lastMessage = messages[messages.length - 1];
  const isLastMessageFromOther = Boolean(lastMessage && lastMessage.sender_id !== currentUser.id);

  const handleRealtimeNewMessage = useCallback(
    (newMessage: Message) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMessage.id)) return prev;

        // Reconcile optimistic message sent by current user
        if (newMessage.sender_id === currentUser.id) {
          const optimisticIndex = prev.findIndex(
            (m) =>
              String(m.id).startsWith("optimistic-") &&
              m.sender_id === currentUser.id &&
              m.body === newMessage.body
          );
          if (optimisticIndex !== -1) {
            const next = [...prev];
            next[optimisticIndex] = { ...newMessage, sender: prev[optimisticIndex].sender, status: "sent" };
            return next;
          }
        }

        return [...prev, newMessage];
      });

      if (document.visibilityState === "visible" && newMessage.sender_id !== currentUser.id) {
        markThreadRead(threadId);
      }
    },
    [currentUser.id, threadId]
  );

  const handleRealtimeUpdateMessage = useCallback((updatedMessage: Message) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === updatedMessage.id ? { ...m, ...updatedMessage } : m))
    );
  }, []);

  const handleRealtimeReadReceipt = useCallback(
    (readerId: string) => {
      if (readerId !== currentUser.id) {
        const now = new Date().toISOString();
        setMessages((prev) =>
          prev.map((m) => {
            if (m.sender_id === currentUser.id && !m.read_at) {
              return { ...m, read_at: now };
            }
            return m;
          })
        );
      }
    },
    [currentUser.id]
  );

  // Real-time synchronization
  const { sendReadReceipt } = useRealtimeMessages(
    threadId,
    currentUser.id,
    handleRealtimeNewMessage,
    handleRealtimeUpdateMessage,
    handleRealtimeReadReceipt
  );

  // Broadcast read receipt whenever a new incoming message arrives while visible
  useEffect(() => {
    if (lastMessage && lastMessage.sender_id !== currentUser.id && document.visibilityState === "visible") {
      sendReadReceipt();
    }
  }, [lastMessage?.id, lastMessage?.sender_id, currentUser.id, sendReadReceipt]);

  // Mark read on thread open
  useEffect(() => {
    markThreadRead(threadId);
    sendReadReceipt();
  }, [threadId, sendReadReceipt]);

  // AI smart replies — only refresh when lastMessage.id actually changes
  useEffect(() => {
    if (!isLastMessageFromOther || !lastMessage?.id || String(lastMessage.id).startsWith("optimistic-")) {
      setAiReplies([]);
      setLoadingAiReplies(false);
      return;
    }

    let active = true;
    setLoadingAiReplies(true);
    generateAiSmartRepliesAction(threadId).then((res) => {
      if (!active) return;
      if (res.data) setAiReplies(res.data);
      setLoadingAiReplies(false);
    });

    return () => {
      active = false;
    };
  }, [lastMessage?.id, threadId, isLastMessageFromOther]);

  const { onlineUsers, typingUsers, setTyping } = useRealtimePresence(
    `thread:${threadId}`,
    currentUser
  );

  const isOnline = otherParticipants.some((p) => onlineUsers[p.id]);

  // Smart auto-scroll: only scroll when a new message is appended and user is near bottom or sent it
  useEffect(() => {
    const newestId = lastMessage?.id;
    if (!newestId || newestId === prevLastMessageIdRef.current) return;
    prevLastMessageIdRef.current = newestId;

    if (lastMessage.sender_id === currentUser.id || isNearBottomRef.current) {
      requestAnimationFrame(() => scrollToBottom("smooth"));
    }
  }, [lastMessage?.id, lastMessage?.sender_id, currentUser.id, scrollToBottom]);

  const dispatchMessage = async (content: string, attachments: any[], replyTo: Message | null, existingTempId?: string) => {
    const tempId =
      existingTempId ||
      (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `optimistic-${crypto.randomUUID()}`
        : `optimistic-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);

    const optimisticMsg: Message = {
      id: tempId,
      body: content,
      sender_id: currentUser.id,
      read_at: null,
      created_at: new Date().toISOString(),
      attachments,
      reply_to_id: replyTo?.id ?? null,
      sender: currentUser,
      status: "sending",
    };

    if (existingTempId) {
      setMessages((prev) => prev.map((m) => (m.id === existingTempId ? { ...m, status: "sending" } : m)));
    } else {
      setMessages((prev) => [...prev, optimisticMsg]);
      setReplyingToMessage(null);
      setAiReplies([]);
      requestAnimationFrame(() => scrollToBottom("smooth"));
    }

    const fd = new FormData();
    fd.append("thread_id", threadId);
    fd.append("body", content);
    fd.append("attachments", JSON.stringify(attachments));
    if (replyTo) {
      fd.append("reply_to_id", replyTo.id);
    }

    const res = await sendMessage(fd);
    if (res.error) {
      if (res.error.includes("LIMIT_REACHED")) {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setShowPaywall(true);
      } else {
        setMessages((prev) => prev.map((m) => (m.id === tempId ? { ...m, status: "failed" } : m)));
        toast({
          title: "Message failed",
          description: res.error,
          variant: "destructive",
        });
      }
      return false;
    }

    setMessages((prev) => prev.map((m) => (m.id === tempId && m.status === "sending" ? { ...m, status: "sent" } : m)));
    return true;
  };

  const handleSend = async (content: string, attachments: any[]) => {
    return dispatchMessage(content, attachments, replyingToMessage);
  };

  const handleRetry = async (failedMsg: Message) => {
    const replyParent = failedMsg.reply_to_id
      ? messages.find((m) => m.id === failedMsg.reply_to_id) ?? null
      : null;
    await dispatchMessage(failedMsg.body, failedMsg.attachments ?? [], replyParent, failedMsg.id);
  };

  // AI smart reply handler (optimistic)
  const handleAiReplySend = async (replyText: string) => {
    await dispatchMessage(replyText, [], null);
  };

  const handlePin = async (messageId: string) => {
    const res = await pinMessage(messageId);
    if (!res.error) {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, pinned_at: new Date().toISOString() } : m))
      );
      toast({ title: "Message pinned" });
    }
  };

  const handleUnpin = async (messageId: string) => {
    const res = await unpinMessage(messageId);
    if (!res.error) {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, pinned_at: null } : m))
      );
    }
  };

  const handleEdit = async (messageId: string, newBody: string) => {
    const res = await editMessage(messageId, newBody);
    if (!res.error) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? { ...m, body: newBody, is_edited: true, edited_at: new Date().toISOString() }
            : m
        )
      );
    } else {
      toast({ title: "Edit failed", description: res.error, variant: "destructive" });
    }
  };

  const handleDelete = async (messageId: string) => {
    const res = await deleteMessage(messageId);
    if (!res.error) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? { ...m, body: "This message was deleted.", is_deleted: true }
            : m
        )
      );
    } else {
      toast({ title: "Delete failed", description: res.error, variant: "destructive" });
    }
  };

  const handleBookmark = async (messageId: string) => {
    const res = await toggleMessageBookmark(messageId, threadId);
    if (res.data !== null) {
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (res.data) next.add(messageId);
        else next.delete(messageId);
        return next;
      });
    }
  };

  const handleToggleReaction = async (msgId: string, emoji: string) => {
    const { addMessageReaction, removeMessageReaction } = await import("@/lib/actions/message.actions");
    const msg = messages.find((m) => m.id === msgId);
    const existing = msg?.reactions?.find((r) => r.user_id === currentUser.id && r.emoji === emoji);

    setMessages((prev) =>
      prev.map((m) => {
        if (m.id === msgId) {
          const reactions = m.reactions ?? [];
          if (existing) {
            return { ...m, reactions: reactions.filter((r) => r.id !== existing.id) };
          } else {
            return {
              ...m,
              reactions: [
                ...reactions,
                {
                  id: `temp-${Math.random()}`,
                  emoji,
                  user_id: currentUser.id,
                  user: { full_name: currentUser.full_name, username: currentUser.username },
                },
              ],
            };
          }
        }
        return m;
      })
    );

    if (existing) {
      await removeMessageReaction(msgId, emoji);
    } else {
      await addMessageReaction(msgId, emoji);
    }
  };

  // Build messages with date separators & message grouping
  const messagesWithSeparators = useMemo(() => {
    const result: Array<{ type: "date"; date: Date } | { type: "message"; msg: Message; isGrouped: boolean }> = [];
    let lastDate: Date | null = null;
    let prevMsg: Message | null = null;

    for (const msg of filteredMessages) {
      const msgDate = new Date(msg.created_at);
      if (!lastDate || !isSameDay(lastDate, msgDate)) {
        result.push({ type: "date", date: msgDate });
        lastDate = msgDate;
        prevMsg = null;
      }

      const withinThreeMinutes =
        prevMsg &&
        Math.abs(msgDate.getTime() - new Date(prevMsg.created_at).getTime()) < 3 * 60 * 1000;
      const isGrouped = Boolean(
        prevMsg &&
          prevMsg.sender_id === msg.sender_id &&
          withinThreeMinutes &&
          !msg.reply_to_id
      );

      result.push({ type: "message", msg, isGrouped });
      prevMsg = msg;
    }

    return result;
  }, [filteredMessages]);

  const pinnedCount = useMemo(() => messages.filter((m) => m.pinned_at).length, [messages]);

  // Real-time reactions listener (stable refs so channel doesn't re-subscribe)
  useEffect(() => {
    const channel = supabase
      .channel(`thread_reactions:${threadId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "message_reactions" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newReaction = payload.new;
            setMessages((prev) => {
              const msgIndex = prev.findIndex((m) => m.id === newReaction.message_id);
              if (msgIndex === -1) return prev;
              const msg = prev[msgIndex];
              const reactions = msg.reactions ?? [];
              if (reactions.some((r) => r.id === newReaction.id)) return prev;

              const me = currentUserRef.current;
              const userProfile =
                newReaction.user_id === me.id
                  ? me
                  : participantMapRef.current[newReaction.user_id];

              return prev.map((m) =>
                m.id === msg.id
                  ? {
                      ...msg,
                      reactions: [
                        ...reactions,
                        {
                          id: newReaction.id,
                          emoji: newReaction.emoji,
                          user_id: newReaction.user_id,
                          user: userProfile
                            ? { full_name: userProfile.full_name, username: userProfile.username }
                            : { full_name: "Member", username: "member" },
                        },
                      ],
                    }
                  : m
              );
            });
          } else if (payload.eventType === "DELETE") {
            const oldReaction = payload.old;
            setMessages((prev) =>
              prev.map((m) =>
                m.reactions?.some((r) => r.id === oldReaction.id)
                  ? { ...m, reactions: m.reactions.filter((r) => r.id !== oldReaction.id) }
                  : m
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [threadId, supabase]);

  return (
    <div className="flex h-full w-full gap-4 sm:gap-6 relative overflow-hidden">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white/70 dark:bg-card/40 border border-slate-200/60 dark:border-border/60 rounded-[2rem] overflow-hidden shadow-depth-1 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/30 via-transparent to-rose-50/30 dark:from-indigo-950/10 dark:to-rose-950/10 pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-border/60 px-4 sm:px-6 py-3.5 relative z-10 bg-white/60 dark:bg-card/50 backdrop-blur-2xl">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <Link href="/dashboard/messages" className="md:hidden p-2 -ml-2 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 transition-colors">
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div className="flex -space-x-3 shrink-0">
              {otherParticipants.slice(0, 2).map((p) => (
                <ProfileHoverCard key={p.id} profile={p as any}>
                  <div className="relative">
                    <Avatar src={p.avatar_url} name={p.full_name} size="md" className="border-2 border-white dark:border-zinc-900 cursor-pointer shadow-sm" />
                    {onlineUsers[p.id] && (
                      <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                    )}
                  </div>
                </ProfileHoverCard>
              ))}
            </div>
            <div className="text-left min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 leading-none truncate">
                {otherParticipants.map((p) => p.full_name ?? p.username).join(", ")}
              </p>
              <p className={cn(
                "text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1.5 mt-1",
                typingUsers.length > 0
                  ? "text-blue-600 dark:text-blue-400"
                  : isOnline
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground dark:text-zinc-500"
              )}>
                <span className={cn(
                  "h-1.5 w-1.5 rounded-full transition-all",
                  typingUsers.length > 0
                    ? "bg-blue-500 animate-ping"
                    : isOnline
                      ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)] animate-pulse"
                      : "bg-slate-300 dark:bg-zinc-600"
                )} />
                {typingUsers.length > 0
                  ? "Typing..."
                  : isOnline
                    ? "Online"
                    : targetProfile?.role
                      ? targetProfile.role
                      : "Offline"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Search toggle */}
            {showSearch ? (
              <div className="relative flex items-center animate-in slide-in-from-right-2 duration-200">
                <input
                  type="text"
                  placeholder="Search chat..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setShowSearch(false);
                      setSearchQuery("");
                    }
                  }}
                  autoFocus
                  className="w-36 sm:w-48 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/80 dark:bg-zinc-800/80 pl-3 pr-14 py-1.5 text-xs font-medium text-slate-800 dark:text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all"
                />
                {searchQuery && (
                  <span className="absolute right-7 text-[10px] font-bold text-muted-foreground">
                    {filteredMessages.length}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => { setShowSearch(false); setSearchQuery(""); }}
                  aria-label="Close search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-slate-600 dark:hover:text-zinc-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowSearch(true)}
                className="h-9 w-9 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-600 dark:hover:text-zinc-300 transition-all"
                title="Search messages"
                aria-label="Search messages"
              >
                <Search className="h-4 w-4" />
              </button>
            )}

            {/* Saved / Bookmarked filter toggle */}
            <button
              type="button"
              onClick={() => setShowBookmarkedOnly((prev) => !prev)}
              className={cn(
                "h-9 w-9 rounded-xl flex items-center justify-center transition-all relative",
                showBookmarkedOnly
                  ? "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
                  : "text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-600 dark:hover:text-zinc-300"
              )}
              title={showBookmarkedOnly ? "Show all messages" : "Show bookmarked messages"}
              aria-label="Toggle bookmarked messages"
            >
              <Bookmark className={cn("h-4 w-4", showBookmarkedOnly && "fill-current")} />
              {bookmarkedIds.size > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {bookmarkedIds.size}
                </span>
              )}
            </button>

            {/* Pin toggle */}
            <button
              type="button"
              onClick={() => setShowPinnedPanel((prev) => !prev)}
              className={cn(
                "h-9 w-9 rounded-xl flex items-center justify-center transition-all relative",
                showPinnedPanel
                  ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                  : "text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-600 dark:hover:text-zinc-300"
              )}
              title="Pinned messages"
              aria-label="Pinned messages"
            >
              <Pin className="h-4 w-4" />
              {pinnedCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-blue-500 text-white text-[9px] font-bold flex items-center justify-center">{pinnedCount}</span>
              )}
            </button>

            {/* View profile */}
            {targetProfile?.username && (
              <Link
                href={`/dashboard/founders/${targetProfile.username}`}
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200/70 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all"
                title="View profile"
              >
                <span>Profile</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            )}
          </div>
        </div>

        {/* Messages list */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-3 sm:px-6 pt-6 pb-4 space-y-1 relative z-10 scroll-smooth"
        >
          {messagesWithSeparators.length === 0 ? (
            <div className="flex h-full min-h-[200px] flex-col items-center justify-center text-center p-6">
              <p className="text-sm font-bold text-slate-700 dark:text-zinc-300">
                {searchQuery.trim()
                  ? `No messages matching "${searchQuery}"`
                  : showBookmarkedOnly
                    ? "No bookmarked messages in this chat"
                    : "Start the conversation"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {searchQuery.trim() || showBookmarkedOnly
                  ? "Clear the active filter to return to the full conversation."
                  : `Say hello to ${targetProfile?.full_name ?? targetProfile?.username ?? "your connection"} below.`}
              </p>
              {(searchQuery.trim() || showBookmarkedOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setShowSearch(false);
                    setShowBookmarkedOnly(false);
                  }}
                  className="mt-3 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 transition-colors"
                >
                  Show all messages
                </button>
              )}
            </div>
          ) : (
            messagesWithSeparators.map((item) => {
              if (item.type === "date") {
                return <DateSeparator key={`date-${item.date.toISOString()}`} date={item.date} />;
              }

              const msg = item.msg;
              const isMe = msg.sender_id === currentUser.id;
              const sender = isMe ? currentUser : participantMap[msg.sender_id] ?? msg.sender;
              const replyToMsg = msg.reply_to_id ? messages.find((m) => m.id === msg.reply_to_id) : undefined;

              return (
                <MessageBubble
                  key={msg.id}
                  message={{ ...msg, sender }}
                  currentUserId={currentUser.id}
                  onReact={handleToggleReaction}
                  onPin={handlePin}
                  onUnpin={handleUnpin}
                  onBookmark={handleBookmark}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onReply={(m) => setReplyingToMessage(m)}
                  onRetry={handleRetry}
                  onJumpToMessage={jumpToMessage}
                  isBookmarked={bookmarkedIds.has(msg.id)}
                  isGrouped={item.isGrouped}
                  isHighlighted={highlightedMessageId === msg.id}
                  replyToMessage={replyToMsg}
                />
              );
            })
          )}

          {/* Typing */}
          {typingUsers.length > 0 && (
            <div className="flex gap-2 items-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground dark:text-zinc-500 px-3 py-2 bg-slate-100/60 dark:bg-zinc-800/40 border border-slate-200/40 dark:border-zinc-700/40 rounded-2xl w-fit animate-in fade-in duration-300">
              <span className="flex gap-1 items-center">
                <span className="h-1.5 w-1.5 bg-blue-400 dark:bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 bg-blue-400 dark:bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 bg-blue-400 dark:bg-blue-500 rounded-full animate-bounce" />
              </span>
              <span className="normal-case tracking-normal">
                {typingUsers.map((tu) => tu.full_name).join(", ")} {typingUsers.length === 1 ? "is typing" : "are typing"}
              </span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Scroll to bottom FAB */}
        {showScrollToBottom && (
          <button
            type="button"
            onClick={() => scrollToBottom("smooth")}
            aria-label="Scroll to latest messages"
            className="absolute bottom-36 right-8 z-20 h-10 w-10 rounded-full bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 shadow-lg flex items-center justify-center text-slate-500 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-700 transition-all hover:scale-105 active:scale-95 animate-in fade-in zoom-in-90 duration-200"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
        )}

        {/* AI Replies */}
        {(aiReplies.length > 0 || loadingAiReplies) && (
          <div className="relative z-10 px-4 sm:px-6 py-3 border-t border-slate-200/50 dark:border-border/50 bg-gradient-to-r from-indigo-50/40 via-white/30 to-purple-50/40 dark:from-indigo-950/20 dark:via-zinc-900/30 dark:to-purple-950/20 backdrop-blur-xl flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 animate-pulse" />
                {loadingAiReplies ? "Drafting Smart Replies..." : "Gemini AI Smart Replies"}
              </span>
            </div>
            {aiReplies.length > 0 && (
              <div className="flex flex-wrap gap-2 justify-start">
                {aiReplies.map((reply, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAiReplySend(reply)}
                    className="rounded-xl border border-indigo-200/60 dark:border-indigo-800/40 bg-white/80 dark:bg-card/80 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:border-indigo-400/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all shadow-sm active:scale-95 backdrop-blur-sm"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Composer */}
        <div className="border-t border-slate-200/60 dark:border-border/60 px-4 sm:px-6 py-4 bg-white/50 dark:bg-card/40 backdrop-blur-2xl relative z-10">
          <MessageComposer
            threadId={threadId}
            onSend={handleSend}
            replyingToMessage={replyingToMessage}
            onCancelReply={() => setReplyingToMessage(null)}
            onTypingChange={setTyping}
          />
        </div>
      </div>

      {/* Pinned Messages panel */}
      {showPinnedPanel && (
        <PinnedMessages
          messages={messages}
          onUnpin={handleUnpin}
          onJumpToMessage={(msgId) => {
            jumpToMessage(msgId);
            setShowPinnedPanel(false);
          }}
          onClose={() => setShowPinnedPanel(false)}
        />
      )}

      {/* Paywall */}
      <PaywallModal
        open={showPaywall}
        onOpenChange={setShowPaywall}
        featureRequested="Direct Messaging"
        title="Upgrade to send more messages"
        description="Free tier users can send at most 5 direct messages per day. Upgrade to Founder to get unlimited connection pitches and messages!"
      />
    </div>
  );
}
