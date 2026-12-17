"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, ArrowRight, CheckCircle2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeatureItem } from "./features-data";

interface FeatureDetailModalProps {
  feature: FeatureItem | null;
  onClose: () => void;
}

export function FeatureDetailModal({ feature, onClose }: FeatureDetailModalProps) {
  const [pitchScore] = useState<{ traction: number; market: number; team: number; moat: number }>({
    traction: 92,
    market: 88,
    team: 95,
    moat: 90,
  });

  if (!feature) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className={`p-3 rounded-2xl border ${feature.accentBg}`}>
            <feature.icon className={`h-6 w-6 ${feature.accentText}`} />
          </div>
          <div>
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border mb-1 ${feature.badgeStyle}`}
            >
              {feature.badge}
            </span>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">{feature.title}</h3>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-muted-foreground font-semibold leading-relaxed mb-6">
          {feature.fullDesc}
        </p>

        {/* Modal Dynamic Preview Simulation */}
        <div className="rounded-2xl border border-border/60 bg-muted/40 p-5 mb-6">
          <div className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground mb-3 flex items-center justify-between">
            <span>Interactive Capability Demo</span>
            <span className="text-[10px] text-emerald-500 font-bold">● LIVE SIMULATION</span>
          </div>

          {feature.demoType === "synergy" && (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-card border border-border/60">
                <span className="font-bold">Founder A (Tech Lead) + Founder B (Product Lead)</span>
                <span className="font-extrabold text-blue-600 dark:text-blue-400">98.4% Match</span>
              </div>
              <div className="p-3 rounded-xl bg-card border border-border/60 space-y-2">
                <div className="flex justify-between font-semibold text-muted-foreground">
                  <span>Complementary Tech Skill Gap</span>
                  <span className="text-emerald-500 font-bold">Optimal</span>
                </div>
                <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-emerald-500 h-full w-[95%]" />
                </div>
              </div>
            </div>
          )}

          {feature.demoType === "pitch" && (
            <div className="space-y-2 text-xs">
              {Object.entries(pitchScore).map(([key, val]) => (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between font-bold capitalize">
                    <span>{key} Score</span>
                    <span className="text-blue-500">{val}/100</span>
                  </div>
                  <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {feature.demoType === "bounty" && (
            <div className="p-4 rounded-xl bg-card border border-border/60 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-extrabold text-sm">Build Stripe Webhook Handler</span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 font-black text-xs">
                  $250 USD
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Implement idempotent webhook handling for Stripe invoice events with test suite.
              </p>
              <div className="flex items-center gap-2 pt-2 text-[11px] font-bold text-muted-foreground">
                <span className="px-2 py-0.5 rounded bg-muted">Next.js</span>
                <span className="px-2 py-0.5 rounded bg-muted">+500 XP</span>
              </div>
            </div>
          )}

          {feature.demoType === "intro" && (
            <div className="p-4 rounded-xl bg-card border border-border/60 space-y-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-blue-500/20 text-blue-600 flex items-center justify-center font-bold">
                  WI
                </div>
                <div>
                  <div className="font-bold">Double Opt-In Warm Intro</div>
                  <div className="text-muted-foreground text-[11px]">Mutual connection verified before contact sharing</div>
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-muted text-muted-foreground text-[11px]">
                Both parties approve an introduction request before email or direct thread access opens.
              </div>
            </div>
          )}

          {feature.demoType === "badge" && (
            <div className="flex flex-wrap gap-2">
              <div className="px-3 py-2 rounded-xl bg-card border border-border/60 flex items-center gap-2 text-xs font-bold">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span>500+ GitHub Commits</span>
              </div>
              <div className="px-3 py-2 rounded-xl bg-card border border-border/60 flex items-center gap-2 text-xs font-bold">
                <CheckCircle className="h-4 w-4 text-blue-500" />
                <span>Verified YC Founder</span>
              </div>
            </div>
          )}

          {feature.demoType === "generic" && (
            <ul className="space-y-2 text-xs font-semibold">
              {feature.highlights.map((h, i) => (
                <li key={i} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} className="rounded-xl font-bold text-xs">
            Close Preview
          </Button>
          <Link href="/dashboard">
            <Button className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs">
              Launch Feature in Dashboard
              <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
