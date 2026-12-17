"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckSquare, Square, Plus, Award, AlertTriangle, ShieldCheck, Calendar, Activity, MessageCircle, Star, Sparkles, FileText, CheckCircle, Github, ExternalLink } from "lucide-react";
import { toggleMilestoneStatus, addMilestone, submitTrialFeedback, createTrialAgreement, signTrialAgreement, type TrialDetails, type Milestone, type TrialAgreement } from "@/lib/actions/cofounderTrial.actions";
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

const AGREEMENT_TEMPLATES = [
  {
    title: "Founder Collaboration MoU",
    content: `# Memorandum of Understanding: Founder Collaboration\n\nThis Memorandum of Understanding ("MoU") outlines the initial working understanding between the undersigned potential co-founders.\n\n## 1. Objective of Trial Sprint\nThe parties agree to participate in a 30-day collaborative trial sprint focused on validating product market fit and building an MVP.\n\n## 2. Roles & Contribution Expectations\n- **Creator/Lead**: Drives product strategy, designs system architecture, and integrates APIs.\n- **Partner/Builder**: Implements core workflows, tests features, and validates with users.\n\n## 3. Confidentiality & Non-Disclosure\nAll proprietary ideas, codebase, and data shared during this sprint remain strictly confidential and cannot be used outside this collaboration.\n\n## 4. No Legal Partnership (Yet)\nThis MoU does not constitute a formal legal partnership, company formation, or final equity allocation. That will be negotiated upon graduation.`,
  },
  {
    title: "FAST Standard Advisor MoU",
    content: `# FAST Advisor Agreement (Ecosystem Adapted)\n\nThis agreement defines the relationship between the startup project and advisors supporting the build cycle.\n\n## 1. Services\nAdvisor agrees to provide strategic advice, introductions, and code reviews during the trial cycle.\n\n## 2. Advisory Equity Compensation\nIf the project graduates and incorporates, the advisor will receive a baseline advisory equity grant (e.g., 0.25% to 1.0%) vesting monthly over 2 years, subject to board approval.\n\n## 3. Term\nThis agreement will terminate automatically at the end of the 30-day sandbox trial unless extended in writing.`,
  },
  {
    title: "Intellectual Property Assignment",
    content: `# Intellectual Property Assignment Agreement\n\nTo secure project assets, all code and designs created during the trial must be properly assigned to the final entity.\n\n## 1. Assignment of IP\nEach participant hereby assigns and transfers all rights, title, and interest in and to any intellectual property created during the trial to the final entity formed upon graduation.\n\n## 2. Warranties\nEach participant warrants that their contributions are original and do not infringe on any third-party copyrights or licenses.`,
  }
];

interface SandboxDetailsPortalProps {
  initialTrial: TrialDetails;
  initialMilestones: Milestone[];
  initialAgreements: TrialAgreement[];
  currentUserId: string;
}

