"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Rocket, TrendingUp, Users, CheckCircle2, Flame, 
  Sparkles, Plus, ExternalLink, ThumbsUp, Share2, 
  Calendar, Check, AlertCircle, MessageSquare
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface ProgressItem {
  id: string;
  type: "feature" | "metric" | "partnership" | "dev_log";
  title: string;
  description: string;
  metricLabel?: string;
  metricValue?: string;
  proofUrl?: string;
  likesCount: number;
  createdAt: string;
  authorName?: string;
}

interface StartupProgressFeedProps {
  startupId: string;
  startupName: string;
  isOwner: boolean;
  initialItems?: ProgressItem[];
}

const TYPE_CONFIG = {
  feature: {
    label: "Feature Shipped",
    icon: Rocket,
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  },
  metric: {
    label: "Traction Metric",
    icon: TrendingUp,
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  partnership: {
    label: "Partnership / Collab",
    icon: Users,
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
  },
  dev_log: {
    label: "Dev & Architecture",
    icon: Flame,
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  },
};

export function StartupProgressFeed({
  startupId,
  startupName,
  isOwner,
  initialItems = [],
}: StartupProgressFeedProps) {
  const [items, setItems] = useState<ProgressItem[]>(initialItems);

  const [isPosting, setIsPosting] = useState(false);
  const [postType, setPostType] = useState<"feature" | "metric" | "partnership" | "dev_log">("feature");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [metricLabel, setMetricLabel] = useState("");
  const [metricValue, setMetricValue] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const newItem: ProgressItem = {
      id: `progress-${Date.now()}`,
      type: postType,
      title: title.trim(),
      description: description.trim(),
      metricLabel: metricLabel.trim() || undefined,
      metricValue: metricValue.trim() || undefined,
      proofUrl: proofUrl.trim() || undefined,
      likesCount: 1,
      createdAt: new Date().toISOString(),
      authorName: "Founder",
    };

    setItems([newItem, ...items]);
    setTitle("");
    setDescription("");
    setMetricLabel("");
    setMetricValue("");
    setProofUrl("");
    setIsPosting(false);
  };

  const handleToggleLike = (id: string) => {
    const isLiked = likedIds.has(id);
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (isLiked) next.delete(id);
      else next.add(id);
      return next;
    });

    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, likesCount: item.likesCount + (isLiked ? -1 : 1) }
          : item
      )
    );
  };

  const handleShare = (item: ProgressItem) => {
    navigator.clipboard.writeText(`${window.location.origin}/startups/${startupId}#${item.id}`);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Rocket className="h-5 w-5 text-blue-500" />
            Build in Public & Progress Changelog
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Track weekly shipped features, traction milestones, and transparent updates from {startupName}.
          </p>
        </div>

        {isOwner && (
          <Button
            size="sm"
            onClick={() => setIsPosting(!isPosting)}
            className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-blue-500/20 self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            {isPosting ? "Cancel Update" : "Post Progress Update"}
          </Button>
        )}
      </div>

      {/* Inline Post Form for Owners */}
      <AnimatePresence>
        {isPosting && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="rounded-3xl border border-blue-500/30 bg-blue-500/5 p-6 backdrop-blur-xl">
              <form onSubmit={handlePostSubmit} className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  Publish Shipped Update to World
                </div>

                {/* Type Selection */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(Object.keys(TYPE_CONFIG) as Array<keyof typeof TYPE_CONFIG>).map((t) => {
                    const cfg = TYPE_CONFIG[t];
                    const Icon = cfg.icon;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setPostType(t)}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                          postType === t
                            ? "bg-card border-blue-500 text-foreground shadow-sm"
                            : "border-border/60 hover:bg-card/50 text-muted-foreground"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 text-blue-500" />
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>

                {/* Title */}
                <div>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Headline e.g. Shipped Stripe automated payouts & team workspace roles"
                    required
                    className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Description */}
                <div>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Details about what was built, challenges solved, or customer impact..."
                    rows={3}
                    required
                    className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>

                {/* Metric & Proof URL */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={metricLabel}
                    onChange={(e) => setMetricLabel(e.target.value)}
                    placeholder="Metric label (e.g. ARR / Latency)"
                    className="rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    value={metricValue}
                    onChange={(e) => setMetricValue(e.target.value)}
                    placeholder="Metric value (e.g. +35% / $10k)"
                    className="rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="url"
                    value={proofUrl}
                    onChange={(e) => setProofUrl(e.target.value)}
                    placeholder="Demo / Commit URL (optional)"
                    className="rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsPosting(false)}
                    className="rounded-full text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs px-5 shadow-sm"
                  >
                    Publish to Feed
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress Timeline List */}
      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-blue-500 before:via-indigo-500 before:to-transparent">
        {items.map((item, index) => {
          const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.feature;
          const Icon = config.icon;
          const isLiked = likedIds.has(item.id);

          return (
            <motion.div
              key={item.id}
              id={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="relative group"
            >
              {/* Timeline Node */}
              <div className="absolute -left-[27px] top-4 h-6 w-6 rounded-full bg-background border-2 border-blue-500 flex items-center justify-center shadow-md shadow-blue-500/20 z-10">
                <Icon className="h-3 w-3 text-blue-500" />
              </div>

              {/* Content Card */}
              <Card className="rounded-2xl border-border/80 bg-card/60 backdrop-blur-md p-5 transition-all hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-500/5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`text-[10px] font-bold uppercase tracking-wider ${config.color}`}>
                      <Icon className="h-3 w-3 mr-1" />
                      {config.label}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>

                  {item.metricLabel && item.metricValue && (
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-black text-emerald-600 dark:text-emerald-400">
                      <span>{item.metricLabel}:</span>
                      <span>{item.metricValue}</span>
                    </div>
                  )}
                </div>

                <h4 className="text-base font-bold text-foreground mb-1.5 leading-snug">
                  {item.title}
                </h4>

                <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                  {item.description}
                </p>

                {/* Footer Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-border/50 text-xs">
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleLike(item.id)}
                      className={`h-8 px-2.5 rounded-xl gap-1.5 text-xs font-semibold ${
                        isLiked
                          ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <ThumbsUp className={`h-3.5 w-3.5 ${isLiked ? "fill-current" : ""}`} />
                      <span>{item.likesCount}</span>
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleShare(item)}
                      className="h-8 px-2.5 rounded-xl gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          <span className="text-emerald-500">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="h-3.5 w-3.5" />
                          <span>Share</span>
                        </>
                      )}
                    </Button>
                  </div>

                  {item.proofUrl && (
                    <a
                      href={item.proofUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Proof of Execution
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
