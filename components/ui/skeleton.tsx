import * as React from "react";
import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl bg-slate-200/60 dark:bg-slate-800/60 shimmer",
        className
      )}
      {...props}
    />
  );
}

function SkeletonCard() {
  return (
    <div className="border border-border rounded-2xl p-6 bg-card flex flex-col space-y-4">
      <div className="flex items-center space-x-4">
        <SkeletonAvatar size="lg" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <SkeletonText lines={3} />
      <div className="flex space-x-2 pt-2">
        <Skeleton className="h-9 w-24 rounded-lg" />
        <Skeleton className="h-9 w-24 rounded-lg" />
      </div>
    </div>
  );
}

function SkeletonAvatar({ size = "default" }: { size?: "sm" | "default" | "lg" }) {
  const sizeClasses = {
    sm: "h-8 w-8",
    default: "h-11 w-11",
    lg: "h-14 w-14",
  };

  return <Skeleton className={cn("rounded-full flex-shrink-0", sizeClasses[size])} />;
}

function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2 w-full">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn(
            "h-3.5 rounded",
            i === lines - 1 && lines > 1 ? "w-4/5" : "w-full"
          )}
        />
      ))}
    </div>
  );
}

function SkeletonMetric() {
  return (
    <div className="border border-border/80 rounded-2xl p-6 bg-card flex flex-col space-y-2.5">
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-8 w-1/3 rounded-lg" />
      <Skeleton className="h-3.5 w-2/3" />
    </div>
  );
}

export { Skeleton, SkeletonCard, SkeletonAvatar, SkeletonText, SkeletonMetric };