export function SandboxDetailsPortal({ initialTrial, initialMilestones, initialAgreements, currentUserId }: SandboxDetailsPortalProps) {
  const [trial, setTrial] = useState<TrialDetails>(initialTrial);
  const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones);
  const [agreements, setAgreements] = useState<TrialAgreement[]>(initialAgreements);
  const [activeTab, setActiveTab] = useState<"milestones" | "agreements">("milestones");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New Milestone Form
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDueDate, setNewDueDate] = useState("");

  // New Agreement Form / Details Modal
  const [selectedAgreement, setSelectedAgreement] = useState<TrialAgreement | null>(null);
  const [isAgreementModalOpen, setIsAgreementModalOpen] = useState(false);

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

  const handleLaunchTemplate = async (templateTitle: string, templateContent: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await createTrialAgreement(trial.id, templateTitle, templateContent);
      if (res.error) {
        setError(res.error);
      } else if (res.data) {
        setAgreements((prev) => [...prev, res.data!]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to create agreement");
    } finally {
      setLoading(false);
    }
  };

  const handleSignAgreement = async (agreementId: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await signTrialAgreement(agreementId, trial.id);
      if (res.error) {
        setError(res.error);
      } else {
        setAgreements((prev) =>
          prev.map((a) => {
            if (a.id === agreementId) {
              const isCreator = trial.creator_id === currentUserId;
              return {
                ...a,
                creator_signed: isCreator ? true : a.creator_signed,
                partner_signed: isCreator ? a.partner_signed : true,
                creator_signed_at: isCreator ? new Date().toISOString() : a.creator_signed_at,
                partner_signed_at: isCreator ? a.partner_signed_at : new Date().toISOString(),
              };
            }
            return a;
          })
        );
        if (selectedAgreement && selectedAgreement.id === agreementId) {
          const isCreator = trial.creator_id === currentUserId;
          setSelectedAgreement({
            ...selectedAgreement,
            creator_signed: isCreator ? true : selectedAgreement.creator_signed,
            partner_signed: isCreator ? selectedAgreement.partner_signed : true,
            creator_signed_at: isCreator ? new Date().toISOString() : selectedAgreement.creator_signed_at,
            partner_signed_at: isCreator ? selectedAgreement.partner_signed_at : new Date().toISOString(),
          });
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to sign agreement");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left font-sans text-xs">
      {/* Back button */}
      <Link href="/dashboard/sandbox" className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-foreground font-bold transition-colors">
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
                trial.status === "active" ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/15" :
                trial.status === "graduated" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/15" :
                "bg-zinc-500/10 text-zinc-400 border-zinc-500/15"
              }`}>
                {trial.status === "active" ? "Active Sandbox" : trial.status === "graduated" ? "Partnership Confirmed" : "Separated"}
              </Badge>
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Initiated {formatFriendlyDate(trial.created_at, true)}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                <Sparkles className="h-3 w-3" /> 14-Day YC Sprint
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                Hacker (CTO) + Hustler (CEO)
              </span>
            </div>
            <h1 className="text-2xl font-black text-foreground mt-2">{trial.project_name}</h1>
            <p className="text-zinc-400 text-xs font-semibold mt-1 max-w-2xl">{trial.project_description || "No project description provided."}</p>
          </div>

          {trial.partnerProfile && (
            <div className="flex items-center gap-3 bg-muted/40 border border-border/40 rounded-2xl p-3 shrink-0">
              <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center font-bold text-foreground shrink-0">
                {trial.partnerProfile.full_name?.charAt(0) || "U"}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground truncate">{trial.partnerProfile.full_name}</p>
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

      {/* Tabs Navigation */}
      <div className="flex gap-2 border-b border-border/60 pb-1.5 mt-4">
        <button
          onClick={() => setActiveTab("milestones")}
          className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all border ${
            activeTab === "milestones"
              ? "border-blue-500 bg-blue-500/10 text-blue-300 shadow-[0_0_12px_rgba(59,130,246,0.15)]"
              : "border-transparent text-zinc-400 hover:text-foreground"
          }`}
        >
          🏃 Milestones Checklist
        </button>
        <button
          onClick={() => setActiveTab("agreements")}
          className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all border ${
            activeTab === "agreements"
              ? "border-blue-500 bg-blue-500/10 text-blue-300 shadow-[0_0_12px_rgba(59,130,246,0.15)]"
              : "border-transparent text-zinc-400 hover:text-foreground"
          }`}
        >
          📜 Agreements & Vesting Hub
        </button>
      </div>

      {/* 2. Interactive Columns */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Left column: milestones or agreements */}
        <div className="md:col-span-2 space-y-4">
          {activeTab === "milestones" && (
            <Card variant="glass" className="p-5 border-border/80">
              <CardHeader className="p-0 mb-4 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-black text-foreground flex items-center gap-2">
                    <Activity className="h-4.5 w-4.5 text-blue-500" />
                    Sprint Milestones
                  </CardTitle>
                  <CardDescription className="text-[10px] mt-0.5">
                    Complete tasks in sequence to track execution progress.
                  </CardDescription>
                </div>

                <div className="text-right">
                  <span className="text-lg font-black text-foreground">{completedCount}/{totalCount}</span>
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
                            <p className={`font-bold text-xs ${isDone ? "text-emerald-600 dark:text-emerald-400 line-through" : "text-foreground"}`}>
                              {m.title}
                            </p>
                            {m.description && (
                              <p className="text-[10px] text-muted-foreground mt-0.5 leading-normal">
                                {m.description}
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-3 mt-1">
                              {m.due_date && (
                                <span className="text-[9px] text-muted-foreground inline-flex items-center gap-1">
                                  <Calendar className="h-3 w-3" /> Due {formatFriendlyDate(m.due_date)}
                                </span>
                              )}
                              <span className="text-[9px] text-muted-foreground inline-flex items-center gap-1 font-semibold">
                                <Github className="h-3 w-3 text-slate-400" /> Issue #{m.id.slice(0, 4)} Synced
                              </span>
                            </div>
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
          )}

          {activeTab === "agreements" && (
            <Card variant="glass" className="p-5 border-border/80">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-base font-black text-foreground flex items-center gap-2">
                  <FileText className="h-4.5 w-4.5 text-blue-500" />
                  Trial Collaboration Agreements
                </CardTitle>
                <CardDescription className="text-[10px] mt-0.5">
                  Load legal agreements and sign them to secure your partnership assets.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-0 space-y-4">
                {/* Templates launcher (only active trial) */}
                {trial.status === "active" && (
                  <div className="space-y-2.5">
                    <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Available Templates Launcher</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {AGREEMENT_TEMPLATES.map((tmpl) => {
                        const isLaunched = agreements.some((a) => a.title === tmpl.title);
                        return (
                          <button
                            key={tmpl.title}
                            type="button"
                            disabled={isLaunched || loading}
                            onClick={() => handleLaunchTemplate(tmpl.title, tmpl.content)}
                            className={`p-3 rounded-xl border text-[10px] font-bold text-left transition-all ${
                              isLaunched
                                ? "border-border/80 bg-card/80 dark:bg-card/30 text-zinc-500 cursor-not-allowed"
                                : "border-blue-500/20 bg-blue-500/[0.02] text-blue-600 dark:text-blue-400 hover:bg-blue-500/10"
                            }`}
                          >
                            🚀 {tmpl.title}
                            <span className="block text-[8px] text-muted-foreground mt-1 font-semibold">
                              {isLaunched ? "Initialized into Workspace" : "Load Template Agreement"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Agreement records list */}
                <div className="space-y-2.5 pt-3 border-t border-border/40">
                  <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Sandbox Agreement Ledger</p>
                  {agreements.length > 0 ? (
                    <div className="space-y-2">
                      {agreements.map((a) => {
                        const creatorSigned = a.creator_signed;
                        const partnerSigned = a.partner_signed;

                        return (
                          <div
                            key={a.id}
                            className="flex items-center justify-between rounded-xl border border-border/60 bg-background/20 p-4 transition-all hover:border-border"
                          >
                            <div className="min-w-0 flex-1 pr-4">
                              <h4 className="font-bold text-foreground text-xs">{a.title}</h4>
                              <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                                <span className="text-[9px] text-muted-foreground flex items-center gap-1">
                                  Creator: {creatorSigned ? (
                                    <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/15 text-[8px] px-1 py-0 font-extrabold uppercase">Signed</Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-[8px] px-1 py-0 font-extrabold uppercase">Pending</Badge>
                                  )}
                                </span>
                                <span className="text-[9px] text-muted-foreground flex items-center gap-1">
                                  Partner: {partnerSigned ? (
                                    <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/15 text-[8px] px-1 py-0 font-extrabold uppercase">Signed</Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-[8px] px-1 py-0 font-extrabold uppercase">Pending</Badge>
                                  )}
                                </span>
                              </div>
                            </div>

                            <Button
                              onClick={() => {
                                setSelectedAgreement(a);
                                setIsAgreementModalOpen(true);
                              }}
                              size="sm"
                              className="bg-zinc-800 hover:bg-zinc-700 text-foreground font-bold px-3 rounded-lg text-[10px]"
                            >
                              Open Agreement
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-8 text-center text-muted-foreground text-[10px] font-semibold">
                      No agreements have been loaded yet. Choose a template above to initialize it.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column: actions panel */}
        <div className="space-y-6">
          {/* Add custom milestone form (only active) */}
          {trial.status === "active" && (
            <Card variant="glass" className="p-4 border-border/80">
              <h3 className="font-extrabold text-foreground text-xs flex items-center gap-1">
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
                    className="w-full rounded-lg border border-border bg-background/50 px-2.5 py-2 text-foreground outline-none focus:border-blue-500 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <textarea
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Task description & guidelines"
                    rows={2}
                    className="w-full rounded-lg border border-border bg-background/50 px-2.5 py-2 text-foreground outline-none focus:border-blue-500 text-[10px]"
                  />
                </div>
                <div className="space-y-1">
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background/50 px-2.5 py-2 text-foreground outline-none focus:border-blue-500 text-[10px]"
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
            <h3 className="font-extrabold text-foreground text-xs flex items-center gap-1.5">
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
                      <ShieldCheck className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-foreground">Review Submitted</p>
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
                    <Badge className={trial.status === "graduated" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/15" : "bg-zinc-500/10 text-zinc-400 border-zinc-500/15"}>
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
              <h3 className="text-base font-extrabold text-foreground flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                Retrospective Evaluation
              </h3>
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground font-bold"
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
                        ? "border-emerald-500/80 bg-emerald-500/5 text-foreground"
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
                      <span className="font-bold text-xs text-foreground block">🚀 Confirm Partnership</span>
                      <span className="text-[9px] text-muted-foreground mt-0.5 block leading-normal">
                        We work great together. Let&apos;s finalize our match and unlock direct messaging.
                      </span>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer ${
                      decision === "separate"
                        ? "border-zinc-500/80 bg-zinc-500/5 text-foreground"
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
                      <span className="font-bold text-xs text-foreground block">🛑 Separate Cleanly</span>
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
                        star <= rating ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground/40"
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
                  className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-foreground outline-none focus:border-blue-500 leading-normal"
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
      {/* Agreement Preview / Sign Modal */}
      {isAgreementModalOpen && selectedAgreement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4 text-left relative overflow-hidden flex flex-col max-h-[90vh]">
            <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 blur-[50px] rounded-full pointer-events-none" />

            <div className="flex justify-between items-center pb-2 border-b border-border/60">
              <h3 className="text-base font-extrabold text-foreground flex items-center gap-1.5">
                <FileText className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400" />
                {selectedAgreement.title}
              </h3>
              <button
                onClick={() => {
                  setSelectedAgreement(null);
                  setIsAgreementModalOpen(false);
                }}
                className="text-xs text-muted-foreground hover:text-foreground font-bold"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 py-1 custom-scrollbar text-[11px] font-semibold text-zinc-300 whitespace-pre-wrap leading-relaxed border-b border-border/40 pb-4 font-mono bg-card dark:bg-background/80 p-4 rounded-xl border border-border/40">
              {selectedAgreement.content}
            </div>

            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-border/40 p-3 bg-background/30 text-left">
                  <p className="text-[9px] font-black uppercase text-zinc-500">Creator Signature</p>
                  <p className="text-[9px] text-muted-foreground mt-1">
                    {selectedAgreement.creator_signed ? (
                      <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckSquare className="h-3.5 w-3.5" /> Signed {formatFriendlyDate(selectedAgreement.creator_signed_at || new Date())}
                      </span>
                    ) : (
                      "Pending Signature"
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-border/40 p-3 bg-background/30 text-left">
                  <p className="text-[9px] font-black uppercase text-zinc-500">Partner Signature</p>
                  <p className="text-[9px] text-muted-foreground mt-1">
                    {selectedAgreement.partner_signed ? (
                      <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckSquare className="h-3.5 w-3.5" /> Signed {formatFriendlyDate(selectedAgreement.partner_signed_at || new Date())}
                      </span>
                    ) : (
                      "Pending Signature"
                    )}
                  </p>
                </div>
              </div>

              {/* Sign Button */}
              {trial.status === "active" && (
                <div className="flex justify-end gap-3 pt-2">
                  {((trial.creator_id === currentUserId && !selectedAgreement.creator_signed) ||
                    (trial.partner_id === currentUserId && !selectedAgreement.partner_signed)) ? (
                    <Button
                      onClick={() => handleSignAgreement(selectedAgreement.id)}
                      disabled={loading}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl cursor-pointer"
                    >
                      {loading ? "Signing..." : "✍️ Sign This Agreement"}
                    </Button>
                  ) : (
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle className="h-4 w-4" /> You have signed this agreement.
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
