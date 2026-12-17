"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { GitPullRequest, CheckCircle2, Clock, XCircle, Send, ExternalLink, ShieldCheck, Trophy, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/shared/Avatar";
import { submitBounty, reviewBountySubmission } from "@/lib/actions/bounty.actions";
import type { BountySubmission } from "@/types/bounty.types";
import { cn } from "@/lib/utils/helpers";

interface BountySubmissionSectionProps {
  bountyId: string;
  isOwner: boolean;
  currentUserId: string | null;
  initialSubmissions: BountySubmission[];
}

export function BountySubmissionSection({
  bountyId,
  isOwner,
  currentUserId,
  initialSubmissions,
}: BountySubmissionSectionProps) {
  const router = useRouter();
  const [submissions, setSubmissions] = useState<BountySubmission[]>(initialSubmissions);
  const [prUrl, setPrUrl] = useState("");
  const [comments, setComments] = useState("");
  const [isPending, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const mySubmission = submissions.find((s) => s.user_id === currentUserId);

  const handleSubmitPr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prUrl.trim()) {
      setSubmitError("Please provide a valid GitHub Pull Request or Repository URL.");
      return;
    }

    setSubmitError(null);
    startTransition(async () => {
      const res = await submitBounty(bountyId, prUrl.trim(), comments.trim());
      if (res.error) {
        setSubmitError(res.error);
      } else {
        setSubmitSuccess(true);
        if (res.data) {
          setSubmissions((prev) => [res.data, ...prev]);
        }
        setPrUrl("");
        setComments("");
        router.refresh();
      }
    });
  };

  const handleReview = async (submissionId: string, status: "accepted" | "rejected") => {
    startTransition(async () => {
      const res = await reviewBountySubmission(submissionId, status);
      if (res.error) {
        alert(res.error);
      } else {
        setSubmissions((prev) =>
          prev.map((s) => (s.id === submissionId ? { ...s, status } : s))
        );
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Non-owner submission form */}
      {!isOwner && (
        <div className="p-6 rounded-3xl bg-card/70 border border-border/80 shadow-lg backdrop-blur-md">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-blue-500/15 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <GitPullRequest className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-foreground text-base">
                Submit Proof-of-Execution
              </h3>
              <p className="text-xs text-muted-foreground">
                Link your merged or draft GitHub Pull Request solving this challenge
              </p>
            </div>
          </div>

          {submitSuccess && (
            <div className="mb-4 p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <span>Submission received! The startup engineering team has been notified.</span>
            </div>
          )}

          {submitError && (
            <div className="mb-4 p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm font-medium">
              {submitError}
            </div>
          )}

          {mySubmission ? (
            <div className="p-4 rounded-2xl bg-muted/40 border border-border flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Your Submission Status</span>
                <div className="flex items-center gap-2 mt-1">
                  <a
                    href={mySubmission.submission_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                  >
                    {mySubmission.submission_url}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full text-xs font-bold uppercase",
                      mySubmission.status === "accepted"
                        ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400"
                        : mySubmission.status === "rejected"
                        ? "bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-400"
                        : "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400"
                    )}
                  >
                    {mySubmission.status}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitPr} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  GitHub PR / Code URL
                </label>
                <Input
                  value={prUrl}
                  onChange={(e) => setPrUrl(e.target.value)}
                  placeholder="https://github.com/organization/repo/pull/123"
                  className="h-11 rounded-xl bg-background/70 border-border/80 text-sm"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Architecture & Implementation Notes
                </label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  rows={3}
                  placeholder="Briefly describe your solution, trade-offs made, and test commands..."
                  className="w-full p-3 rounded-xl bg-background/70 border border-border/80 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                disabled={isPending}
                className="w-full sm:w-auto h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-2"
              >
                <Send className="h-4 w-4" />
                <span>{isPending ? "Submitting..." : "Submit Proof-of-Execution"}</span>
              </Button>
            </form>
          )}
        </div>
      )}

      {/* Submissions list */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
            <span>Submissions & Verified Solutions</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-muted text-muted-foreground">
              {submissions.length}
            </span>
          </h3>
        </div>

        {submissions.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-dashed border-border bg-card/30">
            <Clock className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm font-bold text-foreground">No submissions yet</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Be the first engineer to submit a verified PR solution and claim the bounty.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="p-4 rounded-2xl bg-card border border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-border"
              >
                <div className="flex items-start gap-3">
                  <Avatar
                    src={sub.user?.avatar_url || undefined}
                    name={sub.user?.full_name || sub.user?.username || "Builder"}
                    size="sm"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-foreground">
                        {sub.user?.full_name || sub.user?.username || "Anonymous Builder"}
                      </span>
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider",
                          sub.status === "accepted"
                            ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800"
                            : sub.status === "rejected"
                            ? "bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400"
                            : "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400"
                        )}
                      >
                        {sub.status}
                      </span>
                    </div>
                    {sub.submission_url && (
                      <a
                        href={sub.submission_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 mt-0.5 font-medium"
                      >
                        {sub.submission_url}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {sub.comments && (
                      <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">
                        {sub.comments}
                      </p>
                    )}
                  </div>
                </div>

                {/* Review actions if owner */}
                {isOwner && sub.status === "pending" && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      onClick={() => handleReview(sub.id, "accepted")}
                      disabled={isPending}
                      className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Accept & Pay</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReview(sub.id, "rejected")}
                      disabled={isPending}
                      className="h-9 px-3.5 rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 text-xs font-bold flex items-center gap-1"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Decline</span>
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
