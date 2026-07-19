"use client";

import React, { useState, useTransition, useMemo } from "react";
import { Rocket, Trophy, Calendar, Sparkles, TrendingUp, X, Upload, Flame, Star, Clock } from "lucide-react";
import { Button } from "../ui/button";
import { LaunchCard } from "./LaunchCard";
import { createLaunch } from "@/lib/actions/launch.actions";

interface LaunchpadClientProps {
  initialLaunches: any[];
  ownedStartups: any[];
  currentUserId: string;
}

export function LaunchpadClient({ initialLaunches, ownedStartups, currentUserId }: LaunchpadClientProps) {
  const [launches, setLaunches] = useState(initialLaunches);
  const [sortBy, setSortBy] = useState<"trending" | "top" | "newest">("trending");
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
        // Success
        setShowModal(false);
        // Refresh local data
        window.location.reload();
      }
    });
  };

  const sortedLaunches = useMemo(() => {
    const list = [...launches];
    if (sortBy === "top") {
      return list.sort((a, b) => (b.votes_count || 0) - (a.votes_count || 0));
    }
    if (sortBy === "newest") {
      return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return list.sort((a, b) => b.trending_score - a.trending_score);
  }, [launches, sortBy]);

  return (
    <div className="space-y-8">
      {/* Date Switcher & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div className="flex gap-2">
          <button 
            onClick={() => setSortBy("trending")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black uppercase tracking-wider transition-all duration-300 ${
              sortBy === "trending" 
                ? "bg-brand-500/10 border border-brand-500/20 text-brand-400"
                : "text-zinc-500 hover:text-white"
            }`}
          >
            <Flame className="h-4 w-4" />
            Trending Hotness
          </button>
          <button 
            onClick={() => setSortBy("top")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black uppercase tracking-wider transition-all duration-300 ${
              sortBy === "top" 
                ? "bg-brand-500/10 border border-brand-500/20 text-brand-400"
                : "text-zinc-500 hover:text-white"
            }`}
          >
            <Star className="h-4 w-4" />
            Top Voted
          </button>
          <button 
            onClick={() => setSortBy("newest")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black uppercase tracking-wider transition-all duration-300 ${
              sortBy === "newest" 
                ? "bg-brand-500/10 border border-brand-500/20 text-brand-400"
                : "text-zinc-500 hover:text-white"
            }`}
          >
            <Clock className="h-4 w-4" />
            Newest
          </button>
        </div>
        <div className="flex items-center gap-3">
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
      {launches.length === 0 && (
        <div className="text-center py-24 glass-panel rounded-[2rem] border border-white/5">
          <Trophy className="h-14 w-14 text-muted-foreground mx-auto mb-5 opacity-20" />
          <h3 className="text-lg font-bold text-white mb-2">No launches found on the launchpad</h3>
          <p className="text-sm text-muted-foreground">Be the first to launch and trend on the leaderboard!</p>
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

      {/* Launch Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-3xl p-6 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/5 blur-[50px] rounded-full pointer-events-none" />
            
            <div className="flex items-center justify-between border-b border-zinc-850 pb-4 mb-5">
              <h3 className="font-display font-black text-lg text-white flex items-center gap-2">
                <Rocket className="h-5 w-5 text-brand-400" /> Launch Startup
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Select Startup Profile</label>
                <select
                  value={selectedStartupId}
                  onChange={(e) => setSelectedStartupId(e.target.value)}
                  className="rounded-xl border border-zinc-850 bg-zinc-900 px-3 py-2.5 text-xs text-white outline-none focus:border-brand-500/40"
                >
                  {ownedStartups.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.stage})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Launch Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. SyncHub AI v1.0 Launch"
                  className="rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-white outline-none focus:border-brand-500/40"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Tagline</label>
                <input
                  required
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. AI-driven cofounder matchmaking platform"
                  className="rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-white outline-none focus:border-brand-500/40"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Product / Live URL</label>
                <input
                  required
                  type="url"
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  placeholder="https://..."
                  className="rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-white outline-none focus:border-brand-500/40"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Thumbnail URL</label>
                <input
                  type="url"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-white outline-none focus:border-brand-500/40"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Short Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell the community about what you shipped, who it is for, and how they can get started..."
                  className="rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2 text-xs text-white outline-none focus:border-brand-500/40 resize-none"
                />
              </div>

              {formError && (
                <p className="text-xs text-rose-500 font-bold">{formError}</p>
              )}

              <Button
                type="submit"
                disabled={isPending}
                loading={isPending}
                variant="gradient"
                className="w-full h-11 rounded-xl font-bold shadow-lg"
              >
                Launch Startup Live
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
