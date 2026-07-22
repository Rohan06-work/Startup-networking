"use client";

import { useEffect, useState, useRef } from "react";
import { X, Send } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { formatDistanceToNow } from "date-fns";
import { createClient } from "@/lib/supabase/client";

interface ChannelThreadPanelProps {
  parentMessage: any;
  currentUserId: string;
  onSendReply: (content: string) => Promise<void>;
  onClose: () => void;
}

export function ChannelThreadPanel({
  parentMessage,
  currentUserId,
  onSendReply,
  onClose,
}: ChannelThreadPanelProps) {
  const [replies, setReplies] = useState<any[]>([]);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchReplies = async () => {
      setLoading(true);
      const { data } = await (supabase as any)
        .from("channel_messages")
        .select("*, sender:profiles(id, username, full_name, avatar_url, role)")
        .eq("parent_message_id", parentMessage.id)
        .order("created_at", { ascending: true });

      if (data) {
        setReplies(data);
      }
      setLoading(false);
    };

    fetchReplies();

    const channel = supabase
      .channel(`channel_thread:${parentMessage.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "channel_messages",
          filter: `parent_message_id=eq.${parentMessage.id}`,
        },
        async (payload) => {
          const newReply = payload.new;
          const { data: profile } = await supabase
            .from("profiles")
            .select("id, username, full_name, avatar_url, role")
            .eq("id", newReply.sender_id)
            .single();

          setReplies((prev) => [
            ...prev,
            { ...newReply, sender: profile },
          ]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [parentMessage.id, supabase]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [replies]);

  const handleSend = async () => {
    if (!replyText.trim()) return;
    await onSendReply(replyText);
    setReplyText("");
  };

  return (
    <div className="absolute right-0 top-0 bottom-0 z-40 w-80 border-l border-border/85 bg-background/95 p-5 shadow-depth-2 backdrop-blur-md flex flex-col animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 pb-3 mb-4 shrink-0">
        <h4 className="font-display text-sm font-bold text-foreground">Thread</h4>
        <button
          onClick={onClose}
          className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Thread Stream */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
        {/* Parent Message */}
        <div className="border-b border-border/40 pb-3.5 space-y-2 text-left">
          <div className="flex items-center gap-2">
            <Avatar src={parentMessage.sender?.avatar_url} name={parentMessage.sender?.full_name ?? parentMessage.sender?.username} size="xs" />
            <span className="text-xs font-bold text-foreground">
              {parentMessage.sender?.full_name ?? parentMessage.sender?.username}
            </span>
          </div>
          <p className="text-xs text-foreground/90 bg-secondary/10 p-2.5 rounded-xl border border-border/50 break-words leading-relaxed">
            {parentMessage.content}
          </p>
        </div>

        {/* Replies List */}
        <div className="space-y-3.5">
          {loading && replies.length === 0 ? (
            <div className="text-center text-xs text-muted-foreground py-4">Loading replies...</div>
          ) : replies.length === 0 ? (
            <div className="text-center text-xs text-muted-foreground/60 py-4">No replies yet. Start the conversation!</div>
          ) : (
            replies.map((reply) => (
              <div key={reply.id} className="flex gap-2.5 items-start text-left">
                <Avatar src={reply.sender?.avatar_url} name={reply.sender?.full_name ?? reply.sender?.username} size="xs" className="shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-1.5 mb-0.5">
                    <span className="text-[10px] font-bold text-foreground truncate max-w-[120px]">
                      {reply.sender?.full_name ?? reply.sender?.username}
                    </span>
                    <span className="text-[8px] text-muted-foreground">
                      {reply.created_at ? formatDistanceToNow(new Date(reply.created_at)) + " ago" : ""}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed break-words">{reply.content}</p>
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Composer */}
      <div className="flex items-center gap-2 border-t border-border/50 pt-3.5 shrink-0">
        <input
          type="text"
          placeholder="Reply..."
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          className="flex-1 text-xs rounded-xl border border-border bg-secondary/20 px-3.5 py-2.5 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all text-foreground"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={!replyText.trim()}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-glow-blue disabled:opacity-40 hover:bg-blue-700 transition-all active:scale-95 shrink-0"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
