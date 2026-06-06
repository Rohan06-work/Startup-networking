"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Send, Image as ImageIcon, Smile, MoreVertical } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { useRealtimeMessages } from "@/hooks/useRealtimeMessages";
import { sendMessage } from "@/lib/actions/message.actions";
import { formatRelativeTime, cn } from "@/lib/utils/helpers";
import type { Profile } from "@/types/app.types";

interface MessageThreadProps {
  threadId: string;
  initialMessages: Message[];
  currentUser: Profile;
  otherParticipants: Pick<Profile, "id" | "username" | "full_name" | "avatar_url">[];
}

interface Message {
  id: string;
  body: string;
  sender_id: string;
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

  const { data: messages = initialMessages } = useQuery({
    queryKey: ["messages", threadId],
    initialData: initialMessages,
    staleTime: Infinity, // Only updated via realtime
  });

  useRealtimeMessages(threadId);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = fd.get("body") as string;
    if (!body.trim()) return;
    setSending(true);
    e.currentTarget.reset();
    await sendMessage(fd);
    setSending(false);
  }

  const participantMap = Object.fromEntries(
    otherParticipants.map((p) => [p.id, p])
  );

  return (
    <div className="flex h-[calc(100vh-6rem)] flex-col glass-panel rounded-[2rem] border border-white/5 overflow-hidden shadow-[0_24px_70px_-48px_rgba(15,23,42,0.35)] relative bg-background/50">
      <div className="absolute inset-0 bg-gradient-to-b from-blue-50 via-transparent to-rose-50 pointer-events-none" />
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 px-6 py-4 glass-dark relative z-10">
        <div className="flex items-center gap-4">
          <div className="flex -space-x-3">
            {otherParticipants.slice(0, 2).map((p) => (
              <Avatar key={p.id} src={p.avatar_url} name={p.full_name} size="md" className="border-2 border-background" />
            ))}
          </div>
          <div>
            <p className="text-base font-bold text-white">
              {otherParticipants.map((p) => p.full_name ?? p.username).join(", ")}
            </p>
            <p className="text-xs font-medium text-brand-400 flex items-center gap-1.5 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-400 shadow-[0_0_5px_rgba(99,102,241,0.8)]" />
              Active now
            </p>
          </div>
        </div>
        <button className="h-10 w-10 rounded-full hover:bg-white/5 flex items-center justify-center text-muted-foreground transition-colors">
          <MoreVertical className="h-5 w-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 relative z-10 hide-scrollbar">
        {messages.map((msg, index) => {
          const isMe = msg.sender_id === currentUser.id;
          const sender = isMe
            ? currentUser
            : participantMap[msg.sender_id] ?? msg.sender;

          const showAvatar = index === messages.length - 1 || messages[index + 1]?.sender_id !== msg.sender_id;

          return (
            <div
              key={msg.id}
              className={cn("flex gap-3", isMe && "flex-row-reverse")}
            >
              {showAvatar ? (
                <Avatar
                  src={sender?.avatar_url}
                  name={sender?.full_name}
                  size="sm"
                  className="shrink-0 mt-auto"
                />
              ) : (
                <div className="w-8 shrink-0" /> // spacer
              )}
              <div
                className={cn(
                  "max-w-[70%] rounded-2xl px-5 py-3 text-[15px] leading-relaxed shadow-sm relative",
                  isMe
                    ? "bg-gradient-to-br from-brand-600 to-brand-500 text-white rounded-br-sm"
                    : "bg-white/5 text-white border border-white/5 rounded-bl-sm"
                )}
              >
                <p>{msg.body}</p>
                <p
                  className={cn(
                    "mt-1.5 text-[10px] font-medium tracking-wider",
                    isMe ? "text-brand-200" : "text-muted-foreground"
                  )}
                >
                  {formatRelativeTime(msg.created_at)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-white/5 px-6 py-5 glass-dark relative z-10">
        <form
          onSubmit={handleSend}
          className="flex items-end gap-3 bg-white/[0.03] p-2 rounded-3xl border border-white/5 focus-within:bg-white/[0.05] focus-within:border-cyan-300/30 transition-all"
        >
          <input type="hidden" name="thread_id" value={threadId} />
          
          <button type="button" className="shrink-0 rounded-full p-3 text-muted-foreground hover:text-brand-400 transition-colors">
            <ImageIcon className="h-5 w-5" />
          </button>
          
          <textarea
            name="body"
            rows={1}
            placeholder="Type a message..."
            className="flex-1 resize-none bg-transparent px-2 py-3.5 text-[15px] text-white placeholder:text-muted-foreground/60 focus:outline-none max-h-32"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
          />
          
          <button type="button" className="shrink-0 rounded-full p-3 text-muted-foreground hover:text-brand-400 transition-colors hidden sm:block">
            <Smile className="h-5 w-5" />
          </button>

          <button
            type="submit"
            disabled={sending}
            className="shrink-0 h-12 w-12 rounded-full bg-blue-600 flex items-center justify-center text-white hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-lg shadow-cyan-300/20"
          >
            <Send className="h-5 w-5 -ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
