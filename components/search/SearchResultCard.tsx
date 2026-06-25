"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Check, MessageSquare, UserPlus } from "lucide-react";
import type { SearchResultItem } from "@/lib/search/contracts";
import { sendConnectionRequest } from "@/lib/actions/profile.actions";
import { startConversation } from "@/lib/actions/message.actions";
import { toggleSearchBookmark } from "@/lib/actions/bookmark.actions";

export function SearchResultCard({ item }: { item: SearchResultItem }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);
  const [bookmarked, setBookmarked] = useState(false);

  const bookmarkType =
    item.type === "profile"
      ? "founder"
      : item.type === "startup" || item.type === "job"
        ? item.type
        : null;

  return (
    <article className="rounded-2xl border border-border/80 bg-card/85 p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted text-sm font-black text-muted-foreground">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            item.title.slice(0, 2).toUpperCase()
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate font-display text-base font-black text-foreground">
              {item.title}
            </h2>
            <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] font-black uppercase text-blue-600">
              {item.type}
            </span>
            {item.metadata.trusted === true && (
              <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-600">
                <Check className="h-3 w-3" /> Trusted
              </span>
            )}
          </div>
          {item.subtitle && (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.subtitle}</p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={item.href} className="inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-4 text-xs font-black text-white">
          {item.type === "job" ? "View & apply" : "View"}
        </Link>
        {item.type === "profile" && (
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await sendConnectionRequest(item.id);
                  setStatus(result.error || "Connection requested");
                })
              }
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 text-xs font-black text-foreground"
            >
              <UserPlus className="h-4 w-4" /> Connect
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await startConversation(item.id);
                  if (result.data?.threadId) {
                    router.push(`/dashboard/messages/${result.data.threadId}`);
                  } else {
                    setStatus(result.error || "Unable to start message");
                  }
                })
              }
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 text-xs font-black text-foreground"
            >
              <MessageSquare className="h-4 w-4" /> Message
            </button>
          </>
        )}
        {bookmarkType && (
          <button
            type="button"
            disabled={pending}
            aria-pressed={bookmarked}
            onClick={() =>
              startTransition(async () => {
                const result = await toggleSearchBookmark(bookmarkType, item.id);
                if (result.data) setBookmarked(result.data.bookmarked);
                setStatus(result.error);
              })
            }
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 text-xs font-black text-foreground"
          >
            <Bookmark className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`} />
            {bookmarked ? "Saved" : "Bookmark"}
          </button>
        )}
      </div>
      {status && <p role="status" className="mt-3 text-xs font-bold text-muted-foreground">{status}</p>}
    </article>
  );
}
