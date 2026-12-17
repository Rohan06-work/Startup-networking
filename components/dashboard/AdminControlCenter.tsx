"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils/helpers";
import { 
  toggleFeatureFlag, upsertFeatureFlag, setStartupPublished, setJobStatus, 
  reviewVerification, resolveModerationReport, setUserRole, 
  setUserBillingTier, setUserOpenToConnect 
} from "@/lib/actions/admin.actions";
import { toast } from "@/components/ui/use-toast";

interface AdminControlCenterProps {
  featureFlags: any[];
  pendingStartups: any[];
  draftJobs: any[];
  pendingVerification: any[];
  openReports: any[];
  recentUsers: any[];
}

export function AdminControlCenter({
  featureFlags = [],
  pendingStartups = [],
  draftJobs = [],
  pendingVerification = [],
  openReports = [],
  recentUsers = [],
}: AdminControlCenterProps) {
  const [isPending, startTransition] = useTransition();
  const [userSearch, setUserSearch] = useState("");
  const [newFlagKey, setNewFlagKey] = useState("");
  const [newFlagDesc, setNewFlagDesc] = useState("");

  const handleToggleFlag = (key: string, enabled: boolean) => {
    startTransition(async () => {
      const res = await toggleFeatureFlag(key, enabled);
      if (res.error) toast({ title: "Error", description: res.error, variant: "destructive" });
    });
  };

  const handleCreateFlag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFlagKey.trim()) return;
    startTransition(async () => {
      const res = await upsertFeatureFlag(newFlagKey, newFlagDesc, true);
      if (res.error) {
        toast({ title: "Could not register flag", description: res.error, variant: "destructive" });
      } else {
        setNewFlagKey("");
        setNewFlagDesc("");
        toast({ title: "Feature flag registered", description: res.data?.key });
      }
    });
  };

  const filteredUsers = recentUsers.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.full_name || "").toLowerCase().includes(q) ||
      (u.username || "").toLowerCase().includes(q) ||
      (u.role || "").toLowerCase().includes(q)
    );
  });

  const handlePublishStartup = (id: string, publish: boolean) => {
    startTransition(async () => {
      await setStartupPublished(id, publish);
    });
  };

  const handleSetJob = (id: string, status: "open" | "closed") => {
    startTransition(async () => {
      await setJobStatus(id, status);
    });
  };

  const handleVerification = (id: string, profileId: string, decision: "approved" | "rejected") => {
    startTransition(async () => {
      await reviewVerification(id, profileId, decision);
    });
  };

  const handleReport = (id: string, decision: "resolved" | "dismissed") => {
    startTransition(async () => {
      await resolveModerationReport(id, decision);
    });
  };

  return (
    <div className="space-y-8 text-left">
      
      {/* Feature Flags & Controls */}
      <section className="grid lg:grid-cols-3 gap-6">
        
        {/* Feature Flags */}
        <div className="lg:col-span-2 rounded-2xl border border-border/80 bg-card/85 p-6 space-y-5">
          <div>
            <h3 className="text-lg font-bold text-foreground">Master Capabilities Registry</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Register and toggle system-wide feature flags for current and upcoming releases.</p>
          </div>

          <form onSubmit={handleCreateFlag} className="grid gap-2.5 sm:grid-cols-[1fr_1.4fr_auto] rounded-xl border border-border/70 bg-background/60 p-3">
            <input
              type="text"
              value={newFlagKey}
              onChange={(e) => setNewFlagKey(e.target.value)}
              placeholder="flag_key (e.g. ai_deal_memo)"
              className="h-9 rounded-lg border border-border bg-background px-3 text-xs font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
            <input
              type="text"
              value={newFlagDesc}
              onChange={(e) => setNewFlagDesc(e.target.value)}
              placeholder="Description for upcoming feature..."
              className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
            <button
              type="submit"
              disabled={isPending || !newFlagKey.trim()}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-foreground text-background dark:bg-white dark:text-black px-3.5 text-xs font-semibold hover:opacity-90 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Flag
            </button>
          </form>

          <div className="space-y-2.5 max-h-[340px] overflow-y-auto custom-scrollbar pr-1">
            {featureFlags.map((flag) => (
              <div key={flag.key} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/50 p-3.5 transition-colors">
                <div className="max-w-[70%]">
                  <p className="text-xs font-bold text-foreground capitalize">{flag.key.replace(/_/g, " ")}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{flag.description || "No description provided."}</p>
                </div>
                <button 
                  type="button"
                  onClick={() => handleToggleFlag(flag.key, !flag.enabled)}
                  disabled={isPending}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-50 ${
                    flag.enabled 
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm" 
                      : "border border-border bg-background text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {flag.enabled ? "Active" : "Disabled"}
                </button>
              </div>
            ))}
            {featureFlags.length === 0 && (
              <p className="text-xs text-muted-foreground">No feature flags registered in database.</p>
            )}
          </div>
        </div>

        {/* User Controls Panel */}
        <div className="rounded-2xl border border-border/80 bg-card/85 p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-foreground">User Directory</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Search members and adjust roles, plans, and visibility.</p>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search name, @username, role..."
              className="h-9 w-full rounded-xl border border-border bg-background pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>
          <div className="space-y-3 max-h-[340px] overflow-y-auto custom-scrollbar pr-1">
            {filteredUsers.map((item) => (
              <div key={item.id} className="rounded-xl border border-border/60 bg-background/50 p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">{item.full_name || item.username}</p>
                    <p className="text-[10px] text-muted-foreground truncate">@{item.username} · {item.role}</p>
                  </div>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider shrink-0 ${
                    item.billing_tier === "recruiter"
                      ? "bg-purple-500/10 border border-purple-500/20 text-purple-500"
                      : item.billing_tier === "founder"
                      ? "bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400"
                      : "bg-muted border border-border text-muted-foreground"
                  }`}>
                    {item.billing_tier || "builder"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {(["founder", "candidate", "investor"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      disabled={isPending || item.role === r}
                      onClick={() => startTransition(async () => { await setUserRole(item.id, r); })}
                      className={`rounded border text-[9px] px-2 py-1 font-bold capitalize ${
                        item.role === r
                          ? "border-primary/40 bg-primary/10 text-primary"
                          : "bg-card/80 border-border hover:bg-muted text-muted-foreground"
                      }`}
                    >
                      {r === "candidate" ? "Builder" : r}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => startTransition(async () => {
                      const nextTier = item.billing_tier === "builder" ? "founder" : item.billing_tier === "founder" ? "recruiter" : "builder";
                      await setUserBillingTier(item.id, nextTier);
                    })}
                    className="rounded border border-border bg-card/80 hover:bg-muted text-[9px] px-2 py-1 font-bold text-foreground"
                    title="Cycle billing tier"
                  >
                    Tier
                  </button>
                  <button 
                    type="button"
                    onClick={() => startTransition(async () => { await setUserOpenToConnect(item.id, !item.open_to_connect); })}
                    className="rounded bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 text-[9px] px-2 py-1 font-bold ml-auto"
                  >
                    {item.open_to_connect ? "Pause" : "Connect"}
                  </button>
                </div>
              </div>
            ))}
            {filteredUsers.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-4">No matching users.</p>
            )}
          </div>
        </div>

      </section>

      {/* Verification Reviews & Moderation Reports */}
      <section className="grid lg:grid-cols-2 gap-6">
        
        {/* Verification Reviews */}
        <div className="rounded-2xl border border-border/80 bg-card/85 p-6">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-foreground">Verification Review Queue</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Approve or reject trusted badges for founders and investors.</p>
          </div>
          <div className="space-y-3">
            {pendingVerification.length === 0 && (
              <p className="rounded-xl border border-border/60 bg-background/50 p-4 text-xs text-muted-foreground">No pending verification requests.</p>
            )}
            {pendingVerification.map((review) => (
              <div key={review.id} className="rounded-xl border border-border/60 bg-background/50 p-4 space-y-3">
                <div>
                  <p className="text-xs font-bold text-foreground">
                    {review.profile?.full_name || review.profile?.username || review.profile_id}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Score: {review.evidence?.score ?? 0} • {(review.evidence?.signals || []).join(", ")}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleVerification(review.id, review.profile_id, "approved")}
                    disabled={isPending}
                    className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-[10px] font-black text-white cursor-pointer disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button 
                    onClick={() => handleVerification(review.id, review.profile_id, "rejected")}
                    disabled={isPending}
                    className="rounded-lg border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 px-4 py-2 text-[10px] font-black text-red-400 cursor-pointer disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Content Moderation Reports */}
        <div className="rounded-2xl border border-border/80 bg-card/85 p-6">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-foreground">Trust & Safety Reports</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Review user moderation and spam flags.</p>
          </div>
          <div className="space-y-3">
            {openReports.length === 0 && (
              <p className="rounded-xl border border-border/60 bg-background/50 p-4 text-xs text-muted-foreground">No active trust reports.</p>
            )}
            {openReports.map((report) => (
              <div key={report.id} className="rounded-xl border border-border/60 bg-background/50 p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-bold text-foreground capitalize">
                      {report.reason} · {report.target_type}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Reported by @{report.reporter?.username}
                    </p>
                  </div>
                  <span className="text-[9px] text-muted-foreground">{formatRelativeTime(report.created_at)}</span>
                </div>
                <p className="text-[11px] text-muted-foreground bg-background/50 p-2 rounded border border-border/40 font-mono">
                  {report.details || "No additional comments."}
                </p>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleReport(report.id, "resolved")}
                    disabled={isPending}
                    className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-[10px] font-black text-white cursor-pointer disabled:opacity-50"
                  >
                    Resolve / Delete Content
                  </button>
                  <button 
                    onClick={() => handleReport(report.id, "dismissed")}
                    disabled={isPending}
                    className="rounded-lg border border-border bg-card/50 hover:bg-muted px-4 py-2 text-[10px] font-black text-muted-foreground cursor-pointer disabled:opacity-50"
                  >
                    Dismiss Flag
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* Startup Reviews & Job Post Reviews */}
      <section className="grid lg:grid-cols-2 gap-6">
        
        {/* Startup Queue */}
        <div className="rounded-2xl border border-border/80 bg-card/85 p-6">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-foreground">Startup Review Queue</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Approve new startup listings to be published on the platform.</p>
          </div>
          <div className="space-y-3">
            {pendingStartups.length === 0 && (
              <p className="rounded-xl border border-border/60 bg-background/50 p-4 text-xs text-muted-foreground">No startups awaiting review.</p>
            )}
            {pendingStartups.map((item) => (
              <div key={item.id} className="rounded-xl border border-border/60 bg-background/50 p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-foreground">{item.name}</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5">{formatRelativeTime(item.created_at)}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button 
                    onClick={() => handlePublishStartup(item.id, true)}
                    disabled={isPending}
                    className="rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-[10px] font-black text-white cursor-pointer"
                  >
                    Publish
                  </button>
                  <Link 
                    href={`/dashboard/startups/${item.id}`}
                    className="rounded-lg border border-border bg-card/65 px-3 py-1.5 text-[10px] font-black hover:bg-muted"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Job Post Queue */}
        <div className="rounded-2xl border border-border/80 bg-card/85 p-6">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-foreground">Job Review Queue</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Audit and list job draft requests from startups.</p>
          </div>
          <div className="space-y-3">
            {draftJobs.length === 0 && (
              <p className="rounded-xl border border-border/60 bg-background/50 p-4 text-xs text-muted-foreground">No draft jobs pending review.</p>
            )}
            {draftJobs.map((item) => (
              <div key={item.id} className="rounded-xl border border-border/60 bg-background/50 p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-foreground">{item.title}</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5">{formatRelativeTime(item.created_at)}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button 
                    onClick={() => handleSetJob(item.id, "open")}
                    disabled={isPending}
                    className="rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-[10px] font-black text-white cursor-pointer"
                  >
                    Open Listing
                  </button>
                  <button 
                    onClick={() => handleSetJob(item.id, "closed")}
                    disabled={isPending}
                    className="rounded-lg border border-border bg-card/65 px-3 py-1.5 text-[10px] font-black text-muted-foreground hover:bg-muted cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>

    </div>
  );
}
