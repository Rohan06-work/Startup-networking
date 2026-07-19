"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { Channel, ChannelMessageWithSender } from "@/src/domain/entities/Channel";
import { Profile } from "@/src/domain/entities/Profile";
import { createClient } from "@/lib/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Hash, Send, Plus, Smile, Image as ImageIcon, AtSign, AlertCircle, Radio, Users } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useRealtimePresence } from "@/hooks/useRealtimePresence";
import { ProfileHoverCard } from "@/components/shared/ProfileHoverCard";
import { triggerCircleAiFacilitator } from "@/lib/actions/circles.actions";

interface ChatWindowProps {
  channel: Channel;
  user: Profile | null;
}

export function ChatWindow({ channel, user }: ChatWindowProps) {
  const [messages, setMessages] = useState<ChannelMessageWithSender[]>([]);
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const supabase = useMemo(() => createClient(), []);

  const { onlineUsers, typingUsers, setTyping } = useRealtimePresence(
    `channel:${channel.id}`,
    user
      ? {
          id: user.id,
          username: user.username,
          full_name: user.full_name,
          avatar_url: user.avatar_url,
        }
      : null
  );

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredMessages = searchQuery.trim()
    ? messages.filter((m) => m.content.toLowerCase().includes(searchQuery.toLowerCase()))
    : messages;


  useEffect(() => {
    setIsLoading(true);
    setError(null);
    setMessages([]);

    // Initial fetch
    const fetchMessages = async () => {
      const { data, error: fetchError } = await supabase
        .from("channel_messages")
        .select(`
          *,
          sender:profiles(id, username, full_name, avatar_url)
        `)
        .eq("channel_id", channel.id)
        .order("created_at", { ascending: true })
        .limit(50);
      
      if (fetchError) {
        setError(fetchError.message);
      } else if (data) {
        setMessages(data as any);
      }
      setIsLoading(false);
    };

    fetchMessages();

    // Subscribe to new messages
    const subscription = supabase
      .channel(`channel:${channel.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "channel_messages",
          filter: `channel_id=eq.${channel.id}`,
        },
        async (payload) => {
          // Fetch sender details separately since payload doesn't include joins
          const { data: sender } = await supabase
            .from("profiles")
            .select("id, username, full_name, avatar_url")
            .eq("id", payload.new.sender_id)
            .single();

          const newMessage = {
            ...payload.new,
            sender: sender || { id: payload.new.sender_id, username: "unknown", full_name: "Unknown", avatar_url: null }
          } as any as ChannelMessageWithSender;

          setMessages((prev) => {
            // Deduplicate optimistic messages
            const filtered = prev.filter(
              (m) => !(m.sender_id === payload.new.sender_id && m.content === payload.new.content && m.id.startsWith("optimistic-"))
            );
            return [...filtered, newMessage];
          });
        }
      )
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR") {
          setError("Realtime updates could not connect. Messages can still be sent, but live sync may be delayed.");
        }
      });

    return () => {
      supabase.removeChannel(subscription);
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
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    const messageContent = content;
    setContent("");

    // Optimistic message generation
    const tempId = `optimistic-${Date.now()}`;
    const optimisticMessage = {
      id: tempId,
      channel_id: channel.id,
      sender_id: user.id,
      content: messageContent,
      created_at: new Date().toISOString(),
      sender: {
        id: user.id,
        username: user.username || "me",
        full_name: user.full_name || "Me",
        avatar_url: user.avatar_url || null
      }
    } as any as ChannelMessageWithSender;

    setMessages((prev) => [...prev, optimisticMessage]);

    try {
      const { error } = await (supabase
        .from("channel_messages") as any)
        .insert({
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
    } catch (error) {
      const message = error instanceof Error ? error.message : "Message could not be sent.";
      setError(message);
      // Remove optimistic message on write failure
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-background/35">
      {/* Chat Header */}
      <div className="flex min-h-16 items-center justify-between gap-3 border-b border-border/70 bg-card/55 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10">
            <Hash className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="min-w-0 text-left">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-sm font-bold text-foreground">{channel.name}</h1>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Live Sync
              </span>
            </div>
            <p className="truncate text-[10px] text-muted-foreground">{channel.description || "Open workspace for focused founder discussion."}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative hidden sm:block">
            <input
              type="text"
              placeholder="Search Circle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-40 rounded-full border border-border/80 bg-background/45 px-3.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-blue-500/30 focus:w-48 transition-all"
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

          <div className="hidden items-center gap-2 rounded-xl border border-border/70 bg-background/45 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground sm:flex">
            <Users className="h-3.5 w-3.5" />
            {messages.length} messages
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

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar"
      >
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
            <div className="relative mb-6">
              <div className="absolute inset-0 rounded-full bg-blue-500/10 blur-2xl animate-pulse" />
              <div className="relative h-20 w-20 rounded-3xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shadow-[0_8px_30px_rgba(37,99,235,0.15)]"><Hash className="h-10 w-10 text-blue-600 dark:text-blue-400" /></div>
            </div>
            <h2 className="text-2xl font-black text-foreground tracking-tight mb-2">Start #{channel.name}</h2>
            <p className="text-xs text-muted-foreground max-w-sm leading-relaxed mb-6">Start with a specific ask, a shipped update, or a useful resource for the next builder who lands here.</p>
            <div className="flex gap-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-full border border-blue-500/20"><Radio className="h-3 w-3" />Seed Momentum</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">Real-time Active</span>
            </div>
            <div className="h-px w-full bg-gradient-to-r from-border to-transparent mt-12" />
          </div>
        ) : (
          <div className="pb-4">
            <div className="h-14 w-14 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4 border border-blue-500/20"><Hash className="h-7 w-7 text-blue-600 dark:text-blue-400" /></div>
            <h2 className="text-xl font-bold text-foreground mb-1">#{channel.name}</h2>
            <p className="text-xs text-muted-foreground">Historical records loaded. Direct communication is active.</p>
            <div className="h-px w-full bg-gradient-to-r from-border to-transparent mt-6" />
          </div>
        )}

        <AnimatePresence initial={false}>
          {filteredMessages.map((msg, i) => {
            const isMe = msg.sender_id === user?.id;
            const isConsecutive = i > 0 &&
              messages[i - 1].sender_id === msg.sender_id &&
              (new Date(msg.created_at).getTime() - new Date(messages[i - 1].created_at).getTime() < 2 * 60 * 1000);
            const showAvatar = !isConsecutive;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex gap-4 ${showAvatar ? "mt-4" : "mt-0.5"}`}
              >
                <div className="w-10 flex-shrink-0">
                  {showAvatar ? (
                    <ProfileHoverCard profile={msg.sender as any}>
                      <Avatar className="h-10 w-10 rounded-xl border border-border cursor-pointer">
                        <AvatarImage src={msg.sender?.avatar_url || ""} />
                        <AvatarFallback className="bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs">
                          {msg.sender?.username?.[0] || msg.sender?.full_name?.[0] || "?"}
                        </AvatarFallback>
                      </Avatar>
                    </ProfileHoverCard>
                  ) : (
                    <div className="w-full text-[10px] text-muted-foreground opacity-0 hover:opacity-100 text-center transition-opacity py-1">
                      {format(new Date(msg.created_at), "HH:mm")}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  {showAvatar && (
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-foreground hover:underline cursor-pointer">
                        {msg.sender?.full_name || (msg.sender?.username ? `@${msg.sender.username}` : "Deleted User")}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-medium">
                        {format(new Date(msg.created_at), "h:mm a")}
                      </span>
                    </div>
                  )}
                  <p className="text-sm text-foreground/85 leading-relaxed break-words">
                    {msg.content}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Typing Indicator */}
      {typingUsers.length > 0 && (
        <div className="px-8 py-2 text-xs font-semibold text-slate-400 dark:text-zinc-500 text-left animate-pulse bg-white/[0.01]">
          {typingUsers.map((tu) => tu.full_name).join(", ")}{" "}
          {typingUsers.length === 1 ? "is" : "are"} typing...
        </div>
      )}

      {/* Message Input */}
      <div className="p-6 pt-0">
        <form 
          onSubmit={handleSendMessage}
          className="relative glass-panel rounded-2xl border border-border/80 p-2 bg-card/80 focus-within:border-blue-500/30 transition-all shadow-[0_24px_70px_-48px_rgba(15,23,42,0.35)]"
        >
          <div className="flex items-end gap-2">
            <Button type="button" variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted">
              <Plus className="h-5 w-5" />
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
              className="flex-1 bg-transparent border-none focus:ring-0 text-foreground placeholder:text-muted-foreground text-sm py-2.5 resize-none max-h-32 min-h-[44px] custom-scrollbar outline-none"
              rows={1}
            />

            <div className="flex items-center gap-1">
              <Button type="button" variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted">
                <Smile className="h-5 w-5" />
              </Button>
              <Button 
                type="submit" 
                disabled={!content.trim()}
                className={`h-10 w-10 rounded-xl transition-all ${
                  content.trim() 
                    ? "bg-blue-600 text-white hover:bg-blue-700 scale-110"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </form>
        <div className="mt-2 flex items-center gap-4 text-[10px] text-muted-foreground font-medium px-2">
          <span className="flex items-center gap-1"><AtSign className="h-3 w-3" /> Mentions</span>
          <span className="flex items-center gap-1"><ImageIcon className="h-3 w-3" /> Media</span>
        </div>
      </div>
    </div>
  );
}
