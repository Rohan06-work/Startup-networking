"use client";

import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
import {
  ArrowUpRight,
  BookOpenCheck,
  CheckCircle2,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { createRoadmapItem, getLiveOpportunities } from "@/lib/actions/growth.actions";
import type { Profile } from "@/types/app.types";
import {
  FounderResource,
  StartupOption,
  filters,
  resources,
  getInitialFocus,
  getInitialStage,
  calculateDynamicFitScore,
} from "./resources-data";
import { ResourcesHeader } from "./ResourcesHeader";
import { ResourcesMetrics } from "./ResourcesMetrics";
import { ResourcesFitProfiler } from "./ResourcesFitProfiler";
import { ResourcesFilterBar } from "./ResourcesFilterBar";
import { ResourcesLiveOpportunities } from "./ResourcesLiveOpportunities";
import { ResourceCard } from "./ResourceCard";
import { ResourceDetailModal } from "./ResourceDetailModal";

interface ResourcesClientProps {
  profile: Profile | null;
  startups: StartupOption[];
}

export function ResourcesClient({ profile, startups }: ResourcesClientProps) {
  const [activeType, setActiveType] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"fit" | "title" | "type">("fit");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [activeResource, setActiveResource] = useState<FounderResource | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [profilerOpen, setProfilerOpen] = useState(false);
  const [roleFilter, setRoleFilter] = useState<string>(profile?.role || "founder");
  const [stageFilter, setStageFilter] = useState<string>(getInitialStage(startups));
  const [focusFilter, setFocusFilter] = useState<string>(getInitialFocus(profile?.onboarding_goal));

  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [submittingRoadmap, setSubmittingRoadmap] = useState(false);
  const [roadmapSuccess, setRoadmapSuccess] = useState<string | null>(null);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [liveData, setLiveData] = useState<{
    hackathons: Array<{ title: string; url: string; tagline: string; prize: string; date: string }>;
    hnStories: Array<{ title: string; url: string; points: number; author: string; comments: number; date: string }>;
  } | null>(null);
  const [loadingLive, setLoadingLive] = useState(false);

  useEffect(() => {
    if (activeType !== "Live Opportunities" || liveData) return;
    setLoadingLive(true);
    getLiveOpportunities()
      .then((res) => {
        if (res.data) setLiveData(res.data);
      })
      .catch((err) => console.error("Error loading live opportunities:", err))
      .finally(() => setLoadingLive(false));
  }, [activeType, liveData]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("startupsync-bookmarked-resources");
      if (saved) {
        setBookmarkedIds(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load bookmarks", e);
    }
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const toggleBookmark = (id: string) => {
    let updated: string[];
    if (bookmarkedIds.includes(id)) {
      updated = bookmarkedIds.filter((item) => item !== id);
      showToast("Removed from bookmarks");
    } else {
      updated = [...bookmarkedIds, id];
      showToast("Saved to bookmarks!");
    }
    setBookmarkedIds(updated);
    try {
      localStorage.setItem("startupsync-bookmarked-resources", JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save bookmarks", e);
    }
  };

  const handleStepToggle = (stepKey: string) => {
    setCheckedSteps((prev) => ({
      ...prev,
      [stepKey]: !prev[stepKey],
    }));
  };

  const handleAddToRoadmap = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeResource) return;

    setSubmittingRoadmap(true);
    setRoadmapSuccess(null);
    setRoadmapError(null);

    const formData = new FormData(e.currentTarget);
    formData.set("title", `Milestone: ${activeResource.title}`);
    formData.set(
      "description",
      `Resource reference: ${activeResource.title}\nImpact: ${activeResource.impact}\nSteps:\n${activeResource.steps
        .map((step, idx) => `${idx + 1}. [ ] ${step}`)
        .join("\n")}`
    );
    formData.set("status", "planned");

    try {
      const res = await createRoadmapItem(formData);
      if (res.error) {
        setRoadmapError(res.error);
      } else {
        setRoadmapSuccess("Successfully added to your Startup Roadmap!");
        showToast("Added to Roadmap!");
        setTimeout(() => {
          setModalOpen(false);
          setActiveResource(null);
          setRoadmapSuccess(null);
        }, 1500);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      setRoadmapError(message);
    } finally {
      setSubmittingRoadmap(false);
    }
  };

  const filteredResources = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return resources
      .map((r) => ({
        ...r,
        fitScore: calculateDynamicFitScore(r, roleFilter, stageFilter, focusFilter),
      }))
      .filter((resource) => activeType === "All" || resource.type === activeType)
      .filter((resource) => !showSavedOnly || bookmarkedIds.includes(resource.id))
      .filter((resource) => {
        if (!normalizedQuery) return true;
        const searchable = [
          resource.title,
          resource.description,
          resource.category,
          resource.audience,
          resource.stage.join(" "),
          resource.source,
        ]
          .join(" ")
          .toLowerCase();
        return searchable.includes(normalizedQuery);
      })
      .sort((a, b) => {
        if (sortBy === "fit") return b.fitScore - a.fitScore;
        if (sortBy === "title") return a.title.localeCompare(b.title);
        if (sortBy === "type") return a.type.localeCompare(b.type);
        return 0;
      });
  }, [activeType, query, sortBy, showSavedOnly, bookmarkedIds, roleFilter, stageFilter, focusFilter]);

  const featuredResource = useMemo(() => {
    return resources.find((resource) => resource.featured && resource.type === "Opportunity") ?? resources[0];
  }, []);

  const typeCounts = filters.map((filter) => ({
    label: filter,
    count: filter === "All" ? resources.length : resources.filter((resource) => resource.type === filter).length,
  }));

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 text-left sm:px-6 lg:px-10 lg:py-8 relative">
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl bg-muted/60 dark:bg-slate-900 px-4 py-3 text-sm font-semibold text-foreground shadow-xl dark:bg-white dark:text-slate-900"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <ResourcesHeader
        featuredResource={featuredResource}
        onOpenResource={(res) => {
          setActiveResource(res);
          setModalOpen(true);
        }}
      />

      <ResourcesMetrics totalCount={resources.length} />

      <ResourcesFitProfiler
        profilerOpen={profilerOpen}
        setProfilerOpen={setProfilerOpen}
        roleFilter={roleFilter}
        setRoleFilter={setRoleFilter}
        stageFilter={stageFilter}
        setStageFilter={setStageFilter}
        focusFilter={focusFilter}
        setFocusFilter={setFocusFilter}
      />

      <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <ResourcesFilterBar
            query={query}
            setQuery={setQuery}
            sortBy={sortBy}
            setSortBy={setSortBy}
            showSavedOnly={showSavedOnly}
            setShowSavedOnly={setShowSavedOnly}
            bookmarkedCount={bookmarkedIds.length}
            activeType={activeType}
            setActiveType={setActiveType}
            typeCounts={typeCounts}
          />

          <motion.div layout className="grid gap-4">
            {activeType === "Live Opportunities" ? (
              <ResourcesLiveOpportunities loadingLive={loadingLive} liveData={liveData} />
            ) : (
              <AnimatePresence mode="popLayout">
                {filteredResources.map((resource) => (
                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                    isSaved={bookmarkedIds.includes(resource.id)}
                    onToggleBookmark={toggleBookmark}
                    onExplore={(res) => {
                      setActiveResource(res);
                      setModalOpen(true);
                    }}
                  />
                ))}
              </AnimatePresence>
            )}

            {activeType !== "Live Opportunities" && filteredResources.length === 0 && (
              <div className="text-center py-12 rounded-2xl border border-dashed border-border/90 bg-card/40 p-8">
                <BookOpenCheck className="h-10 w-10 text-muted-foreground mx-auto" />
                <h3 className="mt-4 text-base font-black text-foreground">No resources found</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
                  Try clearing your search query, adjusting your stage filters, or toggling Saved filters.
                </p>
              </div>
            )}
          </motion.div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border/80 bg-card/80 p-5 backdrop-blur-xl shadow-sm">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="font-display text-lg font-black text-foreground">What this adds</h2>
            </div>
            <div className="mt-4 space-y-3">
              {[
                "Calculate dynamically updated fit scores using the AI Fit Profiler.",
                "Saves bookmarks in browser local storage for persistent quick access.",
                "Integrates with your startup roadmap by adding execution steps to database tasks.",
                "Check off steps directly inside the resource checklist to track execution.",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 rounded-xl border border-border/70 bg-background/55 p-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <p className="text-xs font-semibold leading-5 text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-5">
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700 dark:text-amber-300">
              Quick roadmap access
            </p>
            <h2 className="mt-2 font-display text-lg font-black text-foreground">Track milestones.</h2>
            <p className="mt-2 text-sm font-medium leading-6 text-muted-foreground">
              Review, prioritize, and update items inside your execution queue.
            </p>
            <Button asChild variant="outline" className="mt-4 w-full justify-between">
              <Link href="/dashboard/roadmap">
                Open roadmap
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </aside>
      </section>

      <ResourceDetailModal
        isOpen={modalOpen}
        activeResource={activeResource}
        onClose={() => {
          setModalOpen(false);
          setActiveResource(null);
          setRoadmapSuccess(null);
          setRoadmapError(null);
        }}
        checkedSteps={checkedSteps}
        onStepToggle={handleStepToggle}
        startups={startups}
        onAddToRoadmap={handleAddToRoadmap}
        submittingRoadmap={submittingRoadmap}
        roadmapSuccess={roadmapSuccess}
        roadmapError={roadmapError}
      />
    </div>
  );
}
