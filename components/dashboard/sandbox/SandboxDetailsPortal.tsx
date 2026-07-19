"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckSquare, Square, Plus, Award, AlertTriangle, ShieldCheck, Calendar, Activity, MessageCircle, Star, Sparkles } from "lucide-react";
import { toggleMilestoneStatus, addMilestone, submitTrialFeedback, type TrialDetails, type Milestone } from "@/lib/actions/cofounderTrial.actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

function formatFriendlyDate(dateString: string | Date, includeYear = false) {
  const d = new Date(dateString);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const day = d.getUTCDate();
  const month = months[d.getUTCMonth()];
  if (includeYear) {
    return `${day} ${month} ${d.getUTCFullYear()}`;
  }
  return `${day} ${month}`;
}

interface SandboxDetailsPortalProps {
  initialTrial: TrialDetails;
  initialMilestones: Milestone[];
  currentUserId: string;
}

export function SandboxDetailsPortal({ initialTrial, initialMilestones, currentUserId }: SandboxDetailsPortalProps) {
  const [trial, setTrial] = useState<TrialDetails>(initialTrial);
  const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New Milestone Form
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDueDate, setNewDueDate] = useState("");

  // Review Modal States
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [decision, setDecision] = useState<"graduate" | "separate">("graduate");

  const completedCount = milestones.filter((m) => m.status === "done").length;
  const totalCount = milestones.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Check if current user has already reviewed
  const hasUserReviewed = () => {
    const isCreator = trial.creator_id === currentUserId;
    return isCreator
      ? trial.feedback_creator && Object.keys(trial.feedback_creator).length > 0
      : trial.feedback_partner && Object.keys(trial.feedback_partner).length > 0;
  };

  const handleToggleMilestone = async (id: string, currentStatus: "todo" | "done") => {
    // Optimistic UI update
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: currentStatus === "todo" ? "done" : "todo" } : m))
    );

    try {
      const res = await toggleMilestoneStatus(id, currentStatus);
      if (res.error) {
        // Rollback
        setMilestones((prev) =>
          prev.map((m) => (m.id === id ? { ...m, status: currentStatus } : m))
        );
        setError(res.error);
      }
    } catch (err: any) {
      // Rollback
      setMilestones((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status: currentStatus } : m))
      );
      setError(err.message || "Failed to update milestone status");
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    setLoading(true);
    setError(null);

    try {
      const res = await addMilestone(trial.id, newTitle, newDesc, newDueDate || undefined);
      if (res.error) {
        setError(res.error);
      } else if (res.data) {
        setMilestones((prev) => [...prev, res.data!]);
        setNewTitle("");
        setNewDesc("");
        setNewDueDate("");
      }
    } catch (err: any) {
      setError(err.message || "Failed to add milestone task");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await submitTrialFeedback(trial.id, rating, reviewText, decision);
      if (res.error) {
        setError(res.error);
      } else if (res.data) {
        setIsReviewModalOpen(false);
        // Refresh local trial view
        window.location.reload();
      }
    } catch (err: any) {
      setError(err.message || "Failed to submit sandbox evaluation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left font-sans text-xs">
      {/* Back button */}
      <Link href="/dashboard/sandbox" className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white font-bold transition-colors">
        <ArrowLeft className="h-4 w-4" />
        Back to Sandboxes Portal
      </Link>

      {/* 1. Trial details header card */}
      <Card variant="glass" className="p-6 relative overflow-hidden border-border/80">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] rounded-full pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <Badge className={`text-[9px] font-black uppercase ${
                trial.status === "active" ? "bg-blue-500/10 text-blue-400 border-blue-500/15" :
                trial.status === "graduated" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/15" :
                "bg-zinc-500/10 text-zinc-400 border-zinc-500/15"
              }`}>
                {trial.status === "active" ? "Active Sandbox" : trial.status === "graduated" ? "Partnership Confirmed" : "Separated"}
              </Badge>
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Initiated {formatFriendlyDate(trial.created_at, true)}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-2">{trial.project_name}</h1>
            <p className="text-zinc-400 text-xs font-semibold mt-1 max-w-2xl">{trial.project_description || "No project description provided."}</p>
          </div>

          {trial.partnerProfile && (
            <div className="flex items-center gap-3 bg-muted/40 border border-border/40 rounded-2xl p-3 shrink-0">
              <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center font-bold text-white shrink-0">
                {trial.partnerProfile.full_name?.charAt(0) || "U"}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{trial.partnerProfile.full_name}</p>
                <p className="text-[10px] text-muted-foreground">@{trial.partnerProfile.username}</p>
                <Badge variant="outline" className="text-[9px] px-1 py-0 capitalize mt-1">{trial.partnerProfile.role}</Badge>
              </div>
            </div>
          )}
        </div>
      </Card>

      {error && (
        <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-red-400 flex items-start gap-2.5">
          <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Interactive Columns */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Left column: milestones list */}
        <div className="md:col-span-2 space-y-4">
          <Card variant="glass" className="p-5 border-border/80">
            <CardHeader className="p-0 mb-4 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-black text-white flex items-center gap-2">
                  <Activity className="h-4.5 w-4.5 text-blue-500" />
                  Sprint Milestones
                </CardTitle>
                <CardDescription className="text-[10px] mt-0.5">
                  Complete tasks in sequence to track execution progress.
                </CardDescription>
              </div>

              <div className="text-right">
                <span className="text-lg font-black text-white">{completedCount}/{totalCount}</span>
                <span className="text-[9px] text-muted-foreground block font-bold">Milestones</span>
              </div>
            </CardHeader>

            <CardContent className="p-0 space-y-4">
              {/* Progress bar */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[10px] font-black text-zinc-400 mb-1">
                  <span>Sprint Completion</span>
                </div>
                <Progress value={progressPercent} variant="gradient" size="lg" animated showLabel />
              </div>

              {/* Milestones Checklist */}
              {milestones.length > 0 ? (
                <div className="space-y-2.5 pt-2">
                  {milestones.map((m) => {
                    const isDone = m.status === "done";
                    return (
                      <div
                        key={m.id}
                        onClick={() => trial.status === "active" && handleToggleMilestone(m.id, m.status)}
                        className={`flex items-start gap-3 rounded-xl border p-3 transition-all ${
                          trial.status === "active" ? "cursor-pointer" : ""
                        } ${
                          isDone
                            ? "border-emerald-500/25 bg-emerald-500/[0.02]"
                            : "border-border/60 bg-background/20 hover:border-border"
                        }`}
                      >
                        <button
                          type="button"
                          className={`mt-0.5 shrink-0 transition-colors ${
                            isDone ? "text-emerald-500" : "text-muted-foreground"
                          }`}
                        >
                          {isDone ? (
                            <CheckSquare className="h-4.5 w-4.5" />
                          ) : (
                            <Square className="h-4.5 w-4.5" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <p className={`font-bold text-xs ${isDone ? "text-emerald-400 line-through" : "text-white"}`}>
                            {m.title}
                          </p>
                          {m.description && (
                            <p className="text-[10px] text-muted-foreground mt-0.5 leading-normal">
                              {m.description}
                            </p>
                          )}
                          {m.due_date && (
                            <span className="text-[9px] text-muted-foreground inline-flex items-center gap-1 mt-1">
                              <Calendar className="h-3 w-3" /> Due {formatFriendlyDate(m.due_date)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-muted-foreground">
                  No milestones defined yet.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column: actions panel */}
        <div className="space-y-6">
          {/* Add custom milestone form (only active) */}
          {trial.status === "active" && (
            <Card variant="glass" className="p-4 border-border/80">
              <h3 className="font-extrabold text-white text-xs flex items-center gap-1">
                <Plus className="h-4 w-4 text-blue-500" />
                Add Milestone Task
              </h3>
              <form onSubmit={handleAddMilestone} className="space-y-3 mt-3">
                <div className="space-y-1">
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Milestone Title"
                    className="w-full rounded-lg border border-border bg-background/50 px-2.5 py-2 text-white outline-none focus:border-blue-500 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <textarea
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Task description & guidelines"
                    rows={2}
                    className="w-full rounded-lg border border-border bg-background/50 px-2.5 py-2 text-white outline-none focus:border-blue-500 text-[10px]"
                  />
                </div>
                <div className="space-y-1">
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background/50 px-2.5 py-2 text-white outline-none focus:border-blue-500 text-[10px]"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg cursor-pointer"
                >
                  {loading ? "Adding..." : "Add Milestone"}
                </Button>
              </form>
            </Card>
          )}

          {/* Retro feedback/status action panel */}
          <Card variant="glass" className="p-5 border-border/80">
            <h3 className="font-extrabold text-white text-xs flex items-center gap-1.5">
              <Award className="h-4.5 w-4.5 text-indigo-400" />
              Retrospective Review
            </h3>
            <p className="text-[10px] text-muted-foreground mt-1 leading-normal">
              Evaluate compatibility based on this trial. Submitting reviews lets you either graduate to active partners or separate cleanly.
            </p>

            <div className="mt-4 pt-3 border-t border-border/40 space-y-4">
              {trial.status === "active" ? (
                <>
                  {hasUserReviewed() ? (
                    <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 flex items-start gap-2">
                      <ShieldCheck className="h-4.5 w-4.5 text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-white">Review Submitted</p>
                        <p className="text-[9px] text-muted-foreground mt-0.5 leading-normal">
                          Waiting for your match partner to submit their feedback review. The trial status updates once both submit.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <Button
                      onClick={() => setIsReviewModalOpen(true)}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-500/10 cursor-pointer"
                    >
                      Evaluate & Wrap Up Sprint
                    </Button>
                  )}
                </>
              ) : (
                <div className="space-y-3 font-sans">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-zinc-400">Final Outcome</span>
                    <Badge className={trial.status === "graduated" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/15" : "bg-zinc-500/10 text-zinc-400 border-zinc-500/15"}>
                      {trial.status === "graduated" ? "Partnership Confirmed" : "Separated"}
                    </Badge>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-muted/20 p-3 text-[10px] leading-normal text-muted-foreground">
                    This trial sandbox has concluded. Review ratings and text logs remain private between partners and admins to maintain ecosystem safety.
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Retrospective Feedback Modal */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 blur-[50px] rounded-full pointer-events-none" />

            <div className="flex justify-between items-center pb-2 border-b border-border/60">
              <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                Retrospective Evaluation
              </h3>
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="text-xs text-muted-foreground hover:text-white font-bold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4 font-sans text-xs">
              {/* Partner compatibility decision */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block">
                  Select Outcome
                </label>
                <div className="grid gap-2">
                  <label
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer ${
                      decision === "graduate"
                        ? "border-emerald-500/80 bg-emerald-500/5 text-white"
                        : "border-border/60 bg-background/40 text-muted-foreground hover:border-border"
                    }`}
                  >
                    <input
                      type="radio"
                      name="decision"
                      value="graduate"
                      checked={decision === "graduate"}
                      onChange={() => setDecision("graduate")}
                      className="mt-1"
                    />
                    <div>
                      <span className="font-bold text-xs text-white block">🚀 Confirm Partnership</span>
                      <span className="text-[9px] text-muted-foreground mt-0.5 block leading-normal">
                        We work great together. Let&apos;s finalize our match and unlock direct messaging.
                      </span>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer ${
                      decision === "separate"
                        ? "border-zinc-500/80 bg-zinc-500/5 text-white"
                        : "border-border/60 bg-background/40 text-muted-foreground hover:border-border"
                    }`}
                  >
                    <input
                      type="radio"
                      name="decision"
                      value="separate"
                      checked={decision === "separate"}
                      onChange={() => setDecision("separate")}
                      className="mt-1"
                    />
                    <div>
                      <span className="font-bold text-xs text-white block">🛑 Separate Cleanly</span>
                      <span className="text-[9px] text-muted-foreground mt-0.5 block leading-normal">
                        It was a great trial sprint, but we are not a fit. Archive this match and end trial.
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Star Rating */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block">
                  Work Compatibility Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`p-1 hover:scale-110 transition-transform ${
                        star <= rating ? "text-amber-400" : "text-muted-foreground/40"
                      }`}
                    >
                      <Star className="h-6 w-6 fill-current" />
                    </button>
                  ))}
                  <span className="text-zinc-400 font-bold ml-2">({rating} / 5 Stars)</span>
                </div>
              </div>

              {/* Review Text */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block">
                  Feedback Review (Private)
                </label>
                <textarea
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Explain why they are a fit, or summarize the work style barriers encountered. Keep it constructive."
                  rows={3}
                  className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-white outline-none focus:border-blue-500 leading-normal"
                />
                <span className="text-[9px] text-muted-foreground block leading-normal mt-1">
                  Note: This evaluation review is compiled into validation records and is never shown directly to the partner, protecting candidate relationships.
                </span>
              </div>

              {/* Submit */}
              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-500/10 cursor-pointer"
                >
                  {loading ? "Recording review..." : "Submit Sandbox Evaluation"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
