"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { Channel, ChannelMessageWithSender } from "@/src/domain/entities/Channel";
import { Profile } from "@/src/domain/entities/Profile";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Hash, Send, Plus, Smile, Image as ImageIcon, AtSign, AlertCircle, BarChart } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { useRealtimePresence } from "@/hooks/useRealtimePresence";
import { ProfileHoverCard } from "@/components/shared/ProfileHoverCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { triggerCircleAiFacilitator } from "@/lib/actions/circles.actions";
import {
  addChannelReaction,
  removeChannelReaction,
  pinChannelMessage,
  unpinChannelMessage,
  editChannelMessage,
  deleteChannelMessage,
  votePoll,
} from "@/lib/actions/community-premium.actions";
import { ChannelMessageBubble } from "./ChannelMessageBubble";
import { ChannelThreadPanel } from "./ChannelThreadPanel";
import { PollCreator } from "./PollCreator";

interface ChatWindowProps {
  channel: Channel;
  user: Profile | null;
}

export function ChatWindow({ channel, user }: ChatWindowProps) {
  const [messages, setMessages] = useState<any[]>([]);
  const [polls, setPolls] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeThreadMessage, setActiveThreadMessage] = useState<any | null>(null);
  const [showPollCreator, setShowPollCreator] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const supabase = useMemo(() => createClient(), []);

  const { onlineUsers, typingUsers, setTyping } = useRealtimePresence(
    `channel:${channel.id}`,
    user ? { id: user.id, username: user.username, full_name: user.full_name, avatar_url: user.avatar_url } : null
  );

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredMessages = searchQuery.trim()
    ? messages.filter((m) => m.content?.toLowerCase().includes(searchQuery.toLowerCase()))
    : messages;

  // Initial Fetch: Messages & Reactions & Polls
  useEffect(() => {
    setIsLoading(true);
    setError(null);
    setMessages([]);
    setPolls([]);

    const fetchData = async () => {
      // Fetch messages
      const { data: messagesData, error: fetchError } = await supabase
        .from("channel_messages")
        .select(`
          *,
          sender:profiles(id, username, full_name, avatar_url, role),
          reactions:channel_message_reactions(*, user:profiles(id, username, full_name))
        `)
        .eq("channel_id", channel.id)
        .is("parent_message_id", null)
        .order("created_at", { ascending: true })
        .limit(50);

      if (fetchError) {
        setError(fetchError.message);
      } else if (messagesData) {
        setMessages(messagesData);
      }

      // Fetch polls
      const { data: pollsData } = await (supabase as any)
        .from("channel_polls")
        .select("*")
        .eq("channel_id", channel.id);

      if (pollsData) {
        setPolls(pollsData);
      }

      setIsLoading(false);
    };

    fetchData();

    // Setup Realtime channels
    const messagesChannel = supabase
      .channel(`channel_messages:${channel.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "channel_messages", filter: `channel_id=eq.${channel.id}` },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            const newMsg = payload.new;
            if (newMsg.parent_message_id) return; // Managed inside thread panel

            const { data: sender } = await supabase
              .from("profiles")
              .select("id, username, full_name, avatar_url, role")
              .eq("id", newMsg.sender_id)
              .single();

            setMessages((prev) => {
              if (prev.some((m) => m.id === newMsg.id)) return prev;
              return [...prev, { ...newMsg, sender, reactions: [] }];
            });
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new;
            setMessages((prev) =>
              prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m))
            );
          }
        }
      )
      .subscribe();

    // Reactions channel
    const reactionsChannel = supabase
      .channel(`channel_reactions:${channel.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "channel_message_reactions" },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            const newReact = payload.new;
            const { data: userProfile } = await supabase
              .from("profiles")
              .select("id, username, full_name")
              .eq("id", newReact.user_id)
              .single();

            setMessages((prev) =>
              prev.map((m) => {
                if (m.id === newReact.message_id) {
                  const reacts = m.reactions || [];
                  if (reacts.some((r: any) => r.id === newReact.id)) return m;
                  return {
                    ...m,
                    reactions: [...reacts, { ...newReact, user: userProfile }],
                  };
                }
                return m;
              })
            );
          } else if (payload.eventType === "DELETE") {
            const oldReact = payload.old;
            setMessages((prev) =>
              prev.map((m) =>
                m.reactions?.some((r: any) => r.id === oldReact.id)
                  ? { ...m, reactions: m.reactions.filter((r: any) => r.id !== oldReact.id) }
                  : m
              )
            );
          }
        }
      )
      .subscribe();

    // Polls channel
    const pollsChannel = supabase
      .channel(`channel_polls:${channel.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "channel_polls", filter: `channel_id=eq.${channel.id}` },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setPolls((prev) => [...prev, payload.new]);
          } else if (payload.eventType === "UPDATE") {
            setPolls((prev) =>
              prev.map((p) => (p.id === payload.new.id ? payload.new : p))
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(reactionsChannel);
      supabase.removeChannel(pollsChannel);
    };
  }, [channel.id, supabase]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    setTyping(true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setTyping(false);
    }, 1500);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!content.trim() || !user) return;

    setTyping(false);
    const messageContent = content;
    setContent("");

    try {
      const { error } = await supabase.from("channel_messages").insert({
        channel_id: channel.id,
        sender_id: user.id,
        content: messageContent,
      });

      if (error) throw error;

      if (messageContent.toLowerCase().includes("@ai") || messageContent.toLowerCase().includes("@moderator")) {
        triggerCircleAiFacilitator(channel.id, messageContent).catch((err) =>
          console.error("Circle AI facilitator trigger error:", err)
        );
      }
    } catch (err: any) {
      setError(err.message || "Message could not be sent.");
    }
  };

  // Reactions
  const handleReact = async (messageId: string, emoji: string) => {
    const msg = messages.find((m) => m.id === messageId);
    const existing = msg?.reactions?.find((r: any) => r.user_id === user?.id && r.emoji === emoji);

    if (existing) {
      await removeChannelReaction(messageId, emoji);
    } else {
      await addChannelReaction(messageId, emoji);
    }
  };

  // Pins
  const handlePin = async (messageId: string) => {
    await pinChannelMessage(messageId);
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, pinned_at: new Date().toISOString() } : m))
    );
  };

  const handleUnpin = async (messageId: string) => {
    await unpinChannelMessage(messageId);
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, pinned_at: null } : m))
    );
  };

  // Edit / Delete
  const handleEdit = async (messageId: string, text: string) => {
    await editChannelMessage(messageId, text);
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, content: text, is_edited: true } : m))
    );
  };

  const handleDelete = async (messageId: string) => {
    await deleteChannelMessage(messageId);
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, content: "This message was deleted.", is_deleted: true } : m))
    );
  };

  // Poll Vote
  const handleVotePoll = async (pollId: string, optionIdx: number) => {
    await votePoll(pollId, optionIdx);
  };

  return (
    <div className="flex-1 flex gap-4 relative min-h-0 bg-background/35">
      {/* Primary chat window */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {/* Chat Header */}
        <div className="flex flex-wrap min-h-16 items-center justify-between gap-2.5 border-b border-border/70 bg-card/55 px-4 py-3 backdrop-blur-xl sm:px-6 min-w-0">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10">
              <Hash className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0 text-left">
              <div className="flex items-center gap-2 leading-none">
                <h1 className="truncate text-sm font-bold text-foreground leading-none">{channel.name}</h1>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </div>
              <p className="truncate text-[10px] text-muted-foreground mt-1">{channel.description || "Open workspace for focused founder discussion."}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative hidden sm:block">
              <input
                type="text"
                placeholder="Search Circle..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-32 lg:w-40 rounded-full border border-border/80 bg-background/45 px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-blue-500/30 focus:w-44 transition-all"
              />
            </div>

            <div className="hidden items-center gap-3 rounded-xl border border-border/70 bg-background/45 px-3 py-1.5 sm:flex">
              <div className="flex -space-x-2 overflow-hidden">
                {Object.values(onlineUsers).slice(0, 4).map((ou) => (
                  <ProfileHoverCard key={ou.id} profile={ou as any}>
                    <Avatar className="h-6 w-6 rounded-full border-2 border-background cursor-pointer">
                      <AvatarImage src={ou.avatar_url || ""} />
                      <AvatarFallback className="bg-blue-500/10 text-[8px] text-blue-600 dark:text-blue-400">
                        {ou.username?.[0] || "?"}
                      </AvatarFallback>
                    </Avatar>
                  </ProfileHoverCard>
                ))}
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                {Object.keys(onlineUsers).length} online
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div className="border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-left text-xs font-semibold text-amber-700 dark:text-amber-300 sm:px-6">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {error}
            </span>
          </div>
        )}

        {/* Message Stream */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          {isLoading ? (
            <div className="space-y-4 py-4">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex gap-4">
                  <div className="h-10 w-10 animate-pulse rounded-xl bg-muted" />
                  <div className="flex-1 space-y-2"><div className="h-3 w-32 animate-pulse rounded-full bg-muted" /><div className="h-4 w-4/5 animate-pulse rounded-full bg-muted" /></div>
                </div>
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-16 px-4">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-2">Start #{channel.name}</h2>
              <p className="text-xs text-muted-foreground max-w-sm leading-relaxed mb-6">Ask a question, share a milestone, or get co-founder suggestions right here.</p>
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const msgPoll = polls.find((p) => p.channel_id === channel.id && msg.content.includes(`/poll:${p.id}`) || false);
              return (
                <ChannelMessageBubble
                  key={msg.id}
                  message={msg}
                  currentUserId={user?.id || ""}
                  onReact={handleReact}
                  onPin={handlePin}
                  onUnpin={handleUnpin}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onReplyInThread={(m) => setActiveThreadMessage(m)}
                  poll={msgPoll}
                  onVotePoll={handleVotePoll}
                />
              );
            })
          )}
        </div>

        {/* Typing */}
        {typingUsers.length > 0 && (
          <div className="px-8 py-2 text-xs font-semibold text-muted-foreground dark:text-zinc-500 text-left animate-pulse bg-white/[0.01]">
            {typingUsers.map((tu) => tu.full_name).join(", ")} is typing...
          </div>
        )}

        {/* Message Input Area */}
        <div className="p-6 pt-0">
          <form
            onSubmit={handleSendMessage}
            className="relative glass-panel rounded-2xl border border-border/80 p-2 bg-card/85 focus-within:border-blue-500/30 transition-all shadow-sm"
          >
            <div className="flex items-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowPollCreator(true)}
                className="h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted"
                title="Create poll"
              >
                <BarChart className="h-5 w-5" />
              </Button>

              <textarea
                value={content}
                onChange={handleTextareaChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={`Message #${channel.name}`}
                className="flex-1 bg-transparent border-none focus:ring-0 text-foreground placeholder:text-muted-foreground text-sm py-2.5 resize-none max-h-32 min-h-[44px] outline-none"
                rows={1}
              />

              <div className="flex items-center gap-1">
                <Button type="submit" disabled={!content.trim()} className="h-10 w-10 rounded-xl bg-blue-600 text-white hover:bg-blue-700 shadow-sm">
                  <Send className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Poll Creator modal */}
      {showPollCreator && (
        <PollCreator
          channelId={channel.id}
          onPollCreated={(newPoll) => {
            setPolls((prev) => [...prev, newPoll]);
            // Append trigger command to compose box to insert poll link in channel
            setContent((prev) => `${prev}\nCheck out this poll: /poll:${newPoll.id}`);
          }}
          onClose={() => setShowPollCreator(false)}
        />
      )}

      {/* Side thread replies panel */}
      {activeThreadMessage && (
        <ChannelThreadPanel
          parentMessage={activeThreadMessage}
          currentUserId={user?.id || ""}
          onSendReply={async (text) => {
            if (!user) return;
            await (supabase as any).from("channel_messages").insert({
              channel_id: channel.id,
              sender_id: user.id,
              content: text,
              parent_message_id: activeThreadMessage.id,
            });
          }}
          onClose={() => setActiveThreadMessage(null)}
        />
      )}
    </div>
  );
}
