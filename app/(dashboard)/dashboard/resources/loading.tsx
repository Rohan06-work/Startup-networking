import { BookOpenCheck } from "lucide-react";

export default function ResourcesLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <div className="rounded-[2rem] border border-border/80 bg-card/75 p-8 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-500/15 bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <BookOpenCheck className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <p className="text-sm font-black text-foreground">Loading founder resources</p>
            <p className="mt-1 text-xs font-semibold text-muted-foreground">Preparing curated schemes, templates, and opportunities.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
