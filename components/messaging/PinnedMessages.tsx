"use client";

import { X, Pin } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils/helpers";

interface PinnedMessagesProps {
  messages: any[];
  onUnpin: (messageId: string) => void;
  onJumpToMessage: (messageId: string) => void;
  onClose: () => void;
}

export function PinnedMessages({
  messages,
  onUnpin,
  onJumpToMessage,
  onClose,
}: PinnedMessagesProps) {
  const pinnedList = messages.filter((m) => m.pinned_at);

  return (
    <div className="absolute right-0 top-0 bottom-0 z-40 w-80 border-l border-slate-200/40 dark:border-border/60 bg-white/80 dark:bg-background/80 p-5 shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)] dark:shadow-[0_0_40px_-10px_rgba(0,0,0,0.4)] backdrop-blur-2xl flex flex-col animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-border/60 pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-blue-100/80 dark:bg-blue-900/30 flex items-center justify-center">
            <Pin className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-none">Pinned Messages</h3>
            <p className="text-[10px] text-muted-foreground dark:text-zinc-500 mt-0.5">
              {pinnedList.length} {pinnedList.length === 1 ? "message" : "messages"} pinned
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="h-8 w-8 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-600 dark:hover:text-zinc-300 transition-all active:scale-90"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Pinned list */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {pinnedList.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <div className="h-14 w-14 rounded-2xl bg-slate-100/80 dark:bg-zinc-800/60 flex items-center justify-center mb-3">
              <Pin className="h-6 w-6 text-muted-foreground dark:text-zinc-600 rotate-45" />
            </div>
            <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400">No pinned messages yet</p>
            <p className="text-[10px] text-muted-foreground dark:text-zinc-500 mt-1 max-w-[200px]">Pin important items to access them quickly from this panel</p>
          </div>
        ) : (
          pinnedList.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-slate-200/60 dark:border-border/60 bg-slate-50/50 dark:bg-card/40 p-3.5 relative group transition-all duration-200 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 hover:border-blue-300/40 dark:hover:border-blue-700/40 cursor-pointer"
              onClick={() => onJumpToMessage(m.id)}
            >
              <div className="flex items-center gap-2.5 mb-2">
                <Avatar src={m.sender?.avatar_url} name={m.sender?.full_name ?? m.sender?.username} size="xs" className="ring-1 ring-slate-200/50 dark:ring-zinc-700/50" />
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold block text-slate-700 dark:text-zinc-300 truncate leading-none">
                    {m.sender?.full_name ?? m.sender?.username}
                  </span>
                  <span className="text-[9px] text-muted-foreground dark:text-zinc-500 font-medium">
                    {m.created_at ? formatDistanceToNow(new Date(m.created_at)) + " ago" : ""}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-3 leading-relaxed break-words">{m.body}</p>
              
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUnpin(m.id);
                }}
                className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-lg text-[9px] font-bold text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 opacity-0 group-hover:opacity-100 transition-all"
              >
                Unpin
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
