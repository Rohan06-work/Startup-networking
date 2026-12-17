"use client";

import React from "react";
import Link from "next/link";
import { Code, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { INTEGRATIONS } from "./features-data";

export function FeaturesIntegrations() {
  return (
    <section className="mb-24 p-8 sm:p-12 rounded-[2.5rem] border border-border/60 bg-card/75 backdrop-blur-xl text-center relative overflow-hidden">
      <div className="relative z-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-50/80 dark:bg-blue-950/40 px-3.5 py-1.5 text-xs font-extrabold text-blue-600 dark:text-blue-400 mb-4 uppercase tracking-widest">
          Seamless Ecosystem Integration
        </span>
        <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-3">
          Works Where Your Team Builds
        </h2>
        <p className="mx-auto mb-8 max-w-xl text-xs sm:text-sm text-muted-foreground font-semibold leading-relaxed">
          Connect StartupSync directly with your daily developer, communication, and design tools.
        </p>

        {/* Dual Marquee Track */}
        <div className="space-y-4 overflow-hidden py-2">
          <div className="flex gap-4 animate-[marquee_25s_linear_infinite]">
            {[...INTEGRATIONS, ...INTEGRATIONS].map((item, idx) => (
              <div
                key={`m1-${idx}`}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-border/60 bg-background/80 font-bold text-xs shrink-0 shadow-sm"
              >
                <Code className="h-4 w-4 text-blue-500" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <Link href="/dashboard">
            <Button variant="outline" className="rounded-full h-11 px-8 font-extrabold text-xs border-border/80">
              Explore All 15+ Integrations
              <ExternalLink className="h-3.5 w-3.5 ml-1.5" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
