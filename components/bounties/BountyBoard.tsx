"use client";

import React, { useState, useTransition } from "react";
import { Handshake, Target, ArrowRight, Sparkles, UserPlus, Gift, AlertCircle, FileText, Check, X, ShieldAlert } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { WarmIntroForm } from "@/app/(dashboard)/dashboard/warm-intros/warm-intro-form";
import { draftForwardableEmail, updateIntroStatus } from "@/lib/actions/warm-intros.actions";
import { cn } from "@/lib/utils/helpers";

export function BountyBoard({ founders, intros, bounties, currentUserId }: any) {
  const [activeTab, setActiveTab] = useState<"bounties" | "approvals" | "requests">("bounties");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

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
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-zinc-900/40"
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
            <div key={bounty.id} className="group rounded-3xl border border-white/50 bg-white/40 p-6 shadow-md backdrop-blur-2xl transition-all hover:-translate-y-1 hover:shadow-xl dark:border-zinc-800/50 dark:bg-zinc-900/40">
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
                {bounty.bounty_amount && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400">
                    <Gift className="h-3 w-3" /> {bounty.bounty_amount}
                  </span>
                )}
              </div>
              <div className="space-y-3 mb-5">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">Target Profile</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-zinc-200">{bounty.target_role} {bounty.target_company && `at ${bounty.target_company}`}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">Context</p>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-3">{bounty.description}</p>
                </div>
              </div>
              <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md font-bold h-10">
                <Handshake className="h-4 w-4 mr-2" /> Offer Intro
              </Button>
            </div>
          ))}
          {bounties.length === 0 && (
            <div className="col-span-full py-12 text-center rounded-3xl border border-dashed border-slate-300 dark:border-zinc-800">
              <Target className="h-8 w-8 text-slate-400 mx-auto mb-3 opacity-50" />
              <p className="text-sm font-bold text-slate-500">No active bounties right now.</p>
            </div>
          )}
        </div>
      )}

      {/* Approvals Tab */}
      {activeTab === "approvals" && (
        <div className="space-y-6">
          {pendingAsConnector.length === 0 && pendingAsTarget.length === 0 && (
            <div className="py-12 text-center rounded-3xl border border-dashed border-slate-300 dark:border-zinc-800">
              <Handshake className="h-8 w-8 text-slate-400 mx-auto mb-3 opacity-50" />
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

                    <div className="text-xs text-slate-600 dark:text-zinc-400 bg-slate-50 dark:bg-zinc-950/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/50 leading-relaxed italic">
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
                        <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1">
                          <FileText className="h-3 w-3" /> Forwarded Note
                        </span>
                        <div className="text-xs text-slate-600 dark:text-zinc-400 bg-slate-50 dark:bg-zinc-950/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/50 leading-relaxed font-semibold">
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
          <div className="lg:col-span-5 premium-glass-card p-6 rounded-3xl border border-zinc-200/50 dark:border-white/5 bg-white/40 dark:bg-zinc-900/40">
            <h3 className="font-display text-lg font-black mb-4">Request Warm Intro</h3>
            <WarmIntroForm founders={founders} />
          </div>
          <div className="lg:col-span-7 space-y-4">
            {myRequests.map((intro: any) => (
              <div key={intro.id} className="rounded-2xl border border-slate-200/50 bg-white/40 p-5 shadow-sm backdrop-blur-xl dark:border-zinc-800/50 dark:bg-zinc-900/40 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md">
                    {intro.status}
                  </span>
                  <span className="text-[10px] text-slate-500">{new Date(intro.created_at).toLocaleDateString()}</span>
                </div>

                {/* Node Hop Visualizer */}
                <div className="flex items-center justify-between bg-slate-50/50 dark:bg-zinc-950/20 p-3.5 rounded-2xl border border-slate-100 dark:border-zinc-900 relative">
                  <div className="flex flex-col items-center gap-1 relative z-10">
                    <div className="h-9 w-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-black text-xs">
                      You
                    </div>
                    <span className="text-[8.5px] uppercase tracking-wider font-extrabold text-slate-500">Requester</span>
                  </div>

                  <div className="flex-1 px-1 flex flex-col items-center gap-1 justify-center relative">
                    <div className={`h-1.5 w-full rounded-full ${getHopColor(intro.status, 1)} transition-colors duration-500`} />
                    <span className="text-[8px] uppercase tracking-wider font-extrabold text-slate-500">Connector Ok</span>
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
                  <p className="text-[9px] uppercase tracking-wider font-black text-slate-400">Request Reason</p>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 bg-slate-50 dark:bg-zinc-950/30 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/50 leading-relaxed">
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
    </div>
  );
}
