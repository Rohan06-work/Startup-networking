"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { Send, Image as ImageIcon, Smile, MoreVertical, Check, CheckCheck, Target, ExternalLink, Github, Trophy, Calendar, ChevronLeft, X } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { useRealtimeMessages } from "@/hooks/useRealtimeMessages";
import { useRealtimePresence } from "@/hooks/useRealtimePresence";
import { SmartSynergyCompanion } from "./SmartSynergyCompanion";
import { ProfileHoverCard } from "@/components/shared/ProfileHoverCard";
import { sendMessage, generateAiSmartRepliesAction, markThreadRead, addMessageReaction, removeMessageReaction } from "@/lib/actions/message.actions";
import { PaywallModal } from "@/components/shared/PaywallModal";
import { formatRelativeTime, cn } from "@/lib/utils/helpers";
import { PlatformIntelligenceService } from "@/src/domain/services/PlatformIntelligenceService";
import { EmojiPicker } from "./EmojiPicker";
import type { Profile } from "@/types/app.types";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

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
  sender?: Pick<Profile, "id" | "username" | "full_name" | "avatar_url">;
  attachments?: Array<{ name: string; url: string; type: string }>;
  reactions?: Array<{ id: string; emoji: string; user_id: string; user?: { full_name: string | null; username: string } }>;
}

