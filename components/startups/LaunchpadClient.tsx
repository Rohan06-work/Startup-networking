"use client";

import React, { useMemo, useState, useTransition } from "react";
import { Flame, Rocket, Star, Trophy, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { LaunchCard } from "./LaunchCard";
import { createLaunch } from "@/lib/actions/launch.actions";

interface LaunchpadClientProps {
  initialLaunches: any[];
  ownedStartups: any[];
  currentUserId: string;
}

type LaunchSort = "trending" | "top" | "newest";

const sortOptions: Array<{
  value: LaunchSort;
  label: string;
  description: string;
  icon: typeof Flame;
}> = [
  { value: "trending", label: "Trending", description: "Community momentum", icon: Flame },
  { value: "top", label: "Top voted", description: "Most votes", icon: Star },
  { value: "newest", label: "Newest", description: "Recently launched", icon: Clock },
];

export function LaunchpadClient({ initialLaunches, ownedStartups, currentUserId }: LaunchpadClientProps) {
  const router = useRouter();
  const [sortBy, setSortBy] = useState<LaunchSort>("trending");
  const [showModal, setShowModal] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Form states
  const [selectedStartupId, setSelectedStartupId] = useState(ownedStartups[0]?.id || "");
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const resetForm = () => {
    setTitle("");
    setTagline("");
    setDescription("");
    setProductUrl("");
    setThumbnailUrl("");
    setFormError(null);
  };

  const handleDialogChange = (open: boolean) => {
    setShowModal(open);
    if (!open) resetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStartupId) {
      setFormError("Please select a startup to launch");
      return;
    }

    setFormError(null);
    const formData = new FormData();
    formData.append("startup_id", selectedStartupId);
    formData.append("title", title.trim());
    formData.append("tagline", tagline.trim());
    formData.append("description", description.trim());
    formData.append("product_url", productUrl.trim());
    formData.append("thumbnail_url", thumbnailUrl.trim());

    startTransition(async () => {
      const res = await createLaunch(formData);
      if (res.error) {
        setFormError(res.error);
      } else {
        handleDialogChange(false);
        router.refresh();
      }
    });
  };

  const sortedLaunches = useMemo(() => {
    const list = [...initialLaunches];
    if (sortBy === "top") {
      return list.sort((a, b) => (b.votes_count || 0) - (a.votes_count || 0));
    }
    if (sortBy === "newest") {
      return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return list.sort((a, b) => b.trending_score - a.trending_score);
  }, [initialLaunches, sortBy]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">Discover launches</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {initialLaunches.length === 1 ? "1 launch" : `${initialLaunches.length} launches`} from the StartupSync community
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Sort launches" className="inline-flex rounded-xl border border-border/80 bg-card/70 p-1 shadow-sm">
            {sortOptions.map(({ value, label, description, icon: Icon }) => {
              const isSelected = sortBy === value;

              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSortBy(value)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isSelected
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                  <span className="sr-only">, {description}</span>
                </button>
              );
            })}
          </div>
          {ownedStartups.length > 0 && (
            <Button
              variant="gradient"
              onClick={() => setShowModal(true)}
              className="rounded-xl h-10 px-5 text-xs font-bold shadow-lg"
            >
              <Rocket className="h-3.5 w-3.5 mr-1.5" /> Launch My Startup
            </Button>
          )}
        </div>
      </div>

      {/* Launches List */}
      <div className="space-y-4">
        {sortedLaunches.map((launch, i) => (
          <LaunchCard key={launch.id} launch={launch} rank={i + 1} currentUserId={currentUserId} />
        ))}
      </div>

      {/* Empty State */}
      {initialLaunches.length === 0 && (
        <div className="rounded-[2rem] border border-dashed border-border/80 bg-card/60 px-6 py-20 text-center shadow-sm">
          <Trophy className="mx-auto mb-5 h-12 w-12 text-muted-foreground" aria-hidden="true" />
          <h3 className="text-lg font-bold text-foreground">The Launchpad is ready for its first product</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Share what you built, why it matters, and where the community can try it.
          </p>
          {ownedStartups.length > 0 && (
            <Button
              variant="gradient"
              onClick={() => setShowModal(true)}
              className="mt-6 rounded-xl h-11 px-6 font-bold shadow-md"
            >
              Launch My Startup Now
            </Button>
          )}
        </div>
      )}

      <Dialog open={showModal} onOpenChange={handleDialogChange}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border-border/80 bg-card p-0 shadow-2xl sm:max-w-xl">
          <DialogHeader className="border-b border-border/70 px-6 py-5 pr-14 text-left">
            <DialogTitle className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
              <Rocket className="h-5 w-5 text-primary" aria-hidden="true" />
              Launch your startup
            </DialogTitle>
            <DialogDescription className="leading-6">
              Give builders a clear reason to explore what you have shipped.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5 p-6 text-left">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="launch-startup" className="text-sm font-semibold text-foreground">Startup profile</label>
                <select
                  id="launch-startup"
                  name="startup_id"
                  value={selectedStartupId}
                  onChange={(e) => setSelectedStartupId(e.target.value)}
                  className="field-surface w-full text-sm"
                >
                  {ownedStartups.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.stage})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="launch-title" className="text-sm font-semibold text-foreground">Launch title</label>
                <input
                  id="launch-title"
                  name="title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. SyncHub AI v1.0 Launch"
                  className="field-surface w-full text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="launch-tagline" className="text-sm font-semibold text-foreground">Tagline</label>
                <input
                  id="launch-tagline"
                  name="tagline"
                  required
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. AI-driven cofounder matchmaking platform"
                  className="field-surface w-full text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="launch-product-url" className="text-sm font-semibold text-foreground">Product URL</label>
                <input
                  id="launch-product-url"
                  name="product_url"
                  required
                  type="url"
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  placeholder="https://..."
                  className="field-surface w-full text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="launch-thumbnail-url" className="text-sm font-semibold text-foreground">Thumbnail URL <span className="font-normal text-muted-foreground">(optional)</span></label>
                <input
                  id="launch-thumbnail-url"
                  name="thumbnail_url"
                  type="url"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="field-surface w-full text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="launch-description" className="text-sm font-semibold text-foreground">What did you ship? <span className="font-normal text-muted-foreground">(optional)</span></label>
                <textarea
                  id="launch-description"
                  name="description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell the community about what you shipped, who it is for, and how they can get started..."
                  className="field-surface min-h-28 w-full resize-y text-sm"
                />
              </div>

              {formError && (
                <p role="alert" className="rounded-xl border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
                  {formError}
                </p>
              )}

              <Button
                type="submit"
                disabled={isPending}
                loading={isPending}
                variant="gradient"
                className="w-full h-11 rounded-xl font-bold shadow-lg"
              >
                Publish launch
              </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
