"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Quote, Star, Award, ChevronLeft, ChevronRight, MessageSquarePlus } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { submitPlatformReview } from "@/lib/actions/review.actions";
import type { PlatformReviewItem } from "@/lib/queries/landing-queries";

const ROTATION_INTERVAL = 6000;

interface TestimonialCarouselProps {
  reviews?: PlatformReviewItem[];
  isAuthenticated?: boolean;
}

export function TestimonialCarousel({
  reviews = [],
  isAuthenticated = false,
}: TestimonialCarouselProps) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [progressKey, setProgressKey] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [metricLabel, setMetricLabel] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const count = reviews.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  const goToNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
    setProgressKey((k) => k + 1);
  }, [count]);

  const goToPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
    setProgressKey((k) => k + 1);
  }, [count]);

  const goToIndex = useCallback((idx: number) => {
    setActiveIndex(idx);
    setProgressKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (isPaused || count <= 1) return;
    const interval = setInterval(goToNext, ROTATION_INTERVAL);
    return () => clearInterval(interval);
  }, [goToNext, isPaused, count]);

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    const res = await submitPlatformReview({
      rating,
      quote,
      companyName,
      metricLabel,
    });
    setSubmitting(false);
    if (res.error) {
      setFeedback(res.error);
      return;
    }
    setQuote("");
    setCompanyName("");
    setMetricLabel("");
    setShowForm(false);
    setFeedback("Your verified review is now live.");
    router.refresh();
  }

  const active = count > 0 ? reviews[safeIndex] : null;
  const gridItems = count > 1 ? reviews.slice(0, 6) : [];

  return (
    <section
      className="relative py-24 sm:py-28 overflow-hidden"
      aria-label="Organic Community Reviews"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-50/30 to-transparent dark:via-violet-950/10 pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-violet-400/20 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50/80 dark:border-violet-900/40 dark:bg-violet-950/40 px-3 py-1.5 text-xs font-bold text-violet-700 dark:text-violet-400 uppercase tracking-widest">
            <Award className="h-3.5 w-3.5" />
            Verified Member Reviews
          </span>
          <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl leading-tight">
            Organic feedback from real members
          </h2>
          <p className="mt-3 text-sm text-muted-foreground font-semibold max-w-lg mx-auto">
            Every review below is published directly by a registered StartupSync member.
          </p>
        </div>

        {active ? (
          <div className={cn("grid gap-6 items-start", gridItems.length > 0 && "lg:grid-cols-[1.1fr_1fr]")}>
            <div className="flex flex-col gap-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="relative rounded-[2.5rem] border border-border/80 bg-card/85 p-8 sm:p-10 shadow-xl overflow-hidden text-left"
                >
                  <div className="mb-6">
                    <Quote className="h-9 w-9 text-violet-500/30" />
                  </div>

                  <p className="text-xl font-semibold leading-relaxed text-foreground mb-6">
                    &ldquo;{active.quote}&rdquo;
                  </p>

                  {active.metricLabel && (
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {active.metricLabel}
                    </div>
                  )}

                  <div className="flex items-center gap-1 mb-6">
                    {Array.from({ length: active.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-600 dark:text-amber-400" />
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-6 border-t border-border/40">
                    <div className="flex items-center gap-4">
                      <Avatar src={active.authorAvatar} name={active.authorName} size="md" />
                      <div>
                        <p className="font-black text-foreground">{active.authorName}</p>
                        <p className="text-sm text-muted-foreground">
                          {active.authorRole || "Registered Member"}
                          {active.companyName ? `, ${active.companyName}` : ""}
                        </p>
                      </div>
                    </div>

                    {count > 1 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={goToPrev}
                          aria-label="Previous review"
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-background/70 text-foreground hover:bg-muted transition-colors"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={goToNext}
                          aria-label="Next review"
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-background/70 text-foreground hover:bg-muted transition-colors"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {count > 1 && (
                    <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/5">
                      {!isPaused && (
                        <motion.div
                          key={progressKey}
                          className="h-full bg-gradient-to-r from-violet-500 to-blue-500 rounded-full"
                          initial={{ width: "0%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: ROTATION_INTERVAL / 1000, ease: "linear" }}
                        />
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {count > 1 && (
                <div className="flex items-center gap-2.5 pl-2">
                  {reviews.map((rev, idx) => (
                    <button
                      key={rev.id}
                      type="button"
                      aria-label={`View review from ${rev.authorName}`}
                      onClick={() => goToIndex(idx)}
                      className={cn(
                        "h-2 rounded-full transition-all duration-500 ease-out",
                        idx === safeIndex
                          ? "w-8 bg-gradient-to-r from-violet-500 to-blue-500"
                          : "w-2 bg-border hover:bg-muted-foreground/40 cursor-pointer",
                      )}
                    />
                  ))}
                </div>
              )}
            </div>

            {gridItems.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 content-start text-left">
                {gridItems.map((t, targetIdx) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => goToIndex(targetIdx)}
                    className={cn(
                      "group text-left cursor-pointer rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-0.5 relative overflow-hidden",
                      targetIdx === safeIndex
                        ? "border-violet-500/40 bg-violet-500/[0.04] shadow-[0_12px_30px_-20px_rgba(139,92,246,0.2)]"
                        : "border-border/70 bg-card/75 hover:border-violet-500/25 hover:shadow-md",
                    )}
                  >
                    <div className="flex items-center gap-0.5 mb-3">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star key={j} className="h-3 w-3 fill-amber-400 text-amber-600 dark:text-amber-400" />
                      ))}
                    </div>

                    <p className="text-xs font-semibold leading-relaxed text-foreground/80 line-clamp-3 mb-4">
                      &ldquo;{t.quote}&rdquo;
                    </p>

                    <div className="flex items-center gap-2.5 pt-3 border-t border-border/40">
                      <Avatar src={t.authorAvatar} name={t.authorName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-black text-foreground truncate">{t.authorName}</p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          {t.authorRole || "Registered Member"}
                          {t.companyName ? `, ${t.companyName}` : ""}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mx-auto max-w-2xl rounded-[2rem] border border-dashed border-border/80 bg-card/60 p-10 text-center space-y-4">
            <p className="text-base font-bold text-foreground">
              No member reviews have been published yet.
            </p>
            <p className="text-sm text-muted-foreground">
              We only display genuine reviews from registered, logged-in founders and builders.
            </p>
          </div>
        )}

        <div className="mt-10 flex flex-col items-center gap-4">
          {feedback && (
            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{feedback}</p>
          )}

          {isAuthenticated ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm((prev) => !prev)}
                className="rounded-full font-bold text-xs gap-2"
              >
                <MessageSquarePlus className="h-4 w-4" />
                {showForm ? "Close Review Form" : "Share Your Authentic Review"}
              </Button>

              {showForm && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="w-full max-w-xl rounded-2xl border border-border/80 bg-card/90 p-6 text-left space-y-4 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Rating
                    </label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-1"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={cn(
                              "h-5 w-5",
                              star <= rating
                                ? "fill-amber-400 text-amber-500"
                                : "text-muted-foreground/40",
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    required
                    minLength={12}
                    maxLength={600}
                    rows={3}
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    placeholder="Share your honest experience using StartupSync..."
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  />

                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      maxLength={80}
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Your company (optional)"
                      className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    />
                    <input
                      type="text"
                      maxLength={80}
                      value={metricLabel}
                      onChange={(e) => setMetricLabel(e.target.value)}
                      placeholder="Outcome highlight (optional)"
                      className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    />
                  </div>

                  <Button type="submit" disabled={submitting} className="w-full rounded-xl font-bold text-xs">
                    {submitting ? "Publishing..." : "Publish Verified Review"}
                  </Button>
                </form>
              )}
            </>
          ) : (
            <Button asChild variant="outline" className="rounded-full font-bold text-xs">
              <Link href="/login">Sign in to share your verified review</Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
