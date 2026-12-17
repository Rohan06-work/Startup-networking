"use client";
 
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { 
  Bookmark, Check, MessageSquare, UserPlus, ShieldCheck, 
  MapPin, Building2, Briefcase, FileText, User, DollarSign, Percent, Globe 
} from "lucide-react";
import type { SearchResultItem } from "@/lib/search/contracts";
import { sendConnectionRequest } from "@/lib/actions/profile.actions";
import { startConversation } from "@/lib/actions/message.actions";
import { toggleSearchBookmark } from "@/lib/actions/bookmark.actions";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/helpers";
import { formatDistanceToNow } from "date-fns";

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

  // Icon and theme styling mapping per search item type
  const typeThemes = {
    profile: {
      label: "Founder",
      bg: "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400",
      icon: User,
    },
    startup: {
      label: "Startup",
      bg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
      icon: Building2,
    },
    job: {
      label: "Role",
      bg: "bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400",
      icon: Briefcase,
    },
    post: {
      label: "Update",
      bg: "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
      icon: FileText,
    },
  };

  const theme = (typeThemes as Record<string, any>)[item.type] || typeThemes.profile;
  const TypeIcon = theme.icon;

  return (
    <motion.article 
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 26 }}
      className="premium-glass-card group rounded-[2rem] p-6 text-left border border-border/80 bg-card/85 backdrop-blur-xl relative overflow-hidden flex flex-col justify-between hover:shadow-lg transition-all duration-300"
    >
      <div className="card-reflection" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/[0.02] dark:bg-blue-400/[0.04] blur-2xl rounded-full pointer-events-none" />
      
      <div>
        <div className="flex items-start gap-4">
          {/* Avatar / Icon wrapper */}
          <div className={cn(
            "flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border shadow-sm transition-transform duration-300 group-hover:scale-105",
            item.imageUrl ? "bg-white dark:bg-zinc-950 border-border" : theme.bg
          )}>
            {item.imageUrl ? (
              <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <TypeIcon className="h-6 w-6" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate font-display text-lg font-black text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-600 dark:text-blue-400 transition-colors">
                {item.title}
              </h2>
              <span className={cn(
                "rounded-full border px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider",
                theme.bg
              )}>
                {theme.label}
              </span>
              {item.metadata.trusted === true && (
                <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified
                </span>
              )}
            </div>
            {item.subtitle && (
              <p className="mt-2 line-clamp-2 text-sm font-semibold text-muted-foreground leading-relaxed">{item.subtitle}</p>
            )}
          </div>
        </div>

        {/* Dynamic Metadata Badges */}
        <div className="mt-5 flex flex-wrap gap-2">
          {/* Profiles: Location & Role */}
          {item.type === "profile" && (
            <>
              {item.metadata.role && (
                <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-zinc-800/80 px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-zinc-300">
                  <User className="h-3.5 w-3.5 text-blue-500" />
                  <span className="capitalize">{String(item.metadata.role)}</span>
                </span>
              )}
              {item.metadata.location && (
                <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-zinc-800/80 px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-zinc-300">
                  <MapPin className="h-3.5 w-3.5 text-rose-500" />
                  <span>{String(item.metadata.location)}</span>
                </span>
              )}
            </>
          )}

          {/* Startups: Stage & Industry */}
          {item.type === "startup" && (
            <>
              {item.metadata.industry && (
                <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-zinc-800/80 px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-zinc-300">
                  <Globe className="h-3.5 w-3.5 text-emerald-500" />
                  <span>{String(item.metadata.industry)}</span>
                </span>
              )}
              {item.metadata.stage && (
                <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-zinc-800/80 px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-zinc-300">
                  <Building2 className="h-3.5 w-3.5 text-blue-500" />
                  <span className="capitalize">{String(item.metadata.stage)}</span>
                </span>
              )}
            </>
          )}

          {/* Jobs: Salary, Equity, Remote, Location */}
          {item.type === "job" && (
            <>
              {item.metadata.salaryMin !== undefined && Number(item.metadata.salaryMin) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <DollarSign className="h-3.5 w-3.5" />
                  <span>${Math.round(Number(item.metadata.salaryMin) / 1000)}k+/yr</span>
                </span>
              )}
              {item.metadata.equityMin !== undefined && Number(item.metadata.equityMin) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-xl bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  <Percent className="h-3.5 w-3.5" />
                  <span>{Number(item.metadata.equityMin)}%+ equity</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-zinc-800/80 px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-zinc-300">
                <Briefcase className="h-3.5 w-3.5 text-violet-500" />
                <span>{item.metadata.remote ? "Remote" : "Onsite"}</span>
              </span>
              {item.metadata.location && (
                <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-zinc-800/80 px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-zinc-300">
                  <MapPin className="h-3.5 w-3.5 text-rose-500" />
                  <span>{String(item.metadata.location)}</span>
                </span>
              )}
            </>
          )}

          {/* Posts: Date */}
          {item.type === "post" && item.metadata.createdAt && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-zinc-800/80 px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-zinc-300">
              <ClockIcon className="h-3.5 w-3.5 text-amber-500" />
              <span>{formatDistanceToNow(new Date(String(item.metadata.createdAt)), { addSuffix: true })}</span>
            </span>
          )}
        </div>
      </div>

      {/* Button controls */}
      <div className="mt-6 pt-5 border-t border-border/40 flex flex-wrap items-center gap-2">
        <Link href={item.href} className="inline-flex min-h-10 items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-700 px-4.5 text-xs font-bold text-white transition-all active:scale-95 btn-shine-effect shadow-md shadow-blue-500/10">
          {item.type === "job" ? "View & Apply" : "View Details"}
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
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-white/50 dark:bg-card/40 hover:bg-muted px-4 text-xs font-bold text-foreground active:scale-95 transition-all"
            >
              <UserPlus className="h-4 w-4 text-muted-foreground" /> Connect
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
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-white/50 dark:bg-card/40 hover:bg-muted px-4 text-xs font-bold text-foreground active:scale-95 transition-all"
            >
              <MessageSquare className="h-4 w-4 text-muted-foreground" /> Message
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
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-white/50 dark:bg-card/40 hover:bg-muted px-4 text-xs font-bold text-foreground active:scale-95 transition-all"
          >
            <Bookmark className={cn("h-4 w-4 text-muted-foreground", bookmarked && "fill-blue-500 text-blue-500")} />
            {bookmarked ? "Saved" : "Bookmark"}
          </button>
        )}
        {status && <p role="status" className="w-full mt-3 text-xs font-bold text-muted-foreground">{status}</p>}
      </div>
    </motion.article>
  );
}

function ClockIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
