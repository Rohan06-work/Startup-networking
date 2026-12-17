"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Handshake, Sparkles, CheckCircle2, ArrowRight, Zap, Gift, Share2, Layers } from "lucide-react";
import { proposePartnership } from "@/lib/actions/partnership.actions";
import type { CollaborationType } from "@/types/partnership.types";

interface MyStartup {
  id: string;
  name: string;
  slug?: string;
  logo_url?: string | null;
}

interface StartupPartnershipModalProps {
  targetStartupId: string;
  targetStartupName: string;
  myStartups: MyStartup[];
  trigger?: React.ReactNode;
}

const COLLAB_TYPES: Array<{
  id: CollaborationType;
  title: string;
  description: string;
  icon: any;
  color: string;
}> = [
  {
    id: "integration",
    title: "Product / API Integration",
    description: "Connect APIs or SDKs to give users a unified developer experience.",
    icon: Layers,
    color: "from-blue-500/20 to-indigo-500/20 border-blue-500/30 text-blue-500",
  },
  {
    id: "co_marketing",
    title: "Co-Marketing & Launch Blitz",
    description: "Co-host demo webinars, launch simultaneously, and cross-promote on X/LinkedIn.",
    icon: Share2,
    color: "from-purple-500/20 to-pink-500/20 border-purple-500/30 text-purple-500",
  },
  {
    id: "pilot",
    title: "Pilot / Design Partner Exchange",
    description: "Exchange free product usage for weekly structured feedback and case studies.",
    icon: Zap,
    color: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-500",
  },
  {
    id: "perks",
    title: "Perks & Credit Exchange",
    description: "Offer special credits, extended free tiers, or discounts to each other's customers.",
    icon: Gift,
    color: "from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-500",
  },
];

export function StartupPartnershipModal({
  targetStartupId,
  targetStartupName,
  myStartups,
  trigger,
}: StartupPartnershipModalProps) {
  const [open, setOpen] = useState(false);
  const [selectedMyStartupId, setSelectedMyStartupId] = useState(myStartups[0]?.id || "");
  const [collabType, setCollabType] = useState<CollaborationType>("integration");
  const [title, setTitle] = useState("");
  const [pitch, setPitch] = useState("");
  const [terms, setTerms] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMyStartupId) {
      setError("Please select which startup you represent.");
      return;
    }
    if (!title.trim() || !pitch.trim()) {
      setError("Please fill out the collaboration title and proposal.");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await proposePartnership({
      initiatorStartupId: selectedMyStartupId,
      partnerStartupId: targetStartupId,
      collaborationType: collabType,
      title: title.trim(),
      pitch: pitch.trim(),
      proposedTerms: terms.trim() || undefined,
    });

    setLoading(false);

    if (res.success) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setOpen(false);
        setTitle("");
        setPitch("");
        setTerms("");
      }, 2500);
    } else {
      setError(res.error || "Failed to submit proposal.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button
            variant="default"
            size="sm"
            className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-blue-500/20"
          >
            <Handshake className="h-3.5 w-3.5 mr-1.5" />
            Propose Partnership
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-xl rounded-3xl border border-border/80 bg-background/95 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl">
        <DialogHeader className="text-left space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400 w-fit">
            <Sparkles className="h-3.5 w-3.5" />
            Startup-to-Startup Network
          </div>
          <DialogTitle className="text-2xl font-black tracking-tight text-foreground font-display">
            Propose Partnership with {targetStartupName}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Form cross-promotions, product integrations, or pilot partner exchanges to grow together.
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="py-10 text-center space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 animate-bounce">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-foreground">Proposal Sent!</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              {targetStartupName} will receive your partnership brief in their founder inbox.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 mt-4">
            {error && (
              <div className="p-3 text-xs rounded-xl bg-destructive/10 border border-destructive/20 text-destructive font-medium">
                {error}
              </div>
            )}

            {/* Select initiating startup */}
            {myStartups.length > 1 ? (
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                  Proposing As
                </label>
                <select
                  value={selectedMyStartupId}
                  onChange={(e) => setSelectedMyStartupId(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {myStartups.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : myStartups.length === 1 ? (
              <div className="text-xs text-muted-foreground">
                Proposing on behalf of <strong className="text-foreground">{myStartups[0].name}</strong>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-medium">
                Note: You don't have a registered startup yet. You can launch one anytime or submit as an independent founder.
              </div>
            )}

            {/* Collaboration Types */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                Collaboration Model
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {COLLAB_TYPES.map((type) => {
                  const Icon = type.icon;
                  const isSelected = collabType === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setCollabType(type.id)}
                      className={`flex flex-col text-left p-3 rounded-2xl border transition-all text-xs ${
                        isSelected
                          ? "border-blue-500 bg-blue-500/10 shadow-sm"
                          : "border-border/70 hover:border-border hover:bg-muted/40"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-foreground mb-1">
                        <Icon className="h-4 w-4 text-blue-500" />
                        {type.title}
                      </div>
                      <span className="text-[11px] text-muted-foreground leading-relaxed">
                        {type.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Proposal Title */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Partnership Headline
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Co-Marketing Sprint & Joint Developer API Integration"
                required
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Pitch & Value Prop */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Why this partnership creates value
              </label>
              <textarea
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="Explain what your startup brings to the table, how the user overlap benefits both sides, and how you propose testing this out."
                rows={3}
                required
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            {/* Proposed Terms */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Proposed Terms / Timeline (Optional)
              </label>
              <input
                type="text"
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                placeholder="e.g. 2-week pilot, shared revenue on referrals, 100 free user licenses"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setOpen(false)}
                className="rounded-full text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={loading}
                className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs px-6 shadow-md shadow-blue-500/20"
              >
                {loading ? "Sending..." : "Submit Proposal"}
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
