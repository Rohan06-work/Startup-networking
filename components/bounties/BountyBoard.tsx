"use client";

import React, { useState, useTransition } from "react";
import { Handshake, Target, ArrowRight, Sparkles, UserPlus, Gift, AlertCircle, FileText, Check, X, ShieldAlert, Plus, CheckCircle2, AlertTriangle } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { WarmIntroForm } from "@/app/(dashboard)/dashboard/warm-intros/warm-intro-form";
import { PostBountyForm } from "./PostBountyForm";
import { draftForwardableEmail, updateIntroStatus, submitWarmIntroReferral } from "@/lib/actions/warm-intros.actions";
import { cn } from "@/lib/utils/helpers";

export function BountyBoard({ founders, intros, bounties, currentUserId, myStartups }: any) {
  const [activeTab, setActiveTab] = useState<"bounties" | "post_bounty" | "approvals" | "requests">("bounties");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  // Fulfill referral local state
  const [offeringBounty, setOfferingBounty] = useState<any>(null);
  const [targetProfileId, setTargetProfileId] = useState("");
  const [connectorMsg, setConnectorMsg] = useState("");
  const [isReferralPending, setIsReferralPending] = useState(false);
  const [referralError, setReferralError] = useState<string | null>(null);
  const [referralSuccess, setReferralSuccess] = useState(false);

  // Filter intros by role and status
  const pendingAsConnector = intros.filter(
    (i: any) => i.connector_id === currentUserId && i.status === "requested"
  );
  const pendingAsTarget = intros.filter(
    (i: any) => i.target_profile_id === currentUserId && i.status === "connector_approved"
  );
  const myRequests = intros.filter((i: any) => i.requester_id === currentUserId);

  const handleDraftEmail = (introId: string, reqId: string, tarId: string) => {
    startTransition(async () => {
      const res = await draftForwardableEmail(introId, reqId, tarId);
      if (res.data?.draft) {
        setDrafts((prev) => ({ ...prev, [introId]: res.data!.draft }));
      } else if (res.error) {
        alert(res.error);
      }
    });
  };

  const handleStatusUpdate = (introId: string, status: any) => {
    startTransition(async () => {
      const res = await updateIntroStatus(introId, status);
      if (res.error) {
        alert(res.error);
      }
    });
  };

  const handleReferralSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offeringBounty || !targetProfileId || !connectorMsg) {
      setReferralError("Please choose a candidate and enter a referral note.");
      return;
    }

    setReferralError(null);
    setReferralSuccess(false);
    setIsReferralPending(true);

    const formData = new FormData();
    formData.append("bounty_id", offeringBounty.id);
    formData.append("target_profile_id", targetProfileId);
    formData.append("message", connectorMsg);

    try {
      const res = await submitWarmIntroReferral(formData);
      setIsReferralPending(false);
      if (res.error) {
        setReferralError(res.error);
      } else {
        setReferralSuccess(true);
        setTargetProfileId("");
        setConnectorMsg("");
        setTimeout(() => {
          setReferralSuccess(false);
          setOfferingBounty(null);
          window.location.reload();
        }, 2000);
      }
    } catch (err: any) {
      setIsReferralPending(false);
      setReferralError(err.message || "Failed to submit referral");
    }
  };

  const getHopColor = (status: string, step: 1 | 2) => {
    if (status === "connected" || status === "completed" || status === "target_approved") return "bg-emerald-500";
    if (step === 1 && status === "connector_approved") return "bg-emerald-500";
    if (status === "passed" || status === "declined") return "bg-rose-500";
    return "bg-slate-200 dark:bg-zinc-800";
  };

  return (
    <div className="space-y-6 text-left">
      {/* Tabs Navigation */}
      <nav className="flex gap-2 overflow-x-auto border-b border-border/80 pb-4 scrollbar-none">
        {[
          { id: "bounties", label: `Intro Bounties (${bounties.length})`, icon: Gift },
          { id: "post_bounty", label: "Post Bounty", icon: Plus },
          { id: "approvals", label: `Pending Approvals (${pendingAsConnector.length + pendingAsTarget.length})`, icon: Handshake },
          { id: "requests", label: `My Requests (${myRequests.length})`, icon: Target },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-black transition-all select-none duration-300 relative",
                isActive
                  ? "border-indigo-500/25 bg-indigo-500/10 text-slate-900 dark:text-white shadow-[0_8px_20px_-8px_rgba(99,102,241,0.25)]"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-card/80 dark:bg-card/40"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bounties Tab */}
      {activeTab === "bounties" && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bounties.map((bounty: any) => (
            <div key={bounty.id} className="group rounded-3xl border border-white/50 bg-white/40 p-6 shadow-md backdrop-blur-2xl transition-all hover:-translate-y-1 hover:shadow-xl dark:border-border/50 dark:bg-card/40 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar src={bounty.requester?.avatar_url} name={bounty.requester?.full_name || bounty.requester?.username} size="md" />
                    <div>
                      <p className="font-display text-sm font-black text-slate-900 dark:text-white truncate max-w-[130px]">
                        {bounty.requester?.full_name || bounty.requester?.username}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Seeking Intro</p>
                    </div>
                  </div>
                  {bounty.bounty_amount > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400">
                      <Gift className="h-3 w-3" /> {bounty.bounty_amount} pts
                    </span>
                  )}
                </div>
                <div className="space-y-3 mb-5">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500 mb-1">Target Profile / Role</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-zinc-200">{bounty.target_role}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500 mb-1">Target Company</p>
                    <p className="text-xs font-bold text-slate-600 dark:text-zinc-400">{bounty.target_company}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500 mb-1">Context</p>
                    <p className="text-xs text-slate-650 dark:text-zinc-400 line-clamp-3 bg-slate-50 dark:bg-background/80 p-2.5 rounded-lg border border-border/40 leading-relaxed font-semibold">{bounty.description}</p>
                  </div>
                </div>
              </div>
              
              {bounty.requester?.id !== currentUserId ? (
                <Button
                  onClick={() => setOfferingBounty(bounty)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md font-bold h-10"
                >
                  <Handshake className="h-4 w-4 mr-2" /> Offer Intro
                </Button>
              ) : (
                <p className="text-center text-xs font-semibold text-muted-foreground bg-slate-50/50 dark:bg-background/80 py-2.5 rounded-xl border border-dashed border-border/40">
                  Your Bounty
                </p>
              )}
            </div>
          ))}
          {bounties.length === 0 && (
            <div className="col-span-full py-12 text-center rounded-3xl border border-dashed border-slate-300 dark:border-zinc-800">
              <Target className="h-8 w-8 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-sm font-bold text-slate-500">No active bounties right now.</p>
            </div>
          )}
        </div>
      )}

      {/* Post Bounty Tab */}
      {activeTab === "post_bounty" && (
        <div className="max-w-2xl mx-auto premium-glass-card p-6 rounded-3xl border border-zinc-200/50 dark:border-white/5 bg-white/40 dark:bg-card/40">
          <h3 className="font-display text-lg font-black mb-4 flex items-center gap-2">
            <Gift className="h-5 w-5 text-indigo-500" />
            Post Warm Intro Bounty
          </h3>
          <PostBountyForm startups={myStartups || []} />
        </div>
      )}

      {/* Approvals Tab */}
      {activeTab === "approvals" && (
        <div className="space-y-6">
          {pendingAsConnector.length === 0 && pendingAsTarget.length === 0 && (
            <div className="py-12 text-center rounded-3xl border border-dashed border-slate-300 dark:border-zinc-800">
              <Handshake className="h-8 w-8 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-sm font-bold text-slate-500">No pending warm intro approvals for you.</p>
            </div>
          )}

          {/* Connector Approvals */}
          {pendingAsConnector.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-indigo-500">Forwarding Requests (As Connector)</h3>
              <div className="grid gap-6 md:grid-cols-2">
                {pendingAsConnector.map((intro: any) => (
                  <div key={intro.id} className="rounded-3xl border border-border bg-card p-6 shadow-md space-y-4 relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar src={intro.requester?.avatar_url} name={intro.requester?.full_name} size="sm" />
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                        <Avatar src={intro.target?.avatar_url} name={intro.target?.full_name} size="sm" />
                      </div>
                      <span className="text-[10px] font-black uppercase text-amber-500">Opt-in Required</span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-zinc-300 font-semibold leading-relaxed">
                      <span className="font-extrabold text-slate-900 dark:text-white">{intro.requester?.full_name}</span> wants a warm intro to{" "}
                      <span className="font-extrabold text-slate-900 dark:text-white">{intro.target?.full_name}</span>:
                    </p>

                    <div className="text-xs text-slate-650 dark:text-zinc-400 bg-slate-50 dark:bg-background/80 p-3 rounded-xl border border-slate-100 dark:border-border/50 leading-relaxed italic font-semibold">
                      &ldquo;{intro.message}&rdquo;
                    </div>

                    {/* AI forward draft */}
                    {drafts[intro.id] || intro.metadata?.forwardableDraft ? (
                      <div className="space-y-2">
                        <span className="text-[10px] uppercase font-bold text-violet-500 flex items-center gap-1">
                          <Sparkles className="h-3 w-3 text-amber-500 animate-pulse" /> AI Forwardable Email Copy
                        </span>
                        <textarea
                          value={drafts[intro.id] || intro.metadata?.forwardableDraft}
                          onChange={(e) => setDrafts((prev) => ({ ...prev, [intro.id]: e.target.value }))}
                          rows={4}
                          className="w-full text-xs font-semibold p-3 border rounded-xl bg-white/50 dark:bg-white/5 resize-none leading-relaxed"
                        />
                      </div>
                    ) : (
                      <Button
                        onClick={() => handleDraftEmail(intro.id, intro.requester_id, intro.target_profile_id)}
                        disabled={isPending}
                        variant="outline"
                        size="sm"
                        className="w-full text-xs font-bold text-violet-500 border-violet-500/20 bg-violet-500/5 hover:bg-violet-500/10"
                      >
                        <Sparkles className="h-3.5 w-3.5 mr-1 text-amber-500" /> Draft Forwardable Email with AI
                      </Button>
                    )}

                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleStatusUpdate(intro.id, "connector_approved")}
                        disabled={isPending}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold h-9"
                      >
                        <Check className="h-4 w-4 mr-1" /> Approve &amp; Forward
                      </Button>
                      <Button
                        onClick={() => handleStatusUpdate(intro.id, "passed")}
                        disabled={isPending}
                        variant="ghost"
                        className="text-rose-500 hover:bg-rose-500/10 rounded-xl text-xs font-bold h-9"
                      >
                        <X className="h-4 w-4 mr-1" /> Pass
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Target Approvals */}
          {pendingAsTarget.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-violet-500">Incoming Requests (As Target)</h3>
              <div className="grid gap-6 md:grid-cols-2">
                {pendingAsTarget.map((intro: any) => (
                  <div key={intro.id} className="rounded-3xl border border-border bg-card p-6 shadow-md space-y-4 text-left">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar src={intro.requester?.avatar_url} name={intro.requester?.full_name} size="sm" />
                        <span className="text-[10px] text-muted-foreground font-semibold">brokered by</span>
                        <Avatar src={intro.connector?.avatar_url} name={intro.connector?.full_name} size="xs" />
                      </div>
                      <span className="text-[10px] font-black uppercase text-violet-500">Direct Connect</span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-zinc-300 font-semibold leading-relaxed">
                      <span className="font-extrabold text-slate-900 dark:text-white">{intro.connector?.full_name}</span> is requesting to connect you with <span className="font-extrabold text-slate-900 dark:text-white">{intro.requester?.full_name}</span>.
                    </p>

                    {intro.metadata?.forwardableDraft && (
                      <div className="space-y-1.5">
                        <span className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground flex items-center gap-1">
                          <FileText className="h-3 w-3" /> Forwarded Note
                        </span>
                        <div className="text-xs text-slate-650 dark:text-zinc-400 bg-slate-50 dark:bg-background/80 p-3 rounded-xl border border-slate-100 dark:border-border/50 leading-relaxed font-semibold">
                          {intro.metadata.forwardableDraft}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleStatusUpdate(intro.id, "connected")}
                        disabled={isPending}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold h-9"
                      >
                        <Check className="h-4 w-4 mr-1" /> Accept Connection
                      </Button>
                      <Button
                        onClick={() => handleStatusUpdate(intro.id, "declined")}
                        disabled={isPending}
                        variant="ghost"
                        className="text-rose-500 hover:bg-rose-500/10 rounded-xl text-xs font-bold h-9"
                      >
                        <X className="h-4 w-4 mr-1" /> Decline
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Requests Tab */}
      {activeTab === "requests" && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 premium-glass-card p-6 rounded-3xl border border-zinc-200/50 dark:border-white/5 bg-white/40 dark:bg-card/40">
            <h3 className="font-display text-lg font-black mb-4">Request Warm Intro</h3>
            <WarmIntroForm founders={founders} />
          </div>
          <div className="lg:col-span-7 space-y-4">
            {myRequests.map((intro: any) => (
              <div key={intro.id} className="rounded-2xl border border-slate-200/50 bg-white/40 p-5 shadow-sm backdrop-blur-xl dark:border-border/50 dark:bg-card/40 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-indigo-650 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md">
                    {intro.status}
                  </span>
                  <span className="text-[10px] text-slate-550">{new Date(intro.created_at).toLocaleDateString()}</span>
                </div>

                {/* Node Hop Visualizer */}
                <div className="flex items-center justify-between bg-slate-50/50 dark:bg-background/80 p-3.5 rounded-2xl border border-slate-100 dark:border-zinc-900 relative">
                  <div className="flex flex-col items-center gap-1 relative z-10">
                    <div className="h-9 w-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-black text-xs shadow-xs">
                      You
                    </div>
                    <span className="text-[8.5px] uppercase tracking-wider font-extrabold text-slate-550">Requester</span>
                  </div>

                  <div className="flex-1 px-1 flex flex-col items-center gap-1 justify-center relative">
                    <div className={`h-1.5 w-full rounded-full ${getHopColor(intro.status, 1)} transition-colors duration-500`} />
                    <span className="text-[8px] uppercase tracking-wider font-extrabold text-slate-550">Connector Ok</span>
                  </div>

                  <div className="flex flex-col items-center gap-1 relative z-10">
                    <div className="h-9 w-9 rounded-full bg-slate-100 border border-slate-200 dark:bg-zinc-900 dark:border-zinc-800 flex items-center justify-center font-black overflow-hidden">
                      {intro.connector?.avatar_url ? (
                        <img src={intro.connector.avatar_url} alt="Connector" className="h-full w-full object-cover" />
                      ) : (
                        <Handshake className="h-4.5 w-4.5 text-indigo-500" />
                      )}
                    </div>
                    <span className="text-[8.5px] uppercase tracking-wider font-extrabold text-slate-550 truncate max-w-[70px]">
                      {intro.connector?.full_name?.split(" ")[0] || "Connector"}
                    </span>
                  </div>

                  <div className="flex-1 px-1 flex flex-col items-center gap-1 justify-center relative">
                    <div className={`h-1.5 w-full rounded-full ${getHopColor(intro.status, 2)} transition-colors duration-500`} />
                    <span className="text-[8px] uppercase tracking-wider font-extrabold text-slate-550">Target Ok</span>
                  </div>

                  <div className="flex flex-col items-center gap-1 relative z-10">
                    <div className="h-9 w-9 rounded-full bg-slate-100 border border-slate-200 dark:bg-zinc-900 dark:border-zinc-800 flex items-center justify-center font-black overflow-hidden">
                      {intro.target?.avatar_url ? (
                        <img src={intro.target.avatar_url} alt="Target" className="h-full w-full object-cover" />
                      ) : (
                        <Target className="h-4.5 w-4.5 text-indigo-500" />
                      )}
                    </div>
                    <span className="text-[8.5px] uppercase tracking-wider font-extrabold text-slate-550 truncate max-w-[70px]">
                      {intro.target?.full_name?.split(" ")[0] || "Target"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <p className="text-[9px] uppercase tracking-wider font-black text-muted-foreground">Request Reason</p>
                  <p className="text-xs text-slate-650 dark:text-zinc-400 bg-slate-50 dark:bg-background/80 p-3 rounded-xl border border-slate-100 dark:border-border/50 leading-relaxed font-semibold">
                    {intro.message}
                  </p>
                </div>
              </div>
            ))}
            {myRequests.length === 0 && (
              <div className="py-8 text-center rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800">
                <p className="text-sm font-bold text-slate-500">No intro requests made yet.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Offer Intro Modal */}
      {offeringBounty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-3xl border border-white/20 dark:border-white/10 bg-white/95 dark:bg-card/80 p-6 shadow-2xl backdrop-blur-2xl text-left animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
              <h3 className="font-display text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Handshake className="h-5 w-5 text-indigo-500 animate-pulse" />
                Refer candidate for Bounty
              </h3>
              <button
                onClick={() => {
                  setOfferingBounty(null);
                  setReferralSuccess(false);
                  setReferralError(null);
                }}
                className="rounded-lg p-1 text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleReferralSubmit} className="space-y-4">
              <div>
                <p className="text-[10px] font-black uppercase text-muted-foreground dark:text-zinc-500 mb-1">Target Startup / Bounty Sponsor</p>
                <p className="text-sm font-bold text-slate-800 dark:text-zinc-200">
                  {offeringBounty.target_company} (Seeking {offeringBounty.target_role})
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                  <Target className="h-3 w-3 text-blue-500" /> Select Candidate to Introduce
                </label>
                <select
                  value={targetProfileId}
                  onChange={(e) => setTargetProfileId(e.target.value)}
                  className="flex h-11 w-full rounded-xl border border-border bg-white/50 dark:bg-card/50 px-3 py-2 text-xs font-semibold text-slate-850 dark:text-zinc-200 outline-none focus:border-blue-500/50"
                  required
                >
                  <option value="" className="dark:bg-zinc-950">Choose founder...</option>
                  {founders.map((f: any) => (
                    <option key={`cand-${f.id}`} value={f.id} className="dark:bg-zinc-950">
                      {f.full_name || `@${f.username}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                  <FileText className="h-3 w-3 text-violet-500" /> Connection Context / Referral Note
                </label>
                <textarea
                  value={connectorMsg}
                  onChange={(e) => setConnectorMsg(e.target.value)}
                  rows={4}
                  className="w-full rounded-xl border border-border bg-white/50 dark:bg-card/50 px-3 py-2.5 text-xs font-semibold text-slate-850 dark:text-zinc-200 outline-none focus:border-violet-500/50 resize-none leading-relaxed"
                  placeholder="Explain why this candidate is a stellar fit and what path you share with them..."
                  required
                />
              </div>

              {referralError && (
                <div className="rounded-xl border border-rose-250 bg-rose-50 dark:bg-rose-950/20 dark:border-rose-900/35 p-3 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-rose-800 dark:text-rose-300 font-semibold">{referralError}</p>
                </div>
              )}

              {referralSuccess && (
                <div className="rounded-xl border border-emerald-250 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-900/35 p-3 flex items-start gap-2">
                  <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">Referral request sent successfully!</p>
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-border pt-4 mt-2">
                <Button
                  type="button"
                  onClick={() => {
                    setOfferingBounty(null);
                    setReferralSuccess(false);
                    setReferralError(null);
                  }}
                  variant="outline"
                  className="rounded-xl h-10 font-bold"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md font-bold h-10 px-5"
                  disabled={isReferralPending}
                >
                  {isReferralPending ? "Submitting..." : "Submit Referral"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
