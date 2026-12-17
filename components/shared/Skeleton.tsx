import { cn } from "@/lib/utils/helpers";
import { Skeleton } from "@/components/ui/skeleton";

export { Skeleton };

export function StartupCardSkeleton() {
  return (
    <div className="surface-panel p-6">
      <div className="flex items-start gap-4">
        <Skeleton className="h-14 w-14 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-48" />
        </div>
      </div>
      <Skeleton className="mt-4 h-16 w-full" />
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
    </div>
  );
}

export function JobCardSkeleton() {
  return (
    <div className="surface-panel p-5">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-lg" />
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>
    </div>
  );
}

export function ProfileCardSkeleton() {
  return (
    <div className="surface-panel flex flex-col items-center p-6 text-center">
      <Skeleton className="h-16 w-16 rounded-full" />
      <Skeleton className="mt-3 h-4 w-28" />
      <Skeleton className="mt-2 h-3 w-20" />
      <Skeleton className="mt-3 h-12 w-full" />
    </div>
  );
}
