"use client";

import React from "react";
import { Sparkles, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CATEGORIES } from "./features-data";

interface FeaturesHeroProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  categoryCounts: Record<string, number>;
}

export function FeaturesHero({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  categoryCounts,
}: FeaturesHeroProps) {
  return (
    <div className="text-center max-w-4xl mx-auto mb-16">
      <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-50/80 dark:bg-blue-950/40 px-4 py-1.5 text-xs font-extrabold text-blue-600 dark:text-blue-400 mb-6 shadow-sm uppercase tracking-widest backdrop-blur-md">
        <Sparkles className="h-4 w-4 animate-pulse" />
        <span>The Complete Startup Operating System</span>
      </div>

      <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.08]">
        Engineered to{" "}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
          Match, Hire & Ship
        </span>{" "}
        Faster
      </h1>

      <p className="mt-6 text-base sm:text-xl text-muted-foreground font-semibold leading-relaxed max-w-3xl mx-auto">
        Focused tools built specifically for early-stage founders and builders — from explainable
        co-founder matchmaking to AI pitch auditing, transparent equity roles, and milestone bounties.
      </p>

      {/* Platform Pillars Banner (Zero synthetic claims) */}
      <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-3xl border border-border/60 bg-card/60 backdrop-blur-xl shadow-lg max-w-3xl mx-auto">
        <div className="text-center">
          <span className="block text-lg sm:text-xl font-black text-slate-900 dark:text-white">Explainable</span>
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">AI Synergy Scores</span>
        </div>
        <div className="text-center border-l border-border/40">
          <span className="block text-lg sm:text-xl font-black text-blue-600 dark:text-blue-400">100%</span>
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Salary & Equity Open</span>
        </div>
        <div className="text-center border-l border-border/40">
          <span className="block text-lg sm:text-xl font-black text-violet-600 dark:text-violet-400">14-Day</span>
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Co-Founder Trials</span>
        </div>
        <div className="text-center border-l border-border/40">
          <span className="block text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400">Verified</span>
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Proof-of-Work</span>
        </div>
      </div>

      {/* SEARCH & CATEGORY FILTER BAR */}
      <div className="mt-12 space-y-6">
        <div className="relative max-w-xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search capabilities (AI Matcher, Bounties, Jobs)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 pr-10 h-13 text-sm sm:text-base rounded-2xl border-border/80 bg-card/90 backdrop-blur-xl shadow-xl focus:ring-4 focus:ring-blue-500/20"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap justify-center gap-2 max-w-4xl mx-auto">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count = categoryCounts[cat.id] || 0;
            const isActive = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all duration-200 border ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary shadow-md shadow-blue-500/20 scale-[1.02]"
                    : "bg-card/70 hover:bg-card text-muted-foreground hover:text-foreground border-border/60 hover:border-border"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{cat.label}</span>
                <span
                  className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${
                    isActive ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
