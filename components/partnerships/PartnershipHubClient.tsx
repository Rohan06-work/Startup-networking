"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Handshake, Sparkles, Building2, CheckCircle2, Clock, XCircle, ArrowUpRight, MessageSquare, ChevronRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/Avatar";
import { updatePartnershipStatus } from "@/lib/actions/partnership.actions";
import type { PartnershipRecord, PartnershipStatus } from "@/types/partnership.types";
import { cn } from "@/lib/utils/helpers";

interface PartnershipHubClientProps {
  initialInbound: PartnershipRecord[];
  initialOutbound: PartnershipRecord[];
  allStartups?: Array<{
    id: string;
    name: string;
    slug: string;
    tagline?: string | null;
    logo_url?: string | null;
  }>;
}

const COLLAB_COLORS: Record<string, { label: string; color: string }> = {
  integration: { label: "API & Tech Integration", color: "bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/60" },
  co_marketing: { label: "Co-Marketing & Launch", color: "bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60" },
  pilot: { label: "Enterprise Pilot", color: "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60" },
  perks: { label: "Member Perks Exchange", color: "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/60" },
  referral: { label: "Customer Referral", color: "bg-cyan-100 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800/60" },
};

export function PartnershipHubClient({
  initialInbound,
  initialOutbound,
  allStartups = [],
}: PartnershipHubClientProps) {
  const [activeTab, setActiveTab] = useState<"inbound" | "outbound" | "discover">("inbound");
  const [inbound, setInbound] = useState<PartnershipRecord[]>(initialInbound);
  const [outbound, setOutbound] = useState<PartnershipRecord[]>(initialOutbound);
  const [isPending, startTransition] = useTransition();

  const handleStatusChange = (partnershipId: string, status: PartnershipStatus) => {
    startTransition(async () => {
      const res = await updatePartnershipStatus(partnershipId, status);
      if (res.error) {
        alert(res.error);
      } else {
        setInbound((prev) =>
          prev.map((item) => (item.id === partnershipId ? { ...item, status } : item))
        );
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Tab navigation */}
      <div className="flex items-center gap-2 p-1.5 bg-muted/60 rounded-2xl border border-border/80 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("inbound")}
          className={cn(
            "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
            activeTab === "inbound"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <span>Inbound Deals</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
            {inbound.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("outbound")}
          className={cn(
            "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
            activeTab === "outbound"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <span>Sent Proposals</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-muted text-muted-foreground">
            {outbound.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("discover")}
          className={cn(
            "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5",
            activeTab === "discover"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="h-3.5 w-3.5 text-blue-500" />
          <span>Synergy Matches</span>
        </button>
      </div>

      {/* Tab Content: Inbound */}
      {activeTab === "inbound" && (
        <div className="space-y-4">
          {inbound.length === 0 ? (
            <div className="p-12 text-center rounded-3xl border border-dashed border-border bg-card/40 backdrop-blur-sm">
              <Handshake className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
              <h3 className="font-bold text-foreground text-base">No inbound partnership proposals yet</h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
                When other verified startups want to integrate, co-market, or cross-promote with your company, their deal proposals will appear here.
              </p>
            </div>
          ) : (
            inbound.map((deal) => {
              const collabMeta = COLLAB_COLORS[deal.collaboration_type] || COLLAB_COLORS.integration;
              return (
                <div
                  key={deal.id}
                  className="p-6 rounded-3xl bg-card border border-border shadow-sm space-y-4 transition-all hover:border-blue-500/40"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={deal.initiator_startup?.logo_url || undefined}
                        name={deal.initiator_startup?.name || "Startup"}
                        size="md"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-foreground text-base">
                            {deal.initiator_startup?.name || "Partner Startup"}
                          </h4>
                          <span className={cn("px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border", collabMeta.color)}>
                            {collabMeta.label}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Proposed by {deal.initiator_profile?.full_name || "Founder"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-black">
                        {deal.synergy_score}% Synergy
                      </div>
                      <span
                        className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-bold uppercase",
                          deal.status === "accepted"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                            : deal.status === "declined"
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                        )}
                      >
                        {deal.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-bold text-foreground text-sm">{deal.title}</h5>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed whitespace-pre-line">
                      {deal.pitch}
                    </p>
                    {deal.proposed_terms && (
                      <div className="mt-3 p-3 rounded-xl bg-muted/50 border border-border/70 text-xs text-muted-foreground">
                        <strong className="text-foreground">Proposed Terms:</strong> {deal.proposed_terms}
                      </div>
                    )}
                  </div>

                  {deal.status === "pending" && (
                    <div className="flex items-center gap-2 pt-2 border-t border-border/60">
                      <Button
                        size="sm"
                        disabled={isPending}
                        onClick={() => handleStatusChange(deal.id, "accepted")}
                        className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Accept Partnership</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() => handleStatusChange(deal.id, "in_discussion")}
                        className="rounded-xl font-bold text-xs flex items-center gap-1.5"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Discuss Terms</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={isPending}
                        onClick={() => handleStatusChange(deal.id, "declined")}
                        className="rounded-xl text-muted-foreground hover:text-rose-600 font-bold text-xs"
                      >
                        Decline
                      </Button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab Content: Outbound */}
      {activeTab === "outbound" && (
        <div className="space-y-4">
          {outbound.length === 0 ? (
            <div className="p-12 text-center rounded-3xl border border-dashed border-border bg-card/40 backdrop-blur-sm">
              <Building2 className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
              <h3 className="font-bold text-foreground text-base">No sent partnership proposals yet</h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
                Explore the startup directory and propose collaborative integrations, APIs, or joint pilot programs.
              </p>
              <Link href="/dashboard/startups" className="inline-block mt-4">
                <Button size="sm" className="rounded-xl font-bold">
                  Browse Startups
                </Button>
              </Link>
            </div>
          ) : (
            outbound.map((deal) => {
              const collabMeta = COLLAB_COLORS[deal.collaboration_type] || COLLAB_COLORS.integration;
              return (
                <div
                  key={deal.id}
                  className="p-6 rounded-3xl bg-card border border-border shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={deal.partner_startup?.logo_url || undefined}
                        name={deal.partner_startup?.name || "Partner"}
                        size="md"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-foreground text-base">
                            Target: {deal.partner_startup?.name || "Partner Startup"}
                          </h4>
                          <span className={cn("px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border", collabMeta.color)}>
                            {collabMeta.label}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {deal.title}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-bold uppercase",
                          deal.status === "accepted"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                            : deal.status === "declined"
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                        )}
                      >
                        {deal.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                    {deal.pitch}
                  </p>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab Content: Discover Synergy Matches */}
      {activeTab === "discover" && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-transparent border border-blue-500/20 backdrop-blur-md">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1">
              <Sparkles className="h-4 w-4" />
              <span>Algorithmic Dealflow</span>
            </div>
            <h3 className="text-lg font-black text-foreground">
              Recommended Synergy Partners
            </h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-xl">
              Calculated based on complementary tech stacks, ICP customer overlap, and non-competing market verticals.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {allStartups.length === 0 ? (
              <div className="md:col-span-2 p-10 rounded-2xl border border-dashed border-border text-center bg-card/40">
                <p className="text-sm font-bold text-foreground">No registered startups available for partnership discovery yet.</p>
                <p className="text-xs text-muted-foreground mt-1">Published startups from real registered founders will appear here automatically.</p>
              </div>
            ) : allStartups.map((st) => (
              <div
                key={st.id}
                className="p-5 rounded-2xl bg-card border border-border/80 flex items-start justify-between gap-4 hover:border-blue-500/30 transition-all"
              >
                <div className="flex items-start gap-3">
                  <Avatar src={st.logo_url || undefined} name={st.name} size="md" />
                  <div>
                    <h4 className="font-bold text-sm text-foreground">{st.name}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                      {st.tagline || "Registered venture on StartupSync"}
                    </p>
                  </div>
                </div>

                <Link href={`/startups/${st.slug || st.id}`}>
                  <Button size="sm" variant="outline" className="rounded-xl text-xs font-bold shrink-0">
                    <span>View Venture</span>
                    <ChevronRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