export function MessageThread({
  threadId,
  initialMessages,
  currentUser,
  otherParticipants,
}: MessageThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [showPaywall, setShowPaywall] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [searchQuery, setSearchQuery] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [aiReplies, setAiReplies] = useState<string[]>([]);
  const [loadingAiReplies, setLoadingAiReplies] = useState(false);
  const [activeReactionMenu, setActiveReactionMenu] = useState<string | null>(null);
  const [draftAttachments, setDraftAttachments] = useState<Array<{ name: string; url: string; type: string }>>([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  const supabase = createClient();

  // Sync with prop updates
  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  const filteredMessages = searchQuery.trim()
    ? messages.filter((m) => m.body.toLowerCase().includes(searchQuery.toLowerCase()))
    : messages;

  const lastMessage = messages[messages.length - 1];
  const isLastMessageFromOther = lastMessage && lastMessage.sender_id !== currentUser.id;
  const platformIntelligenceService = new PlatformIntelligenceService();
  const smartReplies = isLastMessageFromOther
    ? platformIntelligenceService.generateSmartReplies(lastMessage.body)
    : [];

  // Real-time synchronization for messages and read receipts
  const { sendReadReceipt } = useRealtimeMessages(
    threadId,
    currentUser.id,
    (newMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMessage.id)) return prev;
        return [...prev, newMessage];
      });
      // Broadcast read receipt instantly when we receive a new message in focused chat
      if (document.visibilityState === "visible" && newMessage.sender_id !== currentUser.id) {
        markThreadRead(threadId);
        sendReadReceipt();
      }
    },
    (updatedMessage) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === updatedMessage.id ? updatedMessage : m))
      );
    },
    (readerId) => {
      // Receive read receipt broadcast: update read status of sent messages locally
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

  // Mark thread read on active load
  useEffect(() => {
    markThreadRead(threadId);
    sendReadReceipt();
  }, [threadId]);

  // Fetch AI smart replies via Gemini server action
  useEffect(() => {
    if (isLastMessageFromOther) {
      setLoadingAiReplies(true);
      generateAiSmartRepliesAction(threadId).then((res) => {
        if (res.data && res.data.length > 0) {
          setAiReplies(res.data);
        } else {
          setAiReplies([]);
        }
        setLoadingAiReplies(false);
      });
    } else {
      setAiReplies([]);
    }
  }, [messages, threadId, isLastMessageFromOther]);

  // Dynamic response telemetry calculation algorithm
  const calculateResponseTelemetry = () => {
    const otherParticipantId = otherParticipants[0]?.id;
    if (!otherParticipantId) return { label: "Replies within a day", color: "text-slate-400" };
    
    let replyTimes: number[] = [];
    const sorted = [...messages].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    
    for (let i = 1; i < sorted.length; i++) {
      const currentMsg = sorted[i];
      const prevMsg = sorted[i - 1];
      
      if (currentMsg.sender_id === otherParticipantId && prevMsg.sender_id === currentUser.id) {
        const diffMs = new Date(currentMsg.created_at).getTime() - new Date(prevMsg.created_at).getTime();
        // Look at active conversation replies (under 12 hours)
        if (diffMs > 0 && diffMs < 12 * 60 * 60 * 1000) {
          replyTimes.push(diffMs);
        }
      }
    }
    
    if (replyTimes.length === 0) {
      return { label: "Replies within a day", color: "text-slate-450 dark:text-zinc-500" };
    }
    
    const avgMs = replyTimes.reduce((sum, t) => sum + t, 0) / replyTimes.length;
    const avgMin = Math.round(avgMs / (60 * 1000));
    
    if (avgMin < 5) return { label: "Replies in minutes", color: "text-emerald-500 dark:text-emerald-400 font-extrabold" };
    if (avgMin < 60) return { label: `Replies in ~${avgMin}m`, color: "text-emerald-500 dark:text-emerald-400 font-extrabold" };
    
    const avgHours = Math.round(avgMin / 60);
    if (avgHours < 24) return { label: `Replies in ~${avgHours}h`, color: "text-indigo-600 dark:text-indigo-400 font-bold" };
    
    return { label: "Replies in 1-2 days", color: "text-slate-500" };
  };

  const responseTelemetry = calculateResponseTelemetry();

  const { onlineUsers, typingUsers, setTyping } = useRealtimePresence(
    `thread:${threadId}`,
    currentUser
  );

  const isOnline = otherParticipants.some((p) => onlineUsers[p.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = inputValue.trim();
    if (!body) return;
    
    setSending(true);
    setTyping(false);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    const fd = new FormData();
    fd.append("thread_id", threadId);
    fd.append("body", body);
    fd.append("attachments", JSON.stringify(draftAttachments));

    const res = await sendMessage(fd);
    if (res.error) {
      console.error("Failed to send message:", res.error);
      if (res.error.includes("LIMIT_REACHED")) {
        setShowPaywall(true);
      } else {
        alert(`Failed to send message: ${res.error}`);
      }
    } else {
      setInputValue("");
      setDraftAttachments([]);
    }
    setSending(false);
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);

    // Send typing broadcast
    setTyping(true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setTyping(false);
    }, 1500);
  };

  const participantMap = useMemo(() => Object.fromEntries(
    otherParticipants.map((p) => [p.id, p])
  ), [otherParticipants]);

  // Real-time synchronization for reactions
  useEffect(() => {
    const channel = supabase
      .channel(`thread_reactions:${threadId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "message_reactions",
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newReaction = payload.new;
            setMessages((prev) => {
              const msgIndex = prev.findIndex((m) => m.id === newReaction.message_id);
              if (msgIndex === -1) return prev;

              const msg = prev[msgIndex];
              const reactions = msg.reactions ?? [];
              if (reactions.some((r) => r.id === newReaction.id)) return prev;

              const reactingUser = newReaction.user_id === currentUser.id
                ? currentUser
                : participantMap[newReaction.user_id];
              const userProfile = reactingUser
                ? { full_name: reactingUser.full_name, username: reactingUser.username }
                : { full_name: "Member", username: "member" };

              const updatedMsg = {
                ...msg,
                reactions: [
                  ...reactions,
                  {
                    id: newReaction.id,
                    emoji: newReaction.emoji,
                    user_id: newReaction.user_id,
                    user: userProfile,
                  },
                ],
              };

              return prev.map((m) => (m.id === msg.id ? updatedMsg : m));
            });
          } else if (payload.eventType === "DELETE") {
            const oldReaction = payload.old;
            setMessages((prev) =>
              prev.map((m) => {
                if (m.reactions?.some((r) => r.id === oldReaction.id)) {
                  return {
                    ...m,
                    reactions: m.reactions.filter((r) => r.id !== oldReaction.id),
                  };
                }
                return m;
              })
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [threadId, supabase, currentUser, participantMap]);

  const handleToggleReaction = async (msgId: string, emoji: string) => {
    const msg = messages.find((m) => m.id === msgId);
    const existingReaction = msg?.reactions?.find(
      (r) => r.user_id === currentUser.id && r.emoji === emoji
    );

    setMessages((prev) =>
      prev.map((m) => {
        if (m.id === msgId) {
          const reactions = m.reactions ?? [];
          if (existingReaction) {
            return {
              ...m,
              reactions: reactions.filter((r) => r.id !== existingReaction.id),
            };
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

    if (existingReaction) {
      await removeMessageReaction(msgId, emoji);
    } else {
      await addMessageReaction(msgId, emoji);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be under 5MB");
      return;
    }

    setUploadingFile(true);
    const uniqueId = Math.random().toString(36).substring(2, 9);
    const filePath = `${currentUser.id}/${uniqueId}_${file.name}`;

    try {
      const { error } = await supabase.storage
        .from("message-attachments")
        .upload(filePath, file);

      if (error) {
        throw error;
      }

      const { data: { publicUrl } } = supabase.storage
        .from("message-attachments")
        .getPublicUrl(filePath);

      setDraftAttachments((prev) => [
        ...prev,
        {
          name: file.name,
          url: publicUrl,
          type: file.type.startsWith("image/") ? "image" : "file",
        },
      ]);
    } catch (err: any) {
      console.error("Upload error:", err);
      alert(`Upload failed: ${err.message || "unknown error"}`);
    } finally {
      setUploadingFile(false);
    }
  };

  const targetProfile = otherParticipants[0];
  const isTargetCandidate = targetProfile?.role !== "founder" && targetProfile?.role !== "investor";
  
  // Mock proof of work for the inline context pane
  const matchScore = 85 + ((targetProfile?.id?.charCodeAt(2) || 0) % 15 || 0);

  return (
    <div className="flex h-full w-full gap-4 sm:gap-6 relative">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white/70 dark:bg-zinc-900/40 border border-slate-200/60 dark:border-zinc-800/60 rounded-[2rem] overflow-hidden shadow-[0_24px_70px_-48px_rgba(15,23,42,0.15)] dark:shadow-[0_24px_70px_-48px_rgba(0,0,0,0.4)] relative">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/50 via-transparent to-rose-50/50 dark:from-indigo-950/20 dark:to-rose-950/20 pointer-events-none" />
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-zinc-800/60 px-6 py-4 relative z-10 bg-white/50 dark:bg-zinc-900/40 backdrop-blur-3xl">
          <div className="flex items-center gap-4">
            <Link 
              href="/dashboard/messages" 
              className="md:hidden p-2 -ml-2 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 transition-colors mr-1"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div className="flex -space-x-3">
              {otherParticipants.slice(0, 2).map((p) => (
                <ProfileHoverCard key={p.id} profile={p as any}>
                  <Avatar src={p.avatar_url} name={p.full_name} size="md" className="border-2 border-white dark:border-zinc-900 cursor-pointer shadow-sm" />
                </ProfileHoverCard>
              ))}
            </div>
            <div className="text-left">
              <p className="text-base font-black text-slate-900 dark:text-white">
                {otherParticipants.map((p) => p.full_name ?? p.username).join(", ")}
              </p>
              <p className={cn("text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 mt-0.5", isOnline ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-zinc-500")}>
                <span className={cn("h-1.5 w-1.5 rounded-full", isOnline ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" : "bg-slate-300 dark:bg-zinc-650")} />
                {isOnline ? "Online" : "Offline"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <input
                type="text"
                placeholder="Search messages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-40 rounded-full border border-slate-200 dark:border-zinc-800 bg-slate-100/80 dark:bg-zinc-900/50 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:w-48 transition-all"
              />
            </div>
            <button className="h-10 w-10 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center text-slate-500 transition-colors">
              <MoreVertical className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Smart Synergy Companion */}
        {targetProfile && (
          <div className="relative z-10 shrink-0 border-b border-slate-200/50 dark:border-zinc-800/50 bg-slate-50/30 dark:bg-zinc-900/20 backdrop-blur-xl">
            <SmartSynergyCompanion
              currentUser={currentUser}
              otherUser={targetProfile}
              onSelectIcebreaker={(text) => setInputValue(text)}
            />
          </div>
        )}

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 relative z-10 hide-scrollbar scroll-smooth">
          {filteredMessages.map((msg, index) => {
            const isMe = msg.sender_id === currentUser.id;
            const sender = isMe ? currentUser : participantMap[msg.sender_id] ?? msg.sender;
            const showAvatar = index === messages.length - 1 || messages[index + 1]?.sender_id !== msg.sender_id;

            return (
              <div key={msg.id} className={cn("flex gap-3", isMe && "flex-row-reverse")}>
                {showAvatar ? (
                  <ProfileHoverCard profile={sender as any}>
                    <Avatar
                      src={sender?.avatar_url}
                      name={sender?.full_name}
                      size="sm"
                      className="shrink-0 mt-auto cursor-pointer shadow-sm"
                    />
                  </ProfileHoverCard>
                ) : (
                  <div className="w-8 shrink-0" /> // spacer
                )}
                <div className="relative group/bubble flex items-center gap-2">
                  <div
                    className={cn(
                      "max-w-[100%] rounded-[1.25rem] px-5 py-3.5 text-[15px] leading-relaxed shadow-sm relative text-left",
                      isMe
                        ? "bg-indigo-600 text-white rounded-br-sm shadow-indigo-500/10"
                        : "bg-white dark:bg-zinc-900/80 text-slate-800 dark:text-zinc-200 border border-slate-200/60 dark:border-zinc-800/80 rounded-bl-sm shadow-xs"
                    )}
                  >
                    {msg.body && <p className="break-words font-medium">{msg.body}</p>}
                    
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="space-y-2 mt-2">
                        {msg.attachments.map((att: any, idx: number) => (
                          <div key={idx}>
                            {att.type === "image" ? (
                              <a href={att.url} target="_blank" rel="noopener noreferrer" className="block max-w-xs overflow-hidden rounded-xl border border-slate-200/50 dark:border-zinc-800/50">
                                <img src={att.url} alt={att.name} className="w-full hover:scale-102 transition-transform duration-250 object-cover max-h-48" />
                              </a>
                            ) : (
                              <a
                                href={att.url}
                                download={att.name}
                                className={cn(
                                  "inline-flex items-center gap-2 rounded-xl p-2.5 text-xs font-bold transition-colors border",
                                  isMe
                                    ? "bg-indigo-700/50 border-indigo-500/20 text-white hover:bg-indigo-700"
                                    : "bg-slate-50 border-slate-250/50 text-indigo-600 dark:bg-zinc-950 dark:border-zinc-850 dark:text-indigo-400 hover:bg-slate-100"
                                )}
                              >
                                <ImageIcon className="h-4 w-4 shrink-0" />
                                <span className="truncate max-w-[140px]">{att.name}</span>
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Displayed Emoji Reactions */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2.5 pt-2 border-t border-slate-250/30 dark:border-zinc-850/30">
                        {Object.entries(
                          (msg.reactions ?? []).reduce((acc, r) => {
                            acc[r.emoji] = acc[r.emoji] || [];
                            acc[r.emoji].push(r);
                            return acc;
                          }, {} as Record<string, typeof msg.reactions>)
                        ).map(([emoji, reacts]) => {
                          const hasReacted = reacts.some((r) => r.user_id === currentUser.id);
                          const names = reacts.map((r) => r.user?.full_name || "Member").join(", ");

                          return (
                            <button
                              key={emoji}
                              type="button"
                              title={names}
                              onClick={() => handleToggleReaction(msg.id, emoji)}
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold transition-all border",
                                hasReacted
                                  ? "bg-indigo-50/80 border-indigo-200/50 text-indigo-750 dark:bg-indigo-900/40 dark:border-indigo-800 dark:text-indigo-300"
                                  : "bg-slate-50/50 border-slate-200/50 text-slate-650 dark:bg-zinc-950/50 dark:border-zinc-800/80 dark:text-zinc-400 hover:bg-slate-150"
                              )}
                            >
                              <span>{emoji}</span>
                              <span className="text-[10px] opacity-80">{reacts.length}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-4 mt-2">
                      <p className={cn("text-[9px] font-bold uppercase tracking-widest", isMe ? "text-indigo-200" : "text-slate-550 dark:text-zinc-400")}>
                        {formatRelativeTime(msg.created_at)}
                      </p>
                      {isMe && (
                        <span className="text-indigo-200 mt-0.5" title={msg.read_at ? "Read" : "Sent"}>
                          {msg.read_at ? <CheckCheck className="h-3.5 w-3.5 text-white" /> : <Check className="h-3.5 w-3.5 opacity-60" />}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Reaction Button (appears on hover) */}
                  <div className={cn("relative shrink-0 flex items-center justify-center opacity-0 group-hover/bubble:opacity-100 transition-opacity", isMe ? "mr-1" : "ml-1")}>
                    <button
                      type="button"
                      onClick={() => setActiveReactionMenu(activeReactionMenu === msg.id ? null : msg.id)}
                      className="h-7 w-7 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 flex items-center justify-center text-slate-550 dark:text-zinc-400 transition-colors shadow-xs"
                    >
                      <Smile className="h-4 w-4" />
                    </button>
                    {activeReactionMenu === msg.id && (
                      <div className={cn("absolute bottom-full mb-1.5 z-30 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-full px-2.5 py-1 shadow-xl flex gap-1.5 animate-in fade-in slide-in-from-bottom-2 duration-150", isMe ? "right-0" : "left-0")}>
                        {["👍", "❤️", "🔥", "😂", "😮", "😢"].map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                              handleToggleReaction(msg.id, emoji);
                              setActiveReactionMenu(null);
                            }}
                            className="text-base hover:scale-120 transition-transform duration-100 active:scale-90"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {typingUsers.length > 0 && (
            <div className="flex gap-2 items-center text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-550 animate-pulse px-3 py-1.5 bg-slate-100/50 dark:bg-zinc-900/50 border border-slate-200/40 dark:border-zinc-800/40 rounded-full w-fit">
              <span className="flex gap-1 items-center mt-0.5">
                <span className="h-1.5 w-1.5 bg-slate-400 dark:bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 bg-slate-400 dark:bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 bg-slate-400 dark:bg-zinc-500 rounded-full animate-bounce" />
              </span>
              <span>
                {typingUsers.map((tu) => tu.full_name).join(", ")} {typingUsers.length === 1 ? "is typing" : "are typing"}
              </span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Smart Replies */}
        {(aiReplies.length > 0 || (smartReplies.length > 0 && !loadingAiReplies)) && !inputValue.trim() && (
          <div className="relative z-10 px-6 py-3 border-t border-slate-200/50 dark:border-zinc-800/50 bg-slate-50/50 dark:bg-zinc-900/50 backdrop-blur-xl flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1 animate-pulse">
                <span className="h-1.5 w-1.5 bg-indigo-500 rounded-full inline-block" />
                {aiReplies.length > 0 ? "✨ Gemini AI Smart Replies" : "💡 Suggested Replies"}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 justify-start">
              {(aiReplies.length > 0 ? aiReplies : smartReplies).map((reply, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setInputValue(reply)}
                  className="rounded-xl border border-indigo-500/15 bg-white dark:bg-zinc-950 px-4 py-2 text-xs font-bold text-slate-800 dark:text-zinc-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all shadow-sm active:scale-95 animate-fade-in"
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>
        )}

        {loadingAiReplies && !inputValue.trim() && (
          <div className="relative z-10 px-6 py-3 border-t border-slate-200/50 dark:border-zinc-800/50 bg-slate-50/50 dark:bg-zinc-900/50 backdrop-blur-xl flex flex-col gap-2">
            <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 animate-pulse">
              Generating AI Smart Replies...
            </span>
            <div className="flex gap-2">
              <div className="h-8 w-28 bg-slate-200/60 dark:bg-zinc-850 rounded-xl animate-pulse" />
              <div className="h-8 w-36 bg-slate-200/60 dark:bg-zinc-850 rounded-xl animate-pulse" />
              <div className="h-8 w-24 bg-slate-200/60 dark:bg-zinc-850 rounded-xl animate-pulse" />
            </div>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-slate-200/60 dark:border-zinc-800/60 px-6 py-5 bg-white/50 dark:bg-zinc-900/40 backdrop-blur-3xl relative z-10">
          {showEmojiPicker && (
            <EmojiPicker
              onSelectEmoji={(emoji) => {
                setInputValue((prev) => prev + emoji);
                setShowEmojiPicker(false);
              }}
              onClose={() => setShowEmojiPicker(false)}
            />
          )}

          <form
            onSubmit={handleSend}
            className="flex items-end gap-3 bg-white dark:bg-zinc-950 p-2 rounded-3xl border border-slate-200 dark:border-zinc-800 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500 transition-all shadow-sm"
          >
            <input type="hidden" name="thread_id" value={threadId} />
            
            <div className="flex flex-col w-full">
              {/* Draft Attachments Preview inside the input area */}
              {draftAttachments.length > 0 && (
                <div className="flex flex-wrap gap-2 px-3 pt-2 pb-1.5 border-b border-slate-150/40 dark:border-zinc-850/40 animate-in fade-in slide-in-from-bottom-2 duration-150">
                  {draftAttachments.map((att, idx) => (
                    <div key={idx} className="relative group rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-2 pr-8 flex items-center gap-2 max-w-[200px] shadow-sm">
                      {att.type === "image" ? (
                        <img src={att.url} alt={att.name} className="h-6 w-6 rounded object-cover" />
                      ) : (
                        <ImageIcon className="h-4.5 w-4.5 text-indigo-500" />
                      )}
                      <span className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 truncate max-w-[100px]">{att.name}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftAttachments((prev) => prev.filter((_, i) => i !== idx));
                        }}
                        className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-rose-500 transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-end w-full">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "shrink-0 rounded-full p-3 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-900 hover:text-indigo-500 transition-colors",
                    uploadingFile && "animate-pulse"
                  )}
                >
                  <ImageIcon className="h-5 w-5" />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                />
                
                <textarea
                  name="body"
                  rows={1}
                  value={inputValue}
                  onChange={handleInputChange}
                  placeholder="Type your message..."
                  className="flex-1 resize-none bg-transparent px-2 py-3.5 text-[15px] font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none max-h-32"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                />
            
            <button 
              type="button" 
              onClick={() => setShowEmojiPicker((prev) => !prev)}
              className="shrink-0 rounded-full p-3 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-900 hover:text-indigo-500 transition-colors hidden sm:block"
            >
              <Smile className="h-5 w-5" />
            </button>
   
                <button
                  type="submit"
                  disabled={sending || (!inputValue.trim() && draftAttachments.length === 0)}
                  className="shrink-0 h-12 w-12 rounded-[1.125rem] bg-indigo-600 flex items-center justify-center text-white hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-[0_4px_10px_rgba(79,70,229,0.3)] hover:-translate-y-0.5 disabled:hover:translate-y-0 active:scale-95"
                >
                  <Send className="h-5 w-5 -ml-0.5" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Inline Candidate Context Sidebar */}
      {targetProfile && (
        <div className="w-[340px] hidden xl:flex flex-col gap-4">
          <div className="rounded-[2.25rem] border border-slate-200/60 dark:border-zinc-800/50 bg-white/70 dark:bg-zinc-900/40 p-6 relative overflow-hidden backdrop-blur-3xl animate-in fade-in slide-in-from-right-4 duration-500 h-full shadow-[0_8px_30px_rgb(0,0,0,0.02)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-[40px] rounded-full pointer-events-none" />
            
            <div className="flex flex-col items-center text-center pb-6 border-b border-slate-200/50 dark:border-zinc-800/50">
              <Avatar src={targetProfile.avatar_url} name={targetProfile.full_name} size="xl" className="ring-4 ring-white dark:ring-zinc-950 shadow-xl mb-4" />
              <h2 className="font-display text-xl font-black text-slate-900 dark:text-white">{targetProfile.full_name}</h2>
              <p className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mt-1">{targetProfile.role || "Talent"}</p>
              
              <Link 
                href={`/dashboard/founders/${targetProfile.username}`}
                className="mt-4 flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 px-4 py-1.5 text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors"
              >
                View Full Profile <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            <div className="py-6 space-y-6">
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500 mb-3">High-Signal Telemetry</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 text-center shadow-sm">
                    <Target className="h-5 w-5 text-indigo-500 mx-auto mb-2" />
                    <div className="text-xl font-black text-slate-900 dark:text-white leading-none mb-1">{matchScore}%</div>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Fit Score</div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 text-center shadow-sm">
                    <Github className="h-5 w-5 text-slate-700 dark:text-zinc-300 mx-auto mb-2" />
                    <div className="text-xl font-black text-slate-900 dark:text-white leading-none mb-1">34</div>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Day Streak</div>
                  </div>
                </div>
              </div>

              {isTargetCandidate && (
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500 mb-3">Proof of Work</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 rounded-xl border border-slate-100 dark:border-zinc-800/80 bg-white/50 dark:bg-zinc-900/50 p-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500 shrink-0">
                        <Trophy className="h-4 w-4" />
                      </div>
                      <div className="text-left flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">Top 5% Next.js Dev</p>
                        <p className="text-[10px] font-medium text-slate-500">Based on recent repos</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border border-slate-100 dark:border-zinc-800/80 bg-white/50 dark:bg-zinc-900/50 p-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500 shrink-0">
                        <Calendar className="h-4 w-4" />
                      </div>
                      <div className="text-left flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">Interviewing Active</p>
                        <p className={cn("text-[10px] font-medium transition-all", responseTelemetry.color)}>
                          {responseTelemetry.label}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="absolute bottom-6 left-6 right-6">
              <button className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 px-4 py-3 text-sm font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors">
                <Target className="h-4 w-4" /> Add to Pipeline
              </button>
            </div>
          </div>
        </div>
      )}
      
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
