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
      className="mx-4 mt-2 rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] p-4 sm:mx-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-500" aria-hidden="true" />
            <p className="text-sm font-black text-foreground">
              Your profile is {completion.percent}% complete
            </p>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-blue-600"
              style={{ width: `${completion.percent}%` }}
              role="progressbar"
              aria-label="Profile completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completion.percent}
            />
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {completion.missing.slice(0, 3).map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <Circle className="h-3 w-3" aria-hidden="true" />
                {item}
              </li>
            ))}
            {completion.missing.length === 0 && (
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Core profile ready
              </li>
            )}
          </ul>
        </div>
        <Link
          href="/dashboard/settings"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 px-4 text-xs font-black text-white hover:bg-blue-700"
        >
          Complete profile
        </Link>
      </div>
    </aside>
  );
}
