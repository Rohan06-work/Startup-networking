"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Send } from "lucide-react";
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
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b px-6 py-4">
        <div className="flex -space-x-2">
          {otherParticipants.slice(0, 2).map((p) => (
            <Avatar key={p.id} src={p.avatar_url} name={p.full_name} size="sm" />
          ))}
        </div>
        <div>
          <p className="text-sm font-semibold">
            {otherParticipants.map((p) => p.full_name ?? p.username).join(", ")}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((msg) => {
          const isMe = msg.sender_id === currentUser.id;
          const sender = isMe
            ? currentUser
            : participantMap[msg.sender_id] ?? msg.sender;

          return (
            <div
              key={msg.id}
              className={cn("flex gap-3", isMe && "flex-row-reverse")}
            >
              <Avatar
                src={sender?.avatar_url}
                name={sender?.full_name}
                size="sm"
                className="shrink-0 mt-0.5"
              />
              <div
                className={cn(
                  "max-w-[70%] rounded-2xl px-4 py-2.5 text-sm",
                  isMe
                    ? "bg-brand-600 text-white"
                    : "bg-muted text-foreground"
                )}
              >
                <p>{msg.body}</p>
                <p
                  className={cn(
                    "mt-1 text-xs",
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
      <form
        onSubmit={handleSend}
        className="border-t px-6 py-4 flex items-end gap-3"
      >
        <input type="hidden" name="thread_id" value={threadId} />
        <textarea
          name="body"
          rows={1}
          placeholder="Write a message…"
          className="flex-1 resize-none rounded-xl border bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <button
          type="submit"
          disabled={sending}
          className="shrink-0 rounded-xl bg-brand-600 p-2.5 text-white hover:bg-brand-700 disabled:opacity-50 transition-colors"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
