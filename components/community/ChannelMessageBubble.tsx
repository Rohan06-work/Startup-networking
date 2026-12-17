"use client";

import { useState } from "react";
import { Pin, Reply, Smile, Edit2, Trash2 } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { format } from "date-fns";
import { LinkPreview } from "../messaging/LinkPreview";

interface ChannelMessageBubbleProps {
  message: any;
  currentUserId: string;
  onReact: (messageId: string, emoji: string) => void;
  onPin: (messageId: string) => void;
  onUnpin: (messageId: string) => void;
  onEdit: (messageId: string, content: string) => void;
  onDelete: (messageId: string) => void;
  onReplyInThread: (message: any) => void;
  replyCount?: number;
  poll?: any;
  onVotePoll?: (pollId: string, optionIdx: number) => void;
}

export function ChannelMessageBubble({
  message,
  currentUserId,
  onReact,
  onPin,
  onUnpin,
  onEdit,
  onDelete,
  onReplyInThread,
  replyCount = 0,
  poll,
  onVotePoll,
}: ChannelMessageBubbleProps) {
  const isOwn = message.sender_id === currentUserId;
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.content);

  const handleEditSubmit = () => {
    if (editText.trim() && editText !== message.content) {
      onEdit(message.id, editText);
    }
    setIsEditing(false);
  };

  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = message.content?.match(urlRegex) || [];

  const reactionsMap = (message.reactions || []).reduce((acc: any, reaction: any) => {
    acc[reaction.emoji] = (acc[reaction.emoji] || 0) + 1;
    return acc;
  }, {});

  const totalVotes = poll ? Object.keys(poll.votes || {}).length : 0;
  const userVote = poll && poll.votes ? poll.votes[currentUserId] : null;

  return (
    <div className="flex gap-3 max-w-[85%] group relative rounded-2xl p-2.5 transition-all hover:bg-secondary/10 self-start text-left channel-slide-in">
      <Avatar
        src={message.sender?.avatar_url}
        name={message.sender?.full_name ?? message.sender?.username}
        size="sm"
        className="shrink-0 shadow-sm"
      />

      <div className="flex flex-col gap-1 items-start">
        {/* Header */}
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground/80 font-medium">
          <span className="font-bold text-foreground">
            {message.sender?.full_name ?? message.sender?.username}
          </span>
          {message.sender?.role && (
            <span className="text-[8px] font-black bg-secondary px-1.5 py-0.5 rounded uppercase tracking-wider scale-95 border border-border/30">
              {message.sender.role}
            </span>
          )}
          <span>•</span>
          <span>{message.created_at ? format(new Date(message.created_at), "h:mm a") : ""}</span>
          {message.is_edited && <span className="text-[9px] italic font-normal">(edited)</span>}
        </div>

        {/* Bubble */}
        <div className="rounded-[1.25rem] rounded-tl-none bg-card border border-border/80 px-4 py-2.5 shadow-sm text-sm text-foreground">
          {isEditing ? (
            <div className="flex flex-col gap-2 min-w-[200px]">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-border bg-background text-foreground outline-none resize-none"
                rows={2}
              />
              <div className="flex justify-end gap-1.5">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-2.5 py-1 rounded-md text-[10px] font-bold border border-border hover:bg-secondary transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEditSubmit}
                  className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-xs"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>

              {/* Poll Display */}
              {poll && (
                <div className="mt-3 border border-border/60 bg-secondary/10 rounded-xl p-3.5 space-y-2 max-w-sm">
                  <h5 className="text-xs font-bold text-foreground">{poll.question}</h5>
                  <div className="space-y-1.5">
                    {poll.options.map((opt: string, idx: number) => {
                      const optVotes = Object.values(poll.votes || {}).filter((v) => v === idx).length;
                      const percent = totalVotes > 0 ? Math.round((optVotes / totalVotes) * 100) : 0;
                      const selected = userVote === idx;

                      return (
                        <button
                          key={idx}
                          onClick={() => onVotePoll?.(poll.id, idx)}
                          className={`w-full text-left p-2 rounded-lg border text-xs relative overflow-hidden transition-all flex items-center justify-between ${
                            selected
                              ? "border-blue-500/50 bg-blue-500/5"
                              : "border-border/65 hover:bg-secondary/40"
                          }`}
                        >
                          {/* Progress bar background */}
                          <div
                            className="absolute top-0 bottom-0 left-0 bg-blue-500/10 transition-all"
                            style={{ width: `${percent}%` }}
                          />
                          <span className="font-bold relative z-10">{opt}</span>
                          <span className="text-[10px] font-black text-muted-foreground relative z-10 shrink-0">
                            {optVotes} ({percent}%)
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/80 mt-1">
                    {totalVotes} {totalVotes === 1 ? "vote" : "votes"}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Links Preview */}
        {!isEditing && urls.map((url: string, idx: number) => (
          <LinkPreview key={idx} url={url} />
        ))}

        {/* Reactions List */}
        {Object.keys(reactionsMap).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {Object.entries(reactionsMap).map(([emoji, count]: any) => (
              <button
                key={emoji}
                onClick={() => onReact(message.id, emoji)}
                className="inline-flex items-center gap-1 bg-secondary/50 border border-border/40 hover:border-border px-2 py-0.5 rounded-full text-xs font-semibold transition-all"
              >
                <span>{emoji}</span>
                <span className="text-[10px] font-bold text-muted-foreground">{count}</span>
              </button>
            ))}
          </div>
        )}

        {/* Thread replies trigger */}
        {replyCount > 0 && (
          <button
            onClick={() => onReplyInThread(message)}
            className="flex items-center gap-1.5 mt-1.5 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <Reply className="h-3 w-3 shrink-0" />
            <span>
              {replyCount} {replyCount === 1 ? "reply" : "replies"}
            </span>
          </button>
        )}
      </div>

      {/* Hover toolbar */}
      {!isEditing && (
        <div className="absolute top-0 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center gap-0.5 bg-background border border-border/80 shadow-depth-1 rounded-xl p-1 left-full ml-2">
          <button
            onClick={() => onReplyInThread(message)}
            className="p-1.5 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-all"
            title="Reply in thread"
          >
            <Reply className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => onReact(message.id, "👍")}
            className="p-1.5 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-all"
            title="React 👍"
          >
            <Smile className="h-3.5 w-3.5" />
          </button>

          {message.pinned_at ? (
            <button
              onClick={() => onUnpin(message.id)}
              className="p-1.5 hover:bg-secondary rounded-lg text-blue-600 fill-blue-500/10 transition-all"
              title="Unpin"
            >
              <Pin className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              onClick={() => onPin(message.id)}
              className="p-1.5 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-all"
              title="Pin message"
            >
              <Pin className="h-3.5 w-3.5" />
            </button>
          )}

          {isOwn && (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="p-1.5 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-all"
                title="Edit message"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onDelete(message.id)}
                className="p-1.5 hover:bg-secondary rounded-lg text-muted-foreground hover:text-red-500 transition-all"
                title="Delete message"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
