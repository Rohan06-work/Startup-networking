import Link from "next/link";
import { CheckCircle2, Circle, Sparkles } from "lucide-react";
import type { ProfileCompletion } from "@/lib/launch/policies";

export function ProfileCompletionBanner({
  completion,
}: {
  completion: ProfileCompletion;
}) {
  if (completion.percent >= 100) return null;

  return (
    <aside
      aria-label="Profile completion"
      className="mx-4 mt-4 rounded-synapse border border-blue-500/30 bg-muted/60 dark:bg-card/90 p-5 shadow-2xl backdrop-blur-2xl sm:mx-6 select-none"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <p className="text-sm font-black text-foreground">
              Your profile is {completion.percent}% complete
            </p>
          </div>
          <div className="mt-2.5 h-2 w-full max-w-md overflow-hidden rounded-full bg-muted dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400"
              style={{ width: `${completion.percent}%` }}
              role="progressbar"
              aria-label="Profile completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completion.percent}
            />
          </div>
          <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground font-semibold">
            {completion.missing.slice(0, 3).map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <Circle className="h-3 w-3 text-slate-500" aria-hidden="true" />
                {item}
              </li>
            ))}
            {completion.missing.length === 0 && (
              <li className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Core profile ready
              </li>
            )}
          </ul>
        </div>
        <Link
          href="/dashboard/settings"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 px-5 text-xs font-black text-white shadow-lg shadow-blue-500/25 hover:scale-[1.02] transition-transform"
        >
          Complete profile
        </Link>
      </div>
    </aside>
  );
}
