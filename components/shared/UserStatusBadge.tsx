"use client";

import { cn } from "@/lib/utils/helpers";

interface UserStatusBadgeProps {
  emoji?: string | null;
  text?: string | null;
  presence?: "online" | "away" | "offline" | "dnd";
  showText?: boolean;
  className?: string;
}

export function UserStatusBadge({
  emoji,
  text,
  presence,
  showText = false,
  className,
}: UserStatusBadgeProps) {
  const presenceColors = {
    online: "bg-emerald-500",
    away: "bg-amber-500",
    dnd: "bg-red-500",
    offline: "bg-slate-400 dark:bg-zinc-600",
  };

  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      {/* Presence Dot */}
      {presence && (
        <span
          className={cn(
            "relative flex h-2 w-2 rounded-full shrink-0",
            presenceColors[presence] || presenceColors.offline
          )}
        >
          {presence === "online" && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          )}
        </span>
      )}

      {/* Emoji & Text */}
      {(emoji || text) && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground bg-secondary/50 border border-border/40 px-2 py-0.5 rounded-full transition-all duration-300 hover:scale-105 select-none leading-none max-w-[150px] truncate">
          {emoji && <span className="text-[13px]">{emoji}</span>}
          {showText && text && (
            <span className="truncate leading-none text-[10px] font-medium">{text}</span>
          )}
        </div>
      )}
    </div>
  );
}
