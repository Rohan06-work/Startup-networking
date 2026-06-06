"use client";

import { useEffect, useState, useRef } from "react";
import { Channel, ChannelMessageWithSender } from "@/src/domain/entities/Channel";
import { Profile } from "@/src/domain/entities/Profile";
import { createClient } from "@/lib/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Hash, Send, Plus, Smile, Image as ImageIcon, AtSign } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

interface ChatWindowProps {
  channel: Channel;
  user: Profile | null;
}

export function ChatWindow({ channel, user }: ChatWindowProps) {
  const [messages, setMessages] = useState<ChannelMessageWithSender[]>([]);
  const [content, setContent] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    // Initial fetch
    const fetchMessages = async () => {
      const { data } = await supabase
        .from("channel_messages")
        .select(`
          *,
          sender:profiles(id, username, full_name, avatar_url)
        `)
        .eq("channel_id", channel.id)
        .order("created_at", { ascending: true })
        .limit(50);
      
      if (data) setMessages(data as any);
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
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [channel.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!content.trim() || !user) return;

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
    } catch (error) {
      console.error("Message Error:", error);
      // Remove optimistic message on write failure
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-zinc-950/20">
      {/* Chat Header */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-white/5 bg-background/30 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/5">
            <Hash className="h-5 w-5 text-brand-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-white">{channel.name}</h1>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-emerald-400 border border-emerald-500/20">
                Live Sync
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground">{channel.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex -space-x-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-6 w-6 rounded-full bg-zinc-800 border-2 border-background" />
            ))}
            <div className="h-6 w-6 rounded-full bg-brand-500/10 border-2 border-background flex items-center justify-center text-[8px] font-bold text-brand-400">
              +12
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-16 px-4">
            <div className="relative mb-6">
              {/* Pulsing neon backing rings */}
              <div className="absolute inset-0 rounded-full bg-brand-500/10 blur-2xl animate-pulse" />
              <div className="relative h-20 w-20 rounded-3xl bg-brand-500/10 flex items-center justify-center border border-brand-500/20 shadow-[0_8px_30px_rgba(99,102,241,0.15)]">
                <Hash className="h-10 w-10 text-brand-400 animate-bounce" />
              </div>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight mb-2">
              Welcome to #{channel.name}!
            </h2>
            <p className="text-xs text-muted-foreground max-w-sm leading-relaxed mb-6">
              This is the very beginning of the #{channel.name} channel. Be the first to start the momentum and connect with fellow builders!
            </p>
            <div className="flex gap-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-brand-400 bg-brand-500/10 px-3 py-1.5 rounded-full border border-brand-500/20">
                🚀 Seed Momentum
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
                💬 Real-time Active
              </span>
            </div>
            <div className="h-px w-full bg-gradient-to-r from-white/5 to-transparent mt-12" />
          </div>
        ) : (
          <div className="pb-4">
            <div className="h-14 w-14 rounded-2xl bg-brand-500/10 flex items-center justify-center mb-4 border border-brand-500/20">
              <Hash className="h-7 w-7 text-brand-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-1">Ecosystem Channel #{channel.name}</h2>
            <p className="text-xs text-muted-foreground">Historical records loaded. Direct communication is active.</p>
            <div className="h-px w-full bg-gradient-to-r from-white/5 to-transparent mt-6" />
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg, i) => {
            const isMe = msg.sender_id === user?.id;
            const showAvatar = i === 0 || messages[i-1].sender_id !== msg.sender_id;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex gap-4 ${showAvatar ? "mt-4" : "mt-0"}`}
              >
                <div className="w-10 flex-shrink-0">
                  {showAvatar ? (
                    <Avatar className="h-10 w-10 rounded-xl border border-white/5">
                      <AvatarImage src={msg.sender?.avatar_url || ""} />
                      <AvatarFallback className="bg-brand-500/10 text-brand-400 text-xs">
                        {msg.sender?.username?.[0] || msg.sender?.full_name?.[0] || "?"}
                      </AvatarFallback>
                    </Avatar>
                  ) : (
                    <div className="w-full text-[10px] text-muted-foreground opacity-0 hover:opacity-100 text-center transition-opacity">
                      {format(new Date(msg.created_at), "HH:mm")}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  {showAvatar && (
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-white hover:underline cursor-pointer">
                        {msg.sender?.full_name || (msg.sender?.username ? `@${msg.sender.username}` : "Deleted User")}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {format(new Date(msg.created_at), "h:mm a")}
                      </span>
                    </div>
                  )}
                  <p className="text-sm text-zinc-300 leading-relaxed break-words">
                    {msg.content}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Message Input */}
      <div className="p-6 pt-0">
        <form 
          onSubmit={handleSendMessage}
          className="relative glass-panel rounded-2xl border border-white/5 p-2 bg-white/5 focus-within:border-brand-500/30 transition-all shadow-[0_24px_70px_-48px_rgba(15,23,42,0.35)]"
        >
          <div className="flex items-end gap-2">
            <Button type="button" variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-muted-foreground hover:text-white hover:bg-white/5">
              <Plus className="h-5 w-5" />
            </Button>
            
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={`Message #${channel.name}`}
              className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder:text-muted-foreground text-sm py-2.5 resize-none max-h-32 min-h-[44px] custom-scrollbar"
              rows={1}
            />

            <div className="flex items-center gap-1">
              <Button type="button" variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-muted-foreground hover:text-white hover:bg-white/5">
                <Smile className="h-5 w-5" />
              </Button>
              <Button 
                type="submit" 
                disabled={!content.trim()}
                className={`h-10 w-10 rounded-xl transition-all ${
                  content.trim() 
                    ? "bg-blue-600 text-white hover:bg-blue-700 scale-110"
                    : "bg-white/5 text-muted-foreground"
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
