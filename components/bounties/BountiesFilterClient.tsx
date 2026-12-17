"use client";

import { useState, useMemo } from "react";
import { Filter, Search, Trophy } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BountyCard } from "@/components/bounties/BountyCard";
import { ChallengeCard } from "@/components/bounties/ChallengeCard";
import type { Bounty } from "@/types/bounty.types";
import { cn } from "@/lib/utils/helpers";

const SKILL_TAGS = [
  "All",
  "Next.js",
  "TypeScript",
  "React",
  "Python",
  "AI/ML",
  "Supabase",
  "Rust",
  "Fullstack",
];

const CATEGORY_TABS = [
  { id: "all", label: "All Opportunities" },
  { id: "hackathon", label: "Hackathons (Multi-Round)" },
  { id: "hiring_challenge", label: "Hiring Challenges" },
  { id: "bounty", label: "Quick Bounties" },
  { id: "ppo", label: "✨ PPO Guarantees" },
];

interface BountiesFilterClientProps {
  initialBounties: Bounty[];
}

export function BountiesFilterClient({ initialBounties }: BountiesFilterClientProps) {
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "completed">("all");

  const filteredBounties = useMemo(() => {
    return initialBounties.filter((bounty) => {
      // Search query
      const matchesSearch =
        !search.trim() ||
        bounty.title.toLowerCase().includes(search.toLowerCase()) ||
        bounty.description.toLowerCase().includes(search.toLowerCase()) ||
        bounty.skills?.some((s) => s.toLowerCase().includes(search.toLowerCase())) ||
        bounty.startup?.company_name.toLowerCase().includes(search.toLowerCase());

      // Skill tag
      const matchesTag =
        selectedTag === "All" ||
        bounty.skills?.some((s) => s.toLowerCase() === selectedTag.toLowerCase());

      // Category / PPO
      const matchesCategory =
        categoryFilter === "all" ||
        (categoryFilter === "ppo" && Boolean(bounty.has_ppo)) ||
        bounty.category === categoryFilter ||
        (!bounty.category && categoryFilter === "bounty");

      // Status
      const matchesStatus =
        statusFilter === "all" || bounty.status === statusFilter;

      return matchesSearch && matchesTag && matchesCategory && matchesStatus;
    });
  }, [initialBounties, search, selectedTag, categoryFilter, statusFilter]);

  return (
    <div className="space-y-8">
      {/* Controls Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-4 rounded-2xl bg-card/60 backdrop-blur-md border border-border/80 shadow-sm">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by challenge, keyword, tech stack..."
            className="pl-10 h-11 rounded-xl bg-background/60 border-border/70 focus-visible:ring-blue-500 text-sm"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground font-semibold"
            >
              Clear
            </button>
          )}
        </div>

        {/* Status toggles & Post CTA */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-muted/60 rounded-xl border border-border/60">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                statusFilter === "all"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("open")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                statusFilter === "open"
                  ? "bg-background text-emerald-600 dark:text-emerald-400 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Active
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("completed")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                statusFilter === "completed"
                  ? "bg-background text-blue-600 dark:text-blue-400 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Completed
            </button>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border/60 pb-3 text-xs">
        {CATEGORY_TABS.map((tab) => {
          const isActive = categoryFilter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCategoryFilter(tab.id)}
              className={cn(
                "px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all border",
                isActive
                  ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 shadow-xs"
                  : "bg-card/70 border-border/70 text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tech Tags Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-xs">
        <div className="flex items-center gap-1.5 text-muted-foreground font-semibold mr-1 shrink-0">
          <Filter className="h-3.5 w-3.5" />
          <span>Tags:</span>
        </div>
        {SKILL_TAGS.map((tag) => {
          const isActive = selectedTag === tag;
          return (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={cn(
                "px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-all border",
                isActive
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                  : "bg-card/70 border-border/70 text-muted-foreground hover:border-blue-500/40 hover:text-foreground"
              )}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {/* Results grid: Render Unstop-style ChallengeCards */}
      {filteredBounties.length === 0 ? (
        <div className="text-center py-16 rounded-3xl border border-dashed border-border bg-card/40 backdrop-blur-sm p-8">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center mb-4 text-blue-600 dark:text-blue-400">
            <Trophy className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-1">
            No matching challenges found
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
            Try adjusting your search query, category tabs, or clear the filters.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch("");
              setSelectedTag("All");
              setCategoryFilter("all");
              setStatusFilter("all");
            }}
            className="rounded-xl"
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBounties.map((bounty) => (
            <ChallengeCard key={bounty.id} bounty={bounty} />
          ))}
        </div>
      )}
    </div>
  );
}
