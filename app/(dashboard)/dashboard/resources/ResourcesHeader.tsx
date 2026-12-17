"use client";

import React from "react";
import { BookOpenCheck, Star, ArrowUpRight, ListPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FounderResource } from "./resources-data";

interface ResourcesHeaderProps {
  featuredResource: FounderResource;
  onOpenResource: (resource: FounderResource) => void;
}

export function ResourcesHeader({
  featuredResource,
  onOpenResource,
}: ResourcesHeaderProps) {
  return (
    <header className="mb-8 overflow-hidden rounded-[2rem] border border-border/80 bg-card/80 p-6 shadow-[0_22px_60px_-45px_rgba(15,23,42,0.38)] backdrop-blur-xl sm:p-8">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div>
          <span className="section-kicker">
            <BookOpenCheck className="h-3.5 w-3.5" />
            Founder resource desk
          </span>
          <h1 className="mt-4 font-display text-3xl font-black tracking-tight text-gradient sm:text-5xl">
            Resources, perks, and opportunities for serious builders.
          </h1>
          <p className="mt-3 max-w-2xl text-sm font-semibold leading-6 text-muted-foreground">
            Curated startup schemes, templates, founder playbooks, and opportunity queues matched to the stages your community actually works through.
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4">
            <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">
              Best next opportunity
            </p>
            <h2 className="mt-2 pr-6 font-display text-xl font-black text-foreground">
              {featuredResource.title}
            </h2>
          </div>
          <p className="mt-2 text-sm font-medium leading-6 text-muted-foreground">
            {featuredResource.impact}
          </p>
          <div className="mt-4 flex items-center gap-2">
            <Button asChild className="h-10 rounded-xl">
              <a href={featuredResource.href} target="_blank" rel="noopener noreferrer">
                {featuredResource.action}
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Button
              variant="outline"
              className="h-10 w-10 p-0 rounded-xl"
              onClick={() => onOpenResource(featuredResource)}
            >
              <ListPlus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
