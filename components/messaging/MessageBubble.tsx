"use client";

import { useState, Fragment } from "react";
import { Pin, Bookmark, Reply, Edit2, Trash2, Smile, Check, CheckCheck, Ghost, Paperclip, Clock, AlertCircle, RotateCcw } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { format } from "date-fns";
import { LinkPreview } from "./LinkPreview";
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
  onRetry?: (message: any) => void;
  onJumpToMessage?: (messageId: string) => void;
  isBookmarked: boolean;
  isGrouped?: boolean;
  isHighlighted?: boolean;
  replyToMessage?: any;
}

const QUICK_REACTIONS = ["👍", "❤️", "😂", "🔥", "🎉", "👀"];
const TOKEN_REGEX = /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|https?:\/\/[^\s]+)/g;

function renderFormattedText(text: string, isOwn: boolean) {
  if (!text) return null;
  const parts = text.split(TOKEN_REGEX);

  return (
    <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">
      {parts.map((part, idx) => {
        if (!part) return null;

        const mdLink = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
        if (mdLink) {
          return (
            <a
              key={idx}
              href={mdLink[2]}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "underline underline-offset-2 font-medium",
                isOwn ? "text-blue-100 hover:text-white" : "text-blue-600 dark:text-blue-400 hover:opacity-80"
              )}
            >
              {mdLink[1]}
            </a>
          );
        }

        if (/^https?:\/\/[^\s]+$/.test(part)) {
          return (
            <a
              key={idx}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "underline underline-offset-2 break-all",
                isOwn ? "text-blue-100 hover:text-white" : "text-blue-600 dark:text-blue-400 hover:opacity-80"
              )}
            >
              {part}
            </a>
          );
        }

        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return <strong key={idx}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
          return <em key={idx}>{part.slice(1, -1)}</em>;
        }
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={idx}
              className="bg-black/10 dark:bg-white/15 px-1.5 py-0.5 rounded text-[12px] font-mono"
            >
              {part.slice(1, -1)}
            </code>
          );
        }

        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </div>
  );
}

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
  onRetry,
  onJumpToMessage,
  isBookmarked,
  isGrouped = false,
  isHighlighted = false,
  replyToMessage,
}: MessageBubbleProps) {
  const isOwn = message.sender_id === currentUserId;
  const isOptimistic = message.status === "sending" || String(message.id).startsWith("optimistic-");
  const isFailed = message.status === "failed";
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.body);
  const [showReactionPicker, setShowReactionPicker] = useState(false);

  const handleEditSubmit = () => {
    if (editText.trim() && editText !== message.body) {
      onEdit(message.id, editText);
    }
    setIsEditing(false);
  };

  // Find URLs for preview card
  const urlRegex = /(https?:\/\/[^\s)]+)/g;
  const urls = (message.body?.match(urlRegex) || []).slice(0, 2);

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
    <div className={cn("w-full flex px-1", isGrouped ? "my-0.5" : "my-2", isOwn ? "justify-end" : "justify-start")}>
      <div
        id={message.id}
        className={cn(
          "flex gap-3 max-w-[88%] sm:max-w-[75%] group relative rounded-2xl p-1 transition-all duration-300",
          isOwn ? "flex-row-reverse" : "flex-row",
          isHighlighted && "ring-2 ring-indigo-500/70 bg-indigo-500/10",
          "message-bubble-in"
        )}
      >
        {/* Avatar or alignment spacer when grouped */}
        {!isGrouped ? (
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
        ) : (
          <div className="w-8 shrink-0" aria-hidden="true" />
        )}

        {/* Message Info + Bubble */}
        <div className={cn("flex flex-col gap-1 min-w-0", isOwn ? "items-end text-right" : "items-start text-left")}>
          {/* Header (Sender Name, Status) */}
          {!isGrouped && (
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground dark:text-zinc-500 font-medium px-1">
              <span className="font-bold text-slate-700 dark:text-zinc-300">
                {message.sender?.full_name ?? message.sender?.username}
              </span>
              {message.sender?.custom_status_emoji && (
                <span title={message.sender?.custom_status_text} className="cursor-default">{message.sender.custom_status_emoji}</span>
              )}
              {message.is_edited && <span className="text-[9px] italic text-muted-foreground/80 dark:text-zinc-600">(edited)</span>}
            </div>
          )}

          {/* Reply Preview */}
          {replyToMessage && (
            <button
              type="button"
              onClick={() => onJumpToMessage?.(replyToMessage.id)}
              className="text-left text-[10px] bg-blue-50/60 dark:bg-blue-950/20 border-l-[3px] border-blue-400/50 px-2.5 py-1.5 rounded-r-lg max-w-sm truncate leading-snug text-slate-500 dark:text-zinc-400 mb-0.5 hover:bg-blue-100/60 dark:hover:bg-blue-950/40 transition-colors"
            >
              <span className="font-bold text-blue-600/80 dark:text-blue-400/80 mr-1">{replyToMessage.sender?.full_name ?? replyToMessage.sender?.username}:</span>
              {replyToMessage.body}
            </button>
          )}

          {/* Content Bubble */}
          <div className={cn(
            "rounded-2xl px-4 py-2.5 text-sm border transition-all duration-200 relative overflow-hidden",
            message.is_deleted
              ? "bg-slate-50/50 dark:bg-card/30 border-slate-200/40 dark:border-border/60"
              : isFailed
                ? "bg-rose-600/90 border-rose-400/60 text-white rounded-tr-xs shadow-sm"
                : isOwn
                  ? cn(
                      "bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 border-blue-500/30 text-white rounded-tr-xs shadow-[0_4px_16px_-2px_rgba(79,70,229,0.3)]",
                      isOptimistic && "opacity-85"
                    )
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
                {renderFormattedText(message.body, isOwn)}
                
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
                {isGrouped && message.is_edited && (
                  <span className="text-[9px] italic opacity-75">(edited)</span>
                )}
                <span>{message.created_at ? format(new Date(message.created_at), "h:mm a") : ""}</span>
                {isOwn && (
                  isFailed ? (
                    <button
                      type="button"
                      onClick={() => onRetry?.(message)}
                      className="inline-flex items-center gap-1 ml-1 rounded-md bg-white/20 px-1.5 py-0.5 text-[9px] font-bold text-white hover:bg-white/30"
                      title="Retry sending"
                    >
                      <AlertCircle className="h-3 w-3" />
                      Retry
                      <RotateCcw className="h-2.5 w-2.5" />
                    </button>
                  ) : isOptimistic ? (
                    <span className="inline-flex items-center ml-0.5" title="Sending...">
                      <Clock className="h-3 w-3 text-blue-100/80 animate-pulse" />
                    </span>
                  ) : (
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
                  )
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

        {/* Hover / focus toolbar */}
        {!isEditing && !message.is_deleted && !isOptimistic && !isFailed && (
          <div className={cn(
            "absolute -top-5 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto transition-all duration-200 z-20 flex items-center gap-0.5 bg-white/95 dark:bg-card/90 backdrop-blur-xl border border-slate-200/80 dark:border-zinc-800 shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] rounded-2xl p-1",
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
