"use client";

import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { Pin, MoreVertical, ChevronLeft, Search, ChevronDown, Phone, Video, Sparkles } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { useRealtimeMessages } from "@/hooks/useRealtimeMessages";
import { useRealtimePresence } from "@/hooks/useRealtimePresence";
import { SmartSynergyCompanion } from "./SmartSynergyCompanion";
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
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [searchQuery, setSearchQuery] = useState("");
  const [showPaywall, setShowPaywall] = useState(false);
  const [aiReplies, setAiReplies] = useState<string[]>([]);
  const [loadingAiReplies, setLoadingAiReplies] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [replyingToMessage, setReplyingToMessage] = useState<Message | null>(null);
  const [showPinnedPanel, setShowPinnedPanel] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const supabase = createClient();
  const targetProfile = otherParticipants[0];

  // Track scroll position for scroll-to-bottom FAB
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const isScrolledUp = container.scrollHeight - container.scrollTop - container.clientHeight > 120;
    setShowScrollToBottom(isScrolledUp);
  }, []);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Sync prop updates
  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  // Load Bookmarks on thread select
  useEffect(() => {
    const fetchBookmarks = async () => {
      const { data } = await (supabase as any)
        .from("message_bookmarks")
        .select("message_id")
        .eq("user_id", currentUser.id)
        .eq("thread_id", threadId);

      if (data) {
        setBookmarkedIds(new Set((data as any[]).map((b) => b.message_id)));
      }
    };
    fetchBookmarks();
  }, [threadId, currentUser.id, supabase]);

  const filteredMessages = searchQuery.trim()
    ? messages.filter((m) => m.body?.toLowerCase().includes(searchQuery.toLowerCase()))
    : messages;

  const lastMessage = messages[messages.length - 1];
  const isLastMessageFromOther = lastMessage && lastMessage.sender_id !== currentUser.id;

  // Real-time synchronization
  const { sendReadReceipt } = useRealtimeMessages(
    threadId,
    currentUser.id,
    (newMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMessage.id)) return prev;
        return [...prev, newMessage];
      });
      if (document.visibilityState === "visible" && newMessage.sender_id !== currentUser.id) {
        markThreadRead(threadId);
        sendReadReceipt();
      }
    },
    (updatedMessage) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === updatedMessage.id ? { ...m, ...updatedMessage } : m))
      );
    },
    (readerId) => {
      if (readerId !== currentUser.id) {
        setMessages((prev) =>
          prev.map((m) => {
            if (m.sender_id === currentUser.id && !m.read_at) {
              return { ...m, read_at: new Date().toISOString() };
            }
            return m;
          })
        );
      }
    }
  );

  // Mark read
  useEffect(() => {
    markThreadRead(threadId);
    sendReadReceipt();
  }, [threadId]);

  // AI smart replies
  useEffect(() => {
    if (isLastMessageFromOther) {
      setLoadingAiReplies(true);
      generateAiSmartRepliesAction(threadId).then((res) => {
        if (res.data) setAiReplies(res.data);
        setLoadingAiReplies(false);
      });
    } else {
      setAiReplies([]);
    }
  }, [messages, threadId, isLastMessageFromOther]);

  const { onlineUsers, typingUsers } = useRealtimePresence(
    `thread:${threadId}`,
    currentUser
  );

  const isOnline = otherParticipants.some((p) => onlineUsers[p.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (content: string, attachments: any[]) => {
    const fd = new FormData();
    fd.append("thread_id", threadId);
    fd.append("body", content);
    fd.append("attachments", JSON.stringify(attachments));
    if (replyingToMessage) {
      fd.append("reply_to_id", replyingToMessage.id);
    }

    const res = await sendMessage(fd);
    if (res.error) {
      if (res.error.includes("LIMIT_REACHED")) {
        setShowPaywall(true);
      } else {
        toast({
          title: "Message failed",
          description: res.error,
          variant: "destructive",
        });
      }
      return false;
    }
    
    setReplyingToMessage(null);
    return true;
  };

  // AI smart reply handler
  const handleAiReplySend = async (replyText: string) => {
    const fd = new FormData();
    fd.append("thread_id", threadId);
    fd.append("body", replyText);
    fd.append("attachments", "[]");

    const res = await sendMessage(fd);
    if (res.error) {
      toast({
        title: "Smart reply failed",
        description: res.error,
        variant: "destructive",
      });
    } else {
      setAiReplies([]);
    }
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

  const participantMap = useMemo(() => Object.fromEntries(
    otherParticipants.map((p) => [p.id, p])
  ), [otherParticipants]);

  // Build messages with date separators
  const messagesWithSeparators = useMemo(() => {
    const result: Array<{ type: "date"; date: Date } | { type: "message"; msg: typeof filteredMessages[0] }> = [];
    let lastDate: Date | null = null;

    for (const msg of filteredMessages) {
      const msgDate = new Date(msg.created_at);
      if (!lastDate || !isSameDay(lastDate, msgDate)) {
        result.push({ type: "date", date: msgDate });
        lastDate = msgDate;
      }
      result.push({ type: "message", msg });
    }

    return result;
  }, [filteredMessages]);

  const pinnedCount = messages.filter((m) => m.pinned_at).length;

  // Real-time reactions listener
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

              const userProfile = newReaction.user_id === currentUser.id
                ? currentUser
                : participantMap[newReaction.user_id];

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
  }, [threadId, supabase, currentUser, participantMap]);

  return (
    <div className="flex h-full w-full gap-4 sm:gap-6 relative overflow-hidden">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white/70 dark:bg-card/40 border border-slate-200/60 dark:border-border/60 rounded-[2rem] overflow-hidden shadow-depth-1 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/30 via-transparent to-rose-50/30 dark:from-indigo-950/10 dark:to-rose-950/10 pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-border/60 px-6 py-3.5 relative z-10 bg-white/60 dark:bg-card/50 backdrop-blur-2xl">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/messages" className="md:hidden p-2 -ml-2 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 transition-colors">
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div className="flex -space-x-3">
              {otherParticipants.slice(0, 2).map((p) => (
                <ProfileHoverCard key={p.id} profile={p as any}>
                  <div className="relative">
                    <Avatar src={p.avatar_url} name={p.full_name} size="md" className="border-2 border-white dark:border-zinc-900 cursor-pointer shadow-sm" />
                    {/* Online glow ring */}
                    {onlineUsers[p.id] && (
                      <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                    )}
                  </div>
                </ProfileHoverCard>
              ))}
            </div>
            <div className="text-left">
              <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 leading-none">
                {otherParticipants.map((p) => p.full_name ?? p.username).join(", ")}
              </p>
              <p className={cn(
                "text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1.5 mt-1",
                isOnline ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground dark:text-zinc-500"
              )}>
                <span className={cn(
                  "h-1.5 w-1.5 rounded-full transition-all",
                  isOnline
                    ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)] animate-pulse"
                    : "bg-slate-300 dark:bg-zinc-600"
                )} />
                {isOnline ? "Online" : "Offline"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {/* Search toggle */}
            {showSearch ? (
              <div className="relative animate-in slide-in-from-right-2 duration-200">
                <input
                  type="text"
                  placeholder="Search messages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-44 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/80 dark:bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all"
                />
                <button onClick={() => { setShowSearch(false); setSearchQuery(""); }} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-slate-600">
                  <span className="text-xs font-bold">✕</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowSearch(true)}
                className="h-9 w-9 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-600 dark:hover:text-zinc-300 transition-all"
                title="Search messages"
              >
                <Search className="h-4 w-4" />
              </button>
            )}

            {/* Call buttons (placeholders) */}
            <button className="h-9 w-9 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-600 dark:hover:text-zinc-300 transition-all" title="Audio call">
              <Phone className="h-4 w-4" />
            </button>
            <button className="h-9 w-9 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-600 dark:hover:text-zinc-300 transition-all" title="Video call">
              <Video className="h-4 w-4" />
            </button>

            {/* Pin toggle */}
            <button
              onClick={() => setShowPinnedPanel((prev) => !prev)}
              className={cn(
                "h-9 w-9 rounded-xl flex items-center justify-center transition-all relative",
                showPinnedPanel
                  ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                  : "text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-600 dark:hover:text-zinc-300"
              )}
              title="Pinned messages"
            >
              <Pin className="h-4 w-4" />
              {pinnedCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-blue-500 text-white text-[9px] font-bold flex items-center justify-center">{pinnedCount}</span>
              )}
            </button>

            <button className="h-9 w-9 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center text-muted-foreground hover:text-slate-600 dark:hover:text-zinc-300 transition-all">
              <MoreVertical className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Messages list */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-6 py-4 space-y-1 relative z-10 scroll-smooth"
        >
          {messagesWithSeparators.map((item, i) => {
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
                isBookmarked={bookmarkedIds.has(msg.id)}
                replyToMessage={replyToMsg}
              />
            );
          })}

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
            onClick={scrollToBottom}
            className="absolute bottom-36 right-8 z-20 h-10 w-10 rounded-full bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 shadow-lg flex items-center justify-center text-slate-500 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-700 transition-all hover:scale-105 active:scale-95 animate-in fade-in zoom-in-90 duration-200"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
        )}

        {/* AI Replies */}
        {(aiReplies.length > 0) && (
          <div className="relative z-10 px-6 py-3 border-t border-slate-200/50 dark:border-border/50 bg-gradient-to-r from-indigo-50/40 via-white/30 to-purple-50/40 dark:from-indigo-950/20 dark:via-zinc-900/30 dark:to-purple-950/20 backdrop-blur-xl flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 animate-pulse" />
                Gemini AI Smart Replies
              </span>
            </div>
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
          </div>
        )}

        {/* Composer */}
        <div className="border-t border-slate-200/60 dark:border-border/60 px-6 py-4 bg-white/50 dark:bg-card/40 backdrop-blur-2xl relative z-10">
          <MessageComposer
            threadId={threadId}
            onSend={handleSend}
            replyingToMessage={replyingToMessage}
            onCancelReply={() => setReplyingToMessage(null)}
          />
        </div>
      </div>

      {/* Pinned Messages panel */}
      {showPinnedPanel && (
        <PinnedMessages
          messages={messages}
          onUnpin={handleUnpin}
          onJumpToMessage={(msgId) => {
            const el = document.getElementById(msgId);
            el?.scrollIntoView({ behavior: "smooth", block: "center" });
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
