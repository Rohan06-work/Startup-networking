"use client";

import React from "react";
import {
  Sparkles,
  Heart,
  ArrowUpRight,
  UsersRound,
  CheckCircle2,
  BadgeCheck,
  BookOpenCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/helpers";
import { motion } from "framer-motion";
import { FounderResource, categoryIcons, typeClass } from "./resources-data";

interface ResourceCardProps {
  resource: FounderResource & { fitScore: number };
  isSaved: boolean;
  onToggleBookmark: (id: string) => void;
  onExplore: (resource: FounderResource) => void;
}

export function ResourceCard({
  resource,
  isSaved,
  onToggleBookmark,
  onExplore,
}: ResourceCardProps) {
  const Icon = categoryIcons[resource.category] ?? BookOpenCheck;
  const score = resource.fitScore;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group rounded-2xl border bg-card/80 p-5 backdrop-blur-xl transition-all shadow-sm relative overflow-hidden",
        score >= 90
          ? "border-violet-500/30 shadow-[0_0_20px_-10px_rgba(139,92,246,0.3)] hover:border-violet-500/60"
          : "border-border/80 hover:border-blue-500/25 hover:shadow-[0_22px_55px_-42px_rgba(37,99,235,0.35)]"
      )}
    >
      {score >= 90 && (
        <div className="absolute top-0 right-12 z-0">
          <div className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-xl flex items-center gap-1 shadow-sm">
            <Sparkles className="h-2.5 w-2.5 fill-white text-white" />
            Perfect Match
          </div>
        </div>
      )}

      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(resource.id);
          }}
          className="p-2 rounded-full border border-border/85 bg-background/80 text-muted-foreground hover:text-red-500 transition-colors shadow-sm"
          aria-label={isSaved ? "Remove bookmark" : "Add bookmark"}
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-transform group-hover:scale-110",
              isSaved && "fill-red-500 text-red-500"
            )}
          />
        </button>
      </div>

      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between pr-8">
        <div className="flex gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-500/15 bg-blue-500/10 text-blue-600 dark:text-blue-300">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-widest",
                  typeClass[resource.type]
                )}
              >
                {resource.type}
              </span>
              <span className="rounded-full border border-border/70 bg-background/60 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                {resource.category}
              </span>
            </div>
            <h2 className="mt-3 font-display text-xl font-black tracking-tight text-foreground">
              {resource.title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-muted-foreground">
              {resource.description}
            </p>
          </div>
        </div>

        <div
          className={cn(
            "min-w-[140px] rounded-2xl border p-3 flex flex-col justify-center",
            score >= 90 ? "border-violet-500/20 bg-violet-500/[0.04]" : "border-border/70 bg-background/55"
          )}
        >
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">AI Fit Score</p>
          <div className="mt-2 flex items-end gap-1.5">
            <p
              className={cn(
                "font-display text-3xl font-black",
                score >= 90 ? "text-violet-600 dark:text-violet-400" : "text-foreground"
              )}
            >
              {score}%
            </p>
            <Sparkles className={cn("mb-1.5 h-4 w-4", score >= 90 ? "text-violet-500" : "text-amber-500")} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
        <div className="flex flex-wrap gap-2">
          {resource.stage.map((stg) => (
            <span
              key={stg}
              className="rounded-full border border-border/70 bg-background/55 px-2.5 py-1 text-xs font-bold text-muted-foreground"
            >
              {stg}
            </span>
          ))}
        </div>
        <Button
          onClick={() => onExplore(resource)}
          variant="outline"
          className="w-full justify-between md:w-auto hover:border-violet-500 hover:text-violet-600"
        >
          Explore & Action
          <ArrowUpRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      <div className="mt-4 grid gap-3 border-t border-border/70 pt-4 md:grid-cols-3">
        {[
          { label: "Audience", value: resource.audience, icon: UsersRound },
          { label: "Impact", value: resource.impact, icon: CheckCircle2 },
          { label: "Source", value: resource.source, icon: BadgeCheck },
        ].map((item) => (
          <div key={item.label} className="flex items-start gap-2">
            <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-1 text-xs font-semibold leading-5 text-foreground">{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.article>
  );
}
