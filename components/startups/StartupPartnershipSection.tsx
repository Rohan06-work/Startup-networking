"use client";

import { useState } from "react";
import { Handshake, ArrowUpRight, CheckCircle2, Clock, Sparkles, Layers, Share2, Zap, Gift } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StartupPartnershipModal } from "./StartupPartnershipModal";
import type { PartnershipRecord, CollaborationType } from "@/types/partnership.types";
import { updatePartnershipStatus } from "@/lib/actions/partnership.actions";

interface StartupPartnershipSectionProps {
  startupId: string;
  startupName: string;
  isOwner: boolean;
  myStartups: Array<{ id: string; name: string; slug?: string }>;
  initialPartnerships?: PartnershipRecord[];
}

const COLLAB_ICONS: Record<CollaborationType, any> = {
  integration: Layers,
  co_marketing: Share2,
  pilot: Zap,
  perks: Gift,
  referral: ArrowUpRight,
};

export function StartupPartnershipSection({
  startupId,
  startupName,
  isOwner,
  myStartups,
  initialPartnerships = [],
}: StartupPartnershipSectionProps) {
  const [partnerships, setPartnerships] = useState<PartnershipRecord[]>(initialPartnerships);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (id: string, newStatus: any) => {
    setUpdatingId(id);
    const res = await updatePartnershipStatus(id, newStatus);
    setUpdatingId(null);
    if (res.success) {
      setPartnerships((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Handshake className="h-5 w-5 text-blue-500" />
              Startup Network & Partnerships
            </h3>
            <Badge variant="outline" className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20">
              {partnerships.length} Active / Proposed
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            B2B integrations, co-marketing launch sprints, and pilot partner exchanges with {startupName}.
          </p>
        </div>

        {!isOwner && (
          <StartupPartnershipModal
            targetStartupId={startupId}
            targetStartupName={startupName}
            myStartups={myStartups}
          />
        )}
      </div>

      {/* List of Partnerships */}
      {partnerships.length === 0 ? (
        <Card className="rounded-2xl border-dashed border-border/80 bg-card/40 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500 mb-3">
            <Handshake className="h-6 w-6" />
          </div>
          <h4 className="text-sm font-bold text-foreground">No Partnerships Proposed Yet</h4>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            {isOwner
              ? "Other startups on the network can discover your tech stack and propose cross-promotions or API integrations."
              : `Be the first startup to form a strategic partnership with ${startupName}!`}
          </p>
          {!isOwner && (
            <div className="mt-4">
              <StartupPartnershipModal
                targetStartupId={startupId}
                targetStartupName={startupName}
                myStartups={myStartups}
              />
            </div>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {partnerships.map((p) => {
            const Icon = COLLAB_ICONS[p.collaboration_type] || Handshake;
            const isInitiator = p.initiator_startup_id === startupId;
            const otherStartup = isInitiator ? p.partner_startup : p.initiator_startup;

            return (
              <Card
                key={p.id}
                className="rounded-2xl border-border/80 bg-card/60 backdrop-blur-md p-5 transition-all hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-500/5"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500 border border-blue-500/20">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-foreground line-clamp-1">
                        {p.title}
                      </div>
                      <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                        with <span className="font-semibold text-foreground">{otherStartup?.name || "Partner Startup"}</span>
                      </div>
                    </div>
                  </div>

                  <Badge
                    variant="outline"
                    className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 ${
                      p.status === "accepted"
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        : p.status === "in_discussion"
                        ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                        : p.status === "completed"
                        ? "bg-purple-500/10 text-purple-600 border-purple-500/20"
                        : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                    }`}
                  >
                    {p.status.replace("_", " ")}
                  </Badge>
                </div>

                <p className="text-xs text-muted-foreground line-clamp-3 mb-3 leading-relaxed">
                  {p.pitch}
                </p>

                {p.proposed_terms && (
                  <div className="p-2.5 rounded-xl bg-muted/40 text-[11px] text-muted-foreground mb-3 border border-border/50">
                    <span className="font-semibold text-foreground">Terms: </span>
                    {p.proposed_terms}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-border/50 text-[11px]">
                  <div className="flex items-center gap-1.5 text-blue-500 font-semibold">
                    <Sparkles className="h-3 w-3" />
                    <span>{p.synergy_score}% Synergy</span>
                  </div>

                  {isOwner && p.status === "pending" && !isInitiator && (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={updatingId === p.id}
                        onClick={() => handleStatusChange(p.id, "declined")}
                        className="h-7 px-2.5 text-[11px] rounded-lg"
                      >
                        Decline
                      </Button>
                      <Button
                        size="sm"
                        disabled={updatingId === p.id}
                        onClick={() => handleStatusChange(p.id, "accepted")}
                        className="h-7 px-3 text-[11px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                      >
                        Accept
                      </Button>
                    </div>
                  )}

                  {isOwner && p.status === "accepted" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={updatingId === p.id}
                      onClick={() => handleStatusChange(p.id, "completed")}
                      className="h-7 px-3 text-[11px] rounded-lg border-purple-500/30 text-purple-500 hover:bg-purple-500/10"
                    >
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Mark Completed
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
