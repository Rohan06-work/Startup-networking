"use client";

import { useState, useTransition } from "react";
import { CalendarDays, Eye, EyeOff, MessageSquareQuote, Rocket, Star, Trash2 } from "lucide-react";
import {
  deleteLaunchEntry,
  deletePlatformReview,
  setEventStatus,
  setPlatformReviewPublished,
} from "@/lib/actions/admin.actions";
import { cn, formatRelativeTime } from "@/lib/utils/helpers";
import { toast } from "@/components/ui/use-toast";

type CommunityView = "reviews" | "events" | "launches";

interface AdminCommunityManagerProps {
  reviews: any[];
  events: any[];
  launches: any[];
}

export function AdminCommunityManager({
  reviews,
  events,
  launches,
}: AdminCommunityManagerProps) {
  const [view, setView] = useState<CommunityView>("reviews");
  const [isPending, startTransition] = useTransition();

  const runAction = (label: string, fn: () => Promise<{ error: string | null }>) => {
    startTransition(async () => {
      const res = await fn();
      if (res.error) {
        toast({ title: "Action failed", description: res.error, variant: "destructive" });
      } else {
        toast({ title: label });
      }
    });
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-border/80 bg-card p-4">
        {[
          { id: "reviews" as const, label: "Organic Platform Reviews", count: reviews.length, icon: MessageSquareQuote },
          { id: "events" as const, label: "Community Events", count: events.length, icon: CalendarDays },
          { id: "launches" as const, label: "Product Launches", count: launches.length, icon: Rocket },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = view === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setView(tab.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors",
                active
                  ? "bg-foreground text-background dark:bg-white dark:text-black"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              <span className={cn("rounded-full px-1.5 py-0.2 text-[10px]", active ? "bg-background/20" : "bg-muted")}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Organic Reviews Moderation */}
      {view === "reviews" && (
        <section className="rounded-2xl border border-border/80 bg-card p-6 space-y-3">
          {reviews.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              No member reviews submitted yet.
            </p>
          ) : (
            reviews.map((r) => (
              <div
                key={r.id}
                className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 rounded-xl border border-border/60 bg-background/60 p-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-foreground">
                      {r.author?.full_name || r.author?.username || "Member"}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-500" />
                      {r.rating}/5
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                        r.is_published
                          ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "border-border bg-muted text-muted-foreground",
                      )}
                    >
                      {r.is_published ? "Published on landing" : "Hidden"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">&ldquo;{r.quote}&rdquo;</p>
                  {(r.company_name || r.metric_label) && (
                    <p className="text-[11px] text-muted-foreground">
                      {[r.company_name, r.metric_label].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      runAction(r.is_published ? "Review hidden" : "Review published", () =>
                        setPlatformReviewPublished(r.id, !r.is_published),
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                  >
                    {r.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {r.is_published ? "Hide" : "Publish"}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => runAction("Review deleted", () => deletePlatformReview(r.id))}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/20 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Community Events */}
      {view === "events" && (
        <section className="rounded-2xl border border-border/80 bg-card p-6 space-y-3">
          {events.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              No community events scheduled yet.
            </p>
          ) : (
            events.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-foreground">{ev.title}</span>
                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-semibold capitalize text-muted-foreground">
                      {ev.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {ev.format} · {ev.event_type} · Starts {formatRelativeTime(ev.starts_at)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {(["published", "draft", "completed", "cancelled"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={isPending || ev.status === status}
                      onClick={() => runAction(`Event set to ${status}`, () => setEventStatus(ev.id, status))}
                      className={cn(
                        "rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize transition-colors",
                        ev.status === status
                          ? "bg-foreground text-background dark:bg-white dark:text-black"
                          : "border border-border bg-card text-muted-foreground hover:bg-muted",
                      )}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Product Launches */}
      {view === "launches" && (
        <section className="rounded-2xl border border-border/80 bg-card p-6 space-y-3">
          {launches.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              No product launches submitted yet.
            </p>
          ) : (
            launches.map((l) => (
              <div
                key={l.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-foreground">{l.title}</span>
                    <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                      {l.votes_count ?? 0} upvotes
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {l.tagline} · {l.startup?.name || "Startup"}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => runAction("Launch entry removed", () => deleteLaunchEntry(l.id))}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/20 disabled:opacity-50 shrink-0 self-start sm:self-auto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}
