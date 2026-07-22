"use client";

import { cn } from "@/lib/utils/helpers";

export function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded bg-secondary/65 relative overflow-hidden skeleton-shimmer",
        className
      )}
    />
  );
}

export function MessageSkeleton() {
  return (
    <div className="space-y-4 p-4 flex flex-col">
      <div className="flex gap-3 max-w-[70%] text-left">
        <Shimmer className="h-9 w-9 rounded-full shrink-0" />
        <div className="space-y-2 flex-1">
          <Shimmer className="h-3 w-24 rounded-full" />
          <Shimmer className="h-14 w-full rounded-2xl" />
        </div>
      </div>
      <div className="flex gap-3 max-w-[70%] flex-row-reverse self-end ml-auto text-right">
        <Shimmer className="h-9 w-9 rounded-full shrink-0" />
        <div className="space-y-2 flex-1">
          <Shimmer className="h-3 w-20 rounded-full ml-auto" />
          <Shimmer className="h-10 w-full rounded-2xl" />
        </div>
      </div>
      <div className="flex gap-3 max-w-[70%] text-left">
        <Shimmer className="h-9 w-9 rounded-full shrink-0" />
        <div className="space-y-2 flex-1">
          <Shimmer className="h-3 w-28 rounded-full" />
          <Shimmer className="h-16 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function ChannelSkeleton() {
  return (
    <div className="space-y-3 p-2">
      {[1, 2, 3, 4, 5].map((idx) => (
        <div key={idx} className="flex items-center gap-2 px-3 py-2">
          <Shimmer className="h-4 w-4 rounded-md" />
          <Shimmer className="h-3.5 w-32 rounded-md" />
        </div>
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4">
      <div className="rounded-[2.5rem] border border-border/80 bg-card overflow-hidden shadow-sm">
        <Shimmer className="h-44 w-full" />
        <div className="px-8 pb-8 pt-0 relative flex flex-col md:flex-row gap-6 items-start md:items-end -mt-16 z-10">
          <Shimmer className="h-28 w-28 rounded-full border-4 border-background" />
          <div className="flex-1 space-y-2 py-2">
            <Shimmer className="h-6 w-48 rounded-md" />
            <Shimmer className="h-3.5 w-full max-w-md rounded-md" />
            <Shimmer className="h-3 w-32 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
