import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ActionItem {
  label: string;
  value: string;
  detail: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  cta: string;
}

interface DashboardActionQueueProps {
  actionQueue: ActionItem[];
}

export function DashboardActionQueue({ actionQueue }: DashboardActionQueueProps) {
  return (
    <section
      className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm text-left"
      aria-labelledby="focus-now-heading"
    >
      <div className="mb-4 flex items-center justify-between gap-2 pb-3 border-b border-border/60">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
            Action Queue
          </p>
          <h2 id="focus-now-heading" className="mt-0.5 font-display text-lg font-bold text-foreground">
            Priority Focus
          </h2>
        </div>
        <span className="text-[11px] font-medium text-muted-foreground">
          {actionQueue.length} items
        </span>
      </div>

      <ol className="space-y-2.5">
        {actionQueue.map((item, index) => (
          <li key={item.label}>
            <Link
              href={item.href}
              className="group flex items-center gap-3 rounded-xl border border-border/70 bg-background/60 p-3.5 transition-all duration-200 hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted text-[11px] font-bold tabular-nums text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                {index + 1}
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <item.icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold text-foreground">{item.label}</span>
                  <span className="shrink-0 text-xs font-black tabular-nums text-foreground">{item.value}</span>
                </span>
                <span className="mt-0.5 flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] text-muted-foreground">{item.detail}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground group-hover:translate-x-0.5 group-hover:text-primary transition-all" aria-hidden="true" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
