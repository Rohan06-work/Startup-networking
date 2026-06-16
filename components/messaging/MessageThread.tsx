"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Image as ImageIcon, Smile, MoreVertical, Check, CheckCheck, Target, ExternalLink, Github, Trophy, Calendar, ChevronLeft } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { useRealtimeMessages } from "@/hooks/useRealtimeMessages";
import { useRealtimePresence } from "@/hooks/useRealtimePresence";
import { SmartSynergyCompanion } from "./SmartSynergyCompanion";
import { ProfileHoverCard } from "@/components/shared/ProfileHoverCard";
import { sendMessage } from "@/lib/actions/message.actions";
import { PaywallModal } from "@/components/shared/PaywallModal";
import { formatRelativeTime, cn } from "@/lib/utils/helpers";
import { PlatformIntelligenceService } from "@/src/domain/services/PlatformIntelligenceService";
import type { Profile } from "@/types/app.types";
import Link from "next/link";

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
}

export function MessageThread({
  threadId,
  initialMessages,
  currentUser,
  otherParticipants,
}: MessageThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [sending, setSending] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [showPaywall, setShowPaywall] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [searchQuery, setSearchQuery] = useState("");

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

  useRealtimeMessages(
    threadId,
    (newMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMessage.id)) return prev;
        return [...prev, newMessage];
      });
    },
    (updatedMessage) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === updatedMessage.id ? updatedMessage : m))
      );
    }
  );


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

  const participantMap = Object.fromEntries(
    otherParticipants.map((p) => [p.id, p])
  );

  const targetProfile = otherParticipants[0];
  const isTargetCandidate = targetProfile?.role !== "founder" && targetProfile?.role !== "investor";
  
  // Mock proof of work for the inline context pane
  const matchScore = 85 + ((targetProfile?.id?.charCodeAt(2) || 0) % 15 || 0);

  return (
    <div className="flex h-[calc(100vh-6rem)] w-full gap-6 relative">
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
                <div
                  className={cn(
                    "max-w-[70%] rounded-[1.25rem] px-5 py-3.5 text-[15px] leading-relaxed shadow-sm relative text-left",
                    isMe
                      ? "bg-indigo-600 text-white rounded-br-sm shadow-indigo-500/10"
                      : "bg-white dark:bg-zinc-900/80 text-slate-800 dark:text-zinc-200 border border-slate-200/60 dark:border-zinc-800/80 rounded-bl-sm shadow-xs"
                  )}
                >
                  <p className="break-words font-medium">{msg.body}</p>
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
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Typing Indicator */}
        {typingUsers.length > 0 && (
          <div className="relative z-10 px-8 py-2 text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-left animate-pulse bg-white/5 dark:bg-zinc-900/5">
            {typingUsers.map((tu) => tu.full_name).join(", ")} {typingUsers.length === 1 ? "is typing" : "are typing"}
          </div>
        )}

        {/* Smart Replies */}
        {smartReplies.length > 0 && !inputValue.trim() && (
          <div className="relative z-10 px-6 py-3 flex flex-wrap gap-2 justify-start border-t border-slate-200/50 dark:border-zinc-800/50 bg-slate-50/50 dark:bg-zinc-900/50 backdrop-blur-xl">
            {smartReplies.map((reply, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setInputValue(reply)}
                className="rounded-xl border border-indigo-500/20 bg-white dark:bg-zinc-950 px-4 py-2 text-xs font-bold text-slate-800 dark:text-zinc-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all shadow-sm active:scale-95 animate-fade-in"
              >
                {reply}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="border-t border-slate-200/60 dark:border-zinc-800/60 px-6 py-5 bg-white/50 dark:bg-zinc-900/40 backdrop-blur-3xl relative z-10">
          <form
            onSubmit={handleSend}
            className="flex items-end gap-3 bg-white dark:bg-zinc-950 p-2 rounded-3xl border border-slate-200 dark:border-zinc-800 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500 transition-all shadow-sm"
          >
            <input type="hidden" name="thread_id" value={threadId} />
            
            <button type="button" className="shrink-0 rounded-full p-3 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-900 hover:text-indigo-500 transition-colors">
              <ImageIcon className="h-5 w-5" />
            </button>
            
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
            
            <button type="button" className="shrink-0 rounded-full p-3 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-900 hover:text-indigo-500 transition-colors hidden sm:block">
              <Smile className="h-5 w-5" />
            </button>
   
            <button
              type="submit"
              disabled={sending || !inputValue.trim()}
              className="shrink-0 h-12 w-12 rounded-[1.125rem] bg-indigo-600 flex items-center justify-center text-white hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-[0_4px_10px_rgba(79,70,229,0.3)] hover:-translate-y-0.5 disabled:hover:translate-y-0 active:scale-95"
            >
              <Send className="h-5 w-5 -ml-0.5" />
            </button>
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
                        <p className="text-[10px] font-medium text-slate-500">Replies within 4 hours</p>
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
