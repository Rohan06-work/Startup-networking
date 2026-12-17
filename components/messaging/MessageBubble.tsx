"use client";

import { useState } from "react";
import { Pin, Bookmark, Reply, Edit2, Trash2, Smile, Check, CheckCheck, Ghost, Paperclip } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { format } from "date-fns";
import { LinkPreview } from "./LinkPreview";
import { useUserStore } from "@/stores/useUserStore";
import { cn } from "@/lib/utils/helpers";

interface MessageBubbleProps {
  message: any;
  currentUserId: string;
  onReact: (messageId: string, emoji: string) => void;
  onPin: (messageId: string) => void;
  onUnpin: (messageId: string) => void;
  onBookmark: (messageId: string) => void;
  onEdit: (messageId: string, newBody: string) => void;
  onDelete: (messageId: string) => void;
  onReply: (message: any) => void;
  isBookmarked: boolean;
  replyToMessage?: any;
}

const QUICK_REACTIONS = ["👍", "❤️", "😂", "🔥", "🎉", "👀"];

export function MessageBubble({
  message,
  currentUserId,
  onReact,
  onPin,
  onUnpin,
  onBookmark,
  onEdit,
  onDelete,
  onReply,
  isBookmarked,
  replyToMessage,
}: MessageBubbleProps) {
  const { profile } = useUserStore();
  const isOwn = message.sender_id === currentUserId;
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.body);
  const [showReactionPicker, setShowReactionPicker] = useState(false);

  const handleEditSubmit = () => {
    if (editText.trim() && editText !== message.body) {
      onEdit(message.id, editText);
    }
    setIsEditing(false);
  };

  const parseMarkdownLite = (text: string) => {
    if (!text) return "";
    let html = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/`(.*?)`/g, '<code class="bg-black/10 dark:bg-white/10 px-1.5 py-0.5 rounded text-[11px] font-mono">$1</code>');

    return <div dangerouslySetInnerHTML={{ __html: html }} className="whitespace-pre-wrap text-sm leading-relaxed" />;
  };

  // Find URLs for preview card
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = message.body?.match(urlRegex) || [];

  // Group reactions by emoji with user info
  const reactionsMap = (message.reactions || []).reduce((acc: any, reaction: any) => {
    if (!acc[reaction.emoji]) {
      acc[reaction.emoji] = { count: 0, hasOwn: false, users: [] };
    }
    acc[reaction.emoji].count += 1;
    acc[reaction.emoji].users.push(reaction.user?.full_name || "Someone");
    if (reaction.user_id === currentUserId) {
      acc[reaction.emoji].hasOwn = true;
    }
    return acc;
  }, {});

  return (
    <div className={cn("w-full flex my-1.5 px-1", isOwn ? "justify-end" : "justify-start")}>
      <div
        id={message.id}
        className={cn(
          "flex gap-3 max-w-[85%] sm:max-w-[75%] group relative rounded-2xl p-1 transition-all duration-200",
          isOwn ? "flex-row-reverse" : "flex-row",
          "message-bubble-in"
        )}
      >
        {/* Avatar */}
        <Avatar
          src={message.sender?.avatar_url}
          name={message.sender?.full_name ?? message.sender?.username}
          size="sm"
          className={cn(
            "shrink-0 shadow-sm transition-all duration-200 mt-1",
            isOwn
              ? "ring-2 ring-blue-500/20"
              : "ring-2 ring-slate-200/60 dark:ring-zinc-700/60"
          )}
        />

        {/* Message Info + Bubble */}
        <div className={cn("flex flex-col gap-1 min-w-0", isOwn ? "items-end text-right" : "items-start text-left")}>
          {/* Header (Sender Name, Time, Status) */}
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground dark:text-zinc-500 font-medium px-1">
            <span className="font-bold text-slate-700 dark:text-zinc-300">
              {message.sender?.full_name ?? message.sender?.username}
            </span>
            {message.sender?.custom_status_emoji && (
              <span title={message.sender?.custom_status_text} className="cursor-default">{message.sender.custom_status_emoji}</span>
            )}
            {message.is_edited && <span className="text-[9px] italic text-muted-foreground/80 dark:text-zinc-600">(edited)</span>}
          </div>

          {/* Reply Preview */}
          {replyToMessage && (
            <div className="text-[10px] bg-blue-50/60 dark:bg-blue-950/20 border-l-[3px] border-blue-400/50 px-2.5 py-1.5 rounded-r-lg max-w-sm truncate leading-snug text-slate-500 dark:text-zinc-400 mb-0.5">
              <span className="font-bold text-blue-600/80 dark:text-blue-400/80 mr-1">{replyToMessage.sender?.full_name ?? replyToMessage.sender?.username}:</span>
              {replyToMessage.body}
            </div>
          )}

          {/* Content Bubble */}
          <div className={cn(
            "rounded-2xl px-4 py-2.5 text-sm border transition-all duration-200 relative overflow-hidden",
            message.is_deleted
              ? "bg-slate-50/50 dark:bg-card/30 border-slate-200/40 dark:border-border/60"
              : isOwn
                ? "bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 border-blue-500/30 text-white rounded-tr-xs shadow-[0_4px_16px_-2px_rgba(79,70,229,0.3)]"
                : "bg-white dark:bg-zinc-800/90 border-slate-200/80 dark:border-zinc-700/60 text-slate-900 dark:text-zinc-100 rounded-tl-xs shadow-sm"
          )}>
            {message.is_deleted ? (
              <div className="flex items-center gap-2 text-muted-foreground dark:text-zinc-600 italic">
                <Ghost className="h-3.5 w-3.5" />
                <span className="text-xs">This message was deleted</span>
              </div>
            ) : isEditing ? (
              <div className="flex flex-col gap-2 min-w-[220px]">
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 outline-none resize-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                  rows={2}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleEditSubmit();
                    }
                    if (e.key === "Escape") setIsEditing(false);
                  }}
                  autoFocus
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-3 py-1 rounded-lg text-[10px] font-bold border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleEditSubmit}
                    className="px-3 py-1 rounded-lg text-[10px] font-bold bg-blue-600 text-white hover:bg-blue-700 transition-all active:scale-95 shadow-xs"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <div>
                {parseMarkdownLite(message.body)}
                
                {/* Attachments */}
                {message.attachments && message.attachments.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {message.attachments.map((file: any, index: number) => (
                      <a
                        key={index}
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all",
                          isOwn
                            ? "bg-white/15 hover:bg-white/25 text-white/90"
                            : "bg-slate-100 dark:bg-zinc-700/50 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300"
                        )}
                      >
                        <Paperclip className="h-3 w-3 shrink-0" />
                        <span className="truncate flex-1">{file.name}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Timestamp & Read Receipt Footer */}
            {!message.is_deleted && (
              <div className={cn(
                "flex items-center gap-1.5 mt-1.5 text-[10px] font-semibold select-none",
                isOwn ? "justify-end text-blue-100/90" : "justify-end text-muted-foreground dark:text-zinc-400"
              )}>
                <span>{message.created_at ? format(new Date(message.created_at), "h:mm a") : ""}</span>
                {isOwn && (
                  <span
                    className="inline-flex items-center ml-0.5"
                    title={message.read_at ? `Read at ${format(new Date(message.read_at), "h:mm a")}` : "Sent (Unread)"}
                  >
                    {message.read_at ? (
                      <CheckCheck className="h-3.5 w-3.5 text-cyan-300 stroke-[2.5] drop-shadow-[0_0_6px_rgba(103,232,249,0.9)]" />
                    ) : (
                      <Check className="h-3 w-3 text-blue-100/90 stroke-[2.5]" />
                    )}
                  </span>
                )}
              </div>
            )}
          </div>

        {/* Links Preview */}
        {!isEditing && !message.is_deleted && urls.map((url: string, idx: number) => (
          <LinkPreview key={idx} url={url} />
        ))}

        {/* Reactions List */}
        {Object.keys(reactionsMap).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-0.5 px-1">
            {Object.entries(reactionsMap).map(([emoji, data]: [string, any]) => (
              <button
                key={emoji}
                onClick={() => onReact(message.id, emoji)}
                className={cn(
                  "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium transition-all duration-200 active:scale-90",
                  data.hasOwn
                    ? "bg-blue-100/80 dark:bg-blue-900/30 border border-blue-300/50 dark:border-blue-700/50 text-blue-700 dark:text-blue-300 shadow-[0_0_8px_rgba(59,130,246,0.15)]"
                    : "bg-slate-100/60 dark:bg-zinc-800/60 border border-slate-200/60 dark:border-zinc-700/60 hover:border-slate-300 dark:hover:border-zinc-600 text-slate-600 dark:text-zinc-400"
                )}
                title={data.users.join(", ")}
              >
                <span className="text-sm leading-none">{emoji}</span>
                <span className="text-[10px] font-bold">{data.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Hover toolbar — positioned cleanly above the bubble */}
      {!isEditing && !message.is_deleted && (
        <div className={cn(
          "absolute -top-10 opacity-0 group-hover:opacity-100 transition-all duration-200 z-20 flex items-center gap-0.5 bg-white/95 dark:bg-card/80 backdrop-blur-xl border border-slate-200/80 dark:border-zinc-800 shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] rounded-2xl p-1",
          isOwn ? "right-10" : "left-10"
        )}>
          <button
            onClick={() => onReply(message)}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-muted-foreground hover:text-slate-700 dark:hover:text-zinc-300 transition-all active:scale-90"
            title="Reply"
          >
            <Reply className="h-3.5 w-3.5" />
          </button>

          {/* Quick reaction picker */}
          <div className="relative">
            <button
              onClick={() => setShowReactionPicker(!showReactionPicker)}
              className={cn(
                "p-1.5 rounded-lg transition-all active:scale-90",
                showReactionPicker
                  ? "bg-amber-50 dark:bg-amber-900/20 text-amber-500"
                  : "hover:bg-slate-100 dark:hover:bg-zinc-800 text-muted-foreground hover:text-slate-700 dark:hover:text-zinc-300"
              )}
              title="React"
            >
              <Smile className="h-3.5 w-3.5" />
            </button>
            {showReactionPicker && (
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 flex items-center gap-0.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-xl rounded-xl p-1.5 animate-in zoom-in-90 fade-in duration-150">
                {QUICK_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => {
                      onReact(message.id, emoji);
                      setShowReactionPicker(false);
                    }}
                    className="text-lg p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all hover:scale-125 active:scale-90"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <button
            onClick={() => onBookmark(message.id)}
            className={cn(
              "p-1.5 rounded-lg transition-all active:scale-90",
              isBookmarked
                ? "text-amber-500 bg-amber-50 dark:bg-amber-900/20"
                : "hover:bg-slate-100 dark:hover:bg-zinc-800 text-muted-foreground hover:text-slate-700 dark:hover:text-zinc-300"
            )}
            title={isBookmarked ? "Remove bookmark" : "Bookmark"}
          >
            <Bookmark className={cn("h-3.5 w-3.5", isBookmarked && "fill-current")} />
          </button>

          {message.pinned_at ? (
            <button
              onClick={() => onUnpin(message.id)}
              className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg text-blue-500 transition-all active:scale-90"
              title="Unpin"
            >
              <Pin className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              onClick={() => onPin(message.id)}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-muted-foreground hover:text-slate-700 dark:hover:text-zinc-300 transition-all active:scale-90"
              title="Pin"
            >
              <Pin className="h-3.5 w-3.5" />
            </button>
          )}

          {isOwn && (
            <>
              <span className="w-px h-4 bg-slate-200/80 dark:bg-zinc-700/80 mx-0.5" />
              <button
                onClick={() => setIsEditing(true)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-muted-foreground hover:text-slate-700 dark:hover:text-zinc-300 transition-all active:scale-90"
                title="Edit"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onDelete(message.id)}
                className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-muted-foreground hover:text-red-500 transition-all active:scale-90"
                title="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
    </div>
  );
}
