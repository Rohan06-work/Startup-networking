export default function MessageThreadLoading() {
  return (
    <div className="flex h-full w-full flex-col rounded-[2rem] border border-slate-200/60 bg-white/70 dark:border-border/60 dark:bg-card/40 overflow-hidden animate-pulse">
      {/* Header skeleton */}
      <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-border/60 px-6 py-3.5">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-slate-200/80 dark:bg-zinc-800" />
          <div className="space-y-2">
            <div className="h-3.5 w-32 rounded-lg bg-slate-200/80 dark:bg-zinc-800" />
            <div className="h-2.5 w-16 rounded-lg bg-slate-200/60 dark:bg-zinc-800/60" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-slate-200/70 dark:bg-zinc-800/70" />
          <div className="h-9 w-9 rounded-xl bg-slate-200/70 dark:bg-zinc-800/70" />
          <div className="h-9 w-9 rounded-xl bg-slate-200/70 dark:bg-zinc-800/70" />
        </div>
      </div>

      {/* Messages skeleton */}
      <div className="flex-1 space-y-5 p-6">
        <div className="flex items-start gap-3 max-w-md">
          <div className="h-8 w-8 rounded-full bg-slate-200/80 dark:bg-zinc-800 shrink-0" />
          <div className="h-14 w-64 rounded-2xl bg-slate-200/70 dark:bg-zinc-800/70" />
        </div>
        <div className="flex items-start justify-end gap-3 ml-auto max-w-md">
          <div className="h-12 w-52 rounded-2xl bg-indigo-500/20 dark:bg-indigo-500/15" />
          <div className="h-8 w-8 rounded-full bg-slate-200/80 dark:bg-zinc-800 shrink-0" />
        </div>
        <div className="flex items-start gap-3 max-w-md">
          <div className="h-8 w-8 rounded-full bg-slate-200/80 dark:bg-zinc-800 shrink-0" />
          <div className="h-20 w-72 rounded-2xl bg-slate-200/70 dark:bg-zinc-800/70" />
        </div>
      </div>

      {/* Composer skeleton */}
      <div className="border-t border-slate-200/60 dark:border-border/60 px-6 py-4">
        <div className="h-20 w-full rounded-2xl bg-slate-200/60 dark:bg-zinc-800/60" />
      </div>
    </div>
  );
}
