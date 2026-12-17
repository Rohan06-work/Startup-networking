"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Briefcase,
  Building2,
  Coins,
  Handshake,
  Search,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import {
  setBountyStatus,
  setCofounderTrialStatus,
  setJobStatus,
  setPartnershipStatus,
  setStartupPublished,
} from "@/lib/actions/admin.actions";
import { cn, formatRelativeTime } from "@/lib/utils/helpers";
import { toast } from "@/components/ui/use-toast";

type SubView = "startups" | "jobs" | "bounties" | "partnerships" | "trials";

interface AdminEcosystemManagerProps {
  startups: any[];
  jobs: any[];
  bounties: any[];
  partnerships: any[];
  trials: any[];
}

export function AdminEcosystemManager({
  startups,
  jobs,
  bounties,
  partnerships,
  trials,
}: AdminEcosystemManagerProps) {
  const [subView, setSubView] = useState<SubView>("startups");
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();

  const q = search.trim().toLowerCase();

  const tabs: Array<{ id: SubView; label: string; count: number; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "startups", label: "Startups", count: startups.length, icon: Building2 },
    { id: "jobs", label: "Jobs", count: jobs.length, icon: Briefcase },
    { id: "bounties", label: "Bounties & Challenges", count: bounties.length, icon: Coins },
    { id: "partnerships", label: "Partnerships", count: partnerships.length, icon: Handshake },
    { id: "trials", label: "Co-founder Trials", count: trials.length, icon: ShieldCheck },
  ];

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

  const filteredStartups = startups.filter(
    (s) => !q || (s.name || "").toLowerCase().includes(q) || (s.industry || "").toLowerCase().includes(q),
  );
  const filteredJobs = jobs.filter(
    (j) => !q || (j.title || "").toLowerCase().includes(q) || (j.startup?.name || "").toLowerCase().includes(q),
  );
  const filteredBounties = bounties.filter(
    (b) => !q || (b.title || "").toLowerCase().includes(q) || (b.startup?.name || "").toLowerCase().includes(q),
  );
  const filteredPartnerships = partnerships.filter(
    (p) =>
      !q ||
      (p.title || "").toLowerCase().includes(q) ||
      (p.initiator_startup?.name || "").toLowerCase().includes(q) ||
      (p.partner_startup?.name || "").toLowerCase().includes(q),
  );
  const filteredTrials = trials.filter(
    (t) => !q || (t.project_name || "").toLowerCase().includes(q),
  );

  return (
    <div className="space-y-6 text-left">
      {/* Sub-navigation + search bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = subView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubView(tab.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors",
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

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Filter ${subView}...`}
            className="h-9 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
          />
        </div>
      </div>

      {/* Startups Panel */}
      {subView === "startups" && (
        <section className="rounded-2xl border border-border/80 bg-card p-6 space-y-3">
          {filteredStartups.length === 0 ? (
            <EmptyMessage text="No startups match your filter." />
          ) : (
            filteredStartups.map((s) => (
              <div
                key={s.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-foreground">{s.name}</span>
                    <StatusPill
                      label={s.is_published ? "Published" : "Draft"}
                      tone={s.is_published ? "emerald" : "amber"}
                    />
                    {s.stage && <StatusPill label={s.stage} tone="slate" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {s.industry || "General"} · Added {formatRelativeTime(s.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/dashboard/startups/${s.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                  >
                    Inspect <ExternalLink className="h-3 w-3" />
                  </Link>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      runAction(s.is_published ? "Startup unpublished" : "Startup published", () =>
                        setStartupPublished(s.id, !s.is_published),
                      )
                    }
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50",
                      s.is_published
                        ? "border border-border bg-background text-muted-foreground hover:text-foreground"
                        : "bg-blue-600 text-white hover:bg-blue-700",
                    )}
                  >
                    {s.is_published ? "Unpublish" : "Publish"}
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Jobs Panel */}
      {subView === "jobs" && (
        <section className="rounded-2xl border border-border/80 bg-card p-6 space-y-3">
          {filteredJobs.length === 0 ? (
            <EmptyMessage text="No jobs match your filter." />
          ) : (
            filteredJobs.map((j) => (
              <div
                key={j.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-foreground">{j.title}</span>
                    <StatusPill
                      label={j.status}
                      tone={j.status === "open" ? "emerald" : j.status === "draft" ? "amber" : "slate"}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {j.startup?.name || "Startup"} · {formatRelativeTime(j.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {(["open", "draft", "closed"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={isPending || j.status === status}
                      onClick={() => runAction(`Job set to ${status}`, () => setJobStatus(j.id, status))}
                      className={cn(
                        "rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize transition-colors",
                        j.status === status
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

      {/* Bounties & Challenges Panel */}
      {subView === "bounties" && (
        <section className="rounded-2xl border border-border/80 bg-card p-6 space-y-3">
          {filteredBounties.length === 0 ? (
            <EmptyMessage text="No bounties or challenges found." />
          ) : (
            filteredBounties.map((b) => (
              <div
                key={b.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-foreground">{b.title}</span>
                    <StatusPill
                      label={b.status}
                      tone={b.status === "open" ? "emerald" : b.status === "completed" ? "blue" : "slate"}
                    />
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      ${b.reward_amount || 0} {b.reward_currency || "USD"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {b.startup?.name || "Startup"} · Track: {b.track || "General"}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {(["open", "completed", "closed"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={isPending || b.status === status}
                      onClick={() => runAction(`Bounty marked ${status}`, () => setBountyStatus(b.id, status))}
                      className={cn(
                        "rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize transition-colors",
                        b.status === status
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

      {/* Startup Partnerships Panel */}
      {subView === "partnerships" && (
        <section className="rounded-2xl border border-border/80 bg-card p-6 space-y-3">
          {filteredPartnerships.length === 0 ? (
            <EmptyMessage text="No startup-to-startup partnerships recorded yet." />
          ) : (
            filteredPartnerships.map((p) => (
              <div
                key={p.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-foreground">{p.title}</span>
                    <StatusPill
                      label={p.status}
                      tone={p.status === "accepted" || p.status === "completed" ? "emerald" : p.status === "declined" ? "slate" : "amber"}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {p.initiator_startup?.name || "Venture A"} &rarr; {p.partner_startup?.name || "Venture B"} · {p.collaboration_type}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {(["pending", "in_discussion", "accepted", "completed", "declined"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={isPending || p.status === status}
                      onClick={() =>
                        runAction(`Partnership updated to ${status}`, () => setPartnershipStatus(p.id, status))
                      }
                      className={cn(
                        "rounded-lg px-2.5 py-1.5 text-[11px] font-semibold capitalize transition-colors",
                        p.status === status
                          ? "bg-foreground text-background dark:bg-white dark:text-black"
                          : "border border-border bg-card text-muted-foreground hover:bg-muted",
                      )}
                    >
                      {status.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Co-founder Trials Panel */}
      {subView === "trials" && (
        <section className="rounded-2xl border border-border/80 bg-card p-6 space-y-3">
          {filteredTrials.length === 0 ? (
            <EmptyMessage text="No co-founder trial sandboxes active yet." />
          ) : (
            filteredTrials.map((t) => (
              <div
                key={t.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-foreground">{t.project_name}</span>
                    <StatusPill
                      label={t.status || "active"}
                      tone={t.status === "completed" ? "emerald" : t.status === "cancelled" ? "slate" : "blue"}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-xl">
                    {t.project_description || "30-day co-founder trial workspace"}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {(["active", "completed", "cancelled"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={isPending || t.status === status}
                      onClick={() =>
                        runAction(`Trial marked ${status}`, () => setCofounderTrialStatus(t.id, status))
                      }
                      className={cn(
                        "rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize transition-colors",
                        t.status === status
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
    </div>
  );
}

function StatusPill({ label, tone }: { label: string; tone: "emerald" | "amber" | "blue" | "slate" }) {
  return (
    <span
      className={cn(
        "rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize",
        tone === "emerald" && "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        tone === "amber" && "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400",
        tone === "blue" && "border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-400",
        tone === "slate" && "border-border bg-muted text-muted-foreground",
      )}
    >
      {label}
    </span>
  );
}

function EmptyMessage({ text }: { text: string }) {
  return (
    <p className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
      {text}
    </p>
  );
}
