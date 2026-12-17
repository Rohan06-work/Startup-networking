"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, 
  Plus, 
  Compass, 
  Lock, 
  Globe, 
  Search, 
  ArrowRight, 
  Sparkles, 
  Loader2, 
  X, 
  UserCheck, 
  ShieldCheck, 
  LogOut,
  Rocket,
  MapPin,
  Radio
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { createCircleAction, joinCircleAction, leaveCircleAction } from "@/lib/actions/circles.actions";

interface Circle {
  id: string;
  name: string;
  slug: string;
  description: string;
  niche: string;
  is_private: boolean;
  owner?: {
    id: string;
    username: string;
    full_name: string;
  };
  members?: { count: number }[];
}

interface CirclesClientProps {
  circles: Circle[];
  joinedCircleIds: string[];
  userId: string;
  userProfile: {
    bio: string;
    location: string;
    tags: string[];
    stages: string[];
  };
}

export function calculateMatchScore(circle: Circle, userProfile: CirclesClientProps["userProfile"]) {
  const circleNiche = (circle.niche || "").toLowerCase();
  const circleDesc = (circle.description || "").toLowerCase();
  const circleName = (circle.name || "").toLowerCase();
  
  // 1. Niche & Tag similarity (50% max)
  let nicheScore = 0;
  const matchingTags: string[] = [];
  
  if (userProfile.tags && userProfile.tags.length > 0) {
    userProfile.tags.forEach(tag => {
      const lowerTag = tag.toLowerCase();
      if (circleNiche.includes(lowerTag) || circleDesc.includes(lowerTag) || circleName.includes(lowerTag)) {
        nicheScore += 25; // High weight for specific match
        matchingTags.push(tag);
      }
    });
    nicheScore = Math.min(50, nicheScore);
    
    // Jaccard similarity fallback if no direct niche hit
    if (nicheScore === 0) {
      const userTagsSet = new Set(userProfile.tags.map(t => t.toLowerCase()));
      const circleWords = new Set([...circleNiche.split(/\s+/), ...circleDesc.split(/\s+/)].map(w => w.replace(/[^\w]/g, "").toLowerCase()).filter(Boolean));
      let intersection = 0;
      userTagsSet.forEach(tag => {
        if (circleWords.has(tag)) {
          intersection++;
          matchingTags.push(tag);
        }
      });
      const union = userTagsSet.size + circleWords.size - intersection;
      const jaccard = union > 0 ? (intersection / union) : 0;
      nicheScore = Math.min(50, Math.round(jaccard * 100));
    }
  } else {
    nicheScore = 35; // Baseline niche affinity
  }

  // 2. Stage Compatibility (30% max)
  let stageScore = 0;
  let stageMatched = false;
  let stageReason = "";
  
  const circleText = `${circleNiche} ${circleDesc} ${circleName}`;
  const stagesList = userProfile.stages && userProfile.stages.length > 0 ? userProfile.stages : ["idea", "seed"];
  
  stagesList.forEach(stage => {
    const lowerStage = stage.toLowerCase();
    if (circleText.includes(lowerStage)) {
      stageScore = 30;
      stageMatched = true;
      stageReason = `Aligned with your ${stage} stage.`;
    }
  });
  
  if (!stageMatched) {
    // Check general stage indicators
    if (circleText.includes("early") || circleText.includes("mvp") || circleText.includes("launch")) {
      stageScore = 25;
      stageReason = "Aligned with early-stage builders.";
    } else if (circleText.includes("scaling") || circleText.includes("growth") || circleText.includes("series")) {
      stageScore = 20;
      stageReason = "Aligned with growth-stage builders.";
    } else {
      stageScore = 22; // baseline stage match
      stageReason = "Compatible with general founder stages.";
    }
  }

  // 3. Location/Affinity Fit (20% max)
  let locationScore = 15; // baseline affinity
  let locationReason = "Global networks access.";
  
  if (userProfile.location && circleText.includes(userProfile.location.toLowerCase())) {
    locationScore = 20;
    locationReason = `Strong local synergy in ${userProfile.location}.`;
  }

  const totalScore = Math.min(100, Math.max(50, nicheScore + stageScore + locationScore));
  
  return {
    score: totalScore,
    matchingTags: matchingTags.length > 0 ? matchingTags : ["Founders", circle.niche || "SaaS"],
    stageReason,
    locationReason,
    breakdown: {
      niche: nicheScore,
      stage: stageScore,
      location: locationScore
    }
  };
}

export function CirclesClient({ circles, joinedCircleIds, userId, userProfile }: CirclesClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showMyCircles, setShowMyCircles] = useState(false);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeMatchCircle, setActiveMatchCircle] = useState<Circle | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [niche, setNiche] = useState("AI SaaS");
  const [isPrivate, setIsPrivate] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Available categories
  const categories = ["all", ...Array.from(new Set(circles.map(c => c.niche).filter(Boolean)))];

  // Filtering
  const filteredCircles = circles.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (c.description || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || c.niche === selectedCategory;
    const matchesJoined = !showMyCircles || joinedCircleIds.includes(c.id) || c.owner?.id === userId;
    return matchesSearch && matchesCategory && matchesJoined;
  });

  const handleJoinCircle = (circleId: string) => {
    startTransition(async () => {
      const result = await joinCircleAction(circleId);
      if (result.error) {
        alert(result.error);
      }
    });
  };

  const handleLeaveCircle = (circleId: string) => {
    startTransition(async () => {
      const result = await leaveCircleAction(circleId);
      if (result.error) {
        alert(result.error);
      }
    });
  };

  const handleCreateCircle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setModalError(null);
    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("niche", niche);
    formData.append("is_private", isPrivate ? "true" : "false");

    startTransition(async () => {
      const result = await createCircleAction(formData);
      if (result.error) {
        setModalError(result.error);
      } else {
        setIsModalOpen(false);
        setName("");
        setDescription("");
        setNiche("AI SaaS");
        setIsPrivate(false);
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Premium Glassmorphic Banner */}
      <div className="relative overflow-hidden rounded-[2rem] border border-blue-500/10 dark:border-blue-500/20 bg-gradient-to-br from-blue-500/[0.03] via-transparent to-indigo-500/[0.03] dark:from-blue-950/[0.05] dark:to-indigo-950/[0.02] p-8 md:p-12 shadow-[0_20px_50px_-32px_rgba(37,99,235,0.12)] backdrop-blur-xl relative overflow-hidden">
        <div className="pointer-events-none absolute -right-[20%] -top-[40%] h-[300px] w-[300px] rounded-full bg-blue-500/10 blur-[100px]" />
        <div className="pointer-events-none absolute -left-[10%] -bottom-[30%] h-[250px] w-[250px] rounded-full bg-violet-500/10 blur-[90px]" />
        
        <div className="relative max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 dark:border-blue-900/40 bg-blue-50/80 dark:bg-blue-950/40 px-3.5 py-1 text-xs font-bold text-blue-700 dark:text-blue-400">
            <Sparkles className="h-3.5 w-3.5 text-blue-500" />
            <span>Niche Founder Networks</span>
          </div>
          <h1 className="font-display text-3xl font-black tracking-tight text-gradient sm:text-5xl">
            Founder Circles
          </h1>
          <p className="text-sm font-semibold leading-relaxed text-slate-500 dark:text-zinc-400 sm:text-base">
            Join private, high-traction peer circles. Share GTM playbooks, build in public, swap support, and accelerate trust with top builders.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Button
              onClick={() => setIsModalOpen(true)}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 text-sm font-bold text-white hover:from-blue-500 hover:to-indigo-500 shadow-[0_12px_24px_rgba(37,99,235,0.2)] active:scale-95 flex items-center gap-2 transition-all"
            >
              <Plus className="h-4.5 w-4.5" /> Create a Niche Circle
            </Button>
            <Link href="/dashboard/community">
              <Button
                variant="outline"
                className="rounded-xl border-border/80 bg-background/60 px-5 py-5 text-sm font-bold text-foreground hover:bg-background shadow-xs flex items-center gap-2 transition-all"
              >
                <Radio className="h-4 w-4 text-emerald-500" /> Live Chat Channels
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Control Deck (Filters & Search) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between premium-card p-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search circles by name or keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-card/50 pl-11 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-blue-500/50 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
          />
        </div>

        {/* View Switchers */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowMyCircles(false)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all duration-200 active:scale-95 border ${
              !showMyCircles 
                ? "border-blue-600/20 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_6px_16px_rgba(37,99,235,0.2)]" 
                : "border-zinc-200 dark:border-border/80 bg-white/50 dark:bg-zinc-900/60 text-muted-foreground hover:text-foreground hover:bg-white dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
            }`}
          >
            All Circles
          </button>
          <button
            onClick={() => setShowMyCircles(true)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all duration-200 active:scale-95 border ${
              showMyCircles 
                ? "border-blue-600/20 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_6px_16px_rgba(37,99,235,0.2)]" 
                : "border-zinc-200 dark:border-border/80 bg-white/50 dark:bg-zinc-900/60 text-muted-foreground hover:text-foreground hover:bg-white dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
            }`}
          >
            My Circles
          </button>
        </div>
      </div>

      {/* Categories Horizontal Scroll */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 hide-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-bold capitalize transition-all duration-200 active:scale-95 ${
              selectedCategory === cat
                ? "border-blue-600/20 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_6px_16px_rgba(37,99,235,0.2)]"
                : "border-zinc-200 dark:border-border/80 bg-white/50 dark:bg-zinc-900/60 text-muted-foreground hover:text-foreground hover:bg-white dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
            }`}
          >
            {cat === "all" ? "🌐 Explore All niches" : cat}
          </button>
        ))}
      </div>

      {/* Grid List */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filteredCircles.map((circle) => {
            const isOwner = circle.owner?.id === userId;
            const isMember = joinedCircleIds.includes(circle.id);
            const memberCount = (circle.members?.[0] as any)?.count ?? 1;

            return (
              <motion.div
                key={circle.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="group premium-card flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-orange-500/10 border border-orange-500/25 px-3 py-1 text-[10px] font-black text-orange-600 dark:text-orange-400 tracking-wider">
                        r/{circle.slug || circle.niche || "general"}
                      </span>
                      <button
                        onClick={() => setActiveMatchCircle(circle)}
                        className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 border border-violet-500/20 hover:bg-violet-500/20 px-2.5 py-1 text-[10px] font-extrabold text-violet-600 dark:text-violet-400 hover:scale-105 active:scale-95 transition-all shadow-[0_2px_10px_-4px_rgba(139,92,246,0.2)]"
                      >
                        <Sparkles className="h-2.5 w-2.5 text-violet-500 animate-pulse" />
                        <span>{calculateMatchScore(circle, userProfile).score}% Match</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
                      {circle.is_private ? (
                        <>
                          <Lock className="h-3 w-3" /> Private
                        </>
                      ) : (
                        <>
                          <Globe className="h-3 w-3" /> Public
                        </>
                      )}
                    </div>
                  </div>

                  <Link href={`/dashboard/communities/${circle.slug}`}>
                    <h3 className="mt-4 text-xl font-bold text-foreground hover:text-blue-600 dark:hover:text-blue-600 dark:text-blue-400 cursor-pointer transition-colors">
                      {circle.name}
                    </h3>
                  </Link>
                  
                  <p className="mt-2 text-xs text-muted-foreground line-clamp-3 leading-relaxed font-semibold">
                    {circle.description || "No description yet."}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-border/80 flex items-center justify-between">
                  {/* Meta Profile */}
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-border text-[10px] font-bold text-zinc-600 dark:text-zinc-400">
                      {circle.owner?.username?.[0]?.toUpperCase() || "C"}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-foreground truncate">
                        {isOwner ? "You (Owner)" : circle.owner?.full_name || circle.owner?.username || "Founder"}
                      </p>
                      <p className="text-[9px] text-muted-foreground flex items-center gap-1 font-bold">
                        <Users className="h-2.5 w-2.5" /> {memberCount} members
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  {isOwner ? (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <ShieldCheck className="h-3.5 w-3.5" /> Admin
                      </span>
                      <Link href={`/dashboard/communities/${circle.slug}`}>
                        <Button size="sm" variant="ghost" className="h-8.5 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-zinc-800 text-blue-500 flex items-center gap-1">
                          Hub <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  ) : isMember ? (
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => handleLeaveCircle(circle.id)}
                        disabled={isPending}
                        variant="ghost"
                        className="h-8.5 rounded-xl px-2.5 text-xs font-bold text-red-500 hover:text-red-400 hover:bg-red-500/10 border border-red-500/10 hover:border-red-500/20 flex items-center gap-1.5"
                      >
                        {isPending ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <>
                            <LogOut className="h-3 w-3" /> Leave
                          </>
                        )}
                      </Button>
                      <Link href={`/dashboard/communities/${circle.slug}`}>
                        <Button size="sm" className="h-8.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-500 flex items-center gap-1 px-3 shadow-xs">
                          Hub <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <Button
                      onClick={() => handleJoinCircle(circle.id)}
                      disabled={isPending}
                      className="h-8.5 rounded-xl px-4 text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-[0_6px_16px_rgba(37,99,235,0.2)] flex items-center gap-1.5 transition-all duration-200 active:scale-95"
                    >
                      {isPending ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <>
                          Join Circle <ArrowRight className="h-3 w-3" />
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredCircles.length === 0 && (
          <div className="col-span-full premium-card p-12 text-center">
            <Users className="mx-auto h-10 w-10 text-muted-foreground opacity-60 mb-3 animate-pulse" />
            <h4 className="text-sm font-bold text-foreground mb-1">No Circles Found</h4>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              We couldn&apos;t find any circles matching your criteria. Try adjusting your category or create a new circle!
            </p>
          </div>
        )}
      </div>

      {/* Creation Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/50 dark:bg-black/85 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-border/80 bg-white dark:bg-zinc-950 p-8 shadow-2xl backdrop-blur-2xl text-foreground"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-blue-500" /> Create a Niche Circle
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-full p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {modalError && (
                <div className="mb-4 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-xs font-semibold text-red-500 leading-relaxed">
                  {modalError}
                </div>
              )}

              <form onSubmit={handleCreateCircle} className="space-y-5">
                <div>
                  <label htmlFor="circle-name" className="block text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                    Circle Name
                  </label>
                  <input
                    id="circle-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. YC W26 Prep, SaaS India Swaps"
                    className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-card/50 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="circle-desc" className="block text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                    Description
                  </label>
                  <textarea
                    id="circle-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Explain the goal and momentum swap playbooks of this circle..."
                    rows={3}
                    className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-card/50 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="circle-niche" className="block text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                      Niche Category
                    </label>
                    <select
                      id="circle-niche"
                      value={niche}
                      onChange={(e) => setNiche(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 text-sm text-foreground focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                    >
                      <option value="AI SaaS">AI SaaS</option>
                      <option value="Regional">Regional</option>
                      <option value="Accelerator">Accelerator</option>
                      <option value="Student">Student</option>
                      <option value="Fintech">Fintech</option>
                      <option value="General">General</option>
                    </select>
                  </div>

                  <div className="flex flex-col justify-end pb-2">
                    <label className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isPrivate}
                        onChange={(e) => setIsPrivate(e.target.checked)}
                        className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-700 bg-white/50 dark:bg-card/50 text-blue-600 focus:ring-blue-600/10 focus:ring-offset-0"
                      />
                      <span className="text-sm font-bold text-foreground">Private Circle</span>
                    </label>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-border/80">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted font-bold"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isPending || !name.trim()}
                    className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold shadow-[0_6px_16px_rgba(37,99,235,0.2)] disabled:opacity-50 flex items-center gap-2 px-5 py-2.5"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Creating...
                      </>
                    ) : (
                      "Create Circle"
                    )}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Compatibility Breakdown Modal */}
      <AnimatePresence>
        {activeMatchCircle && (() => {
          const matchDetails = calculateMatchScore(activeMatchCircle, userProfile);
          const radius = 40;
          const circumference = 2 * Math.PI * radius;
          const strokeDashoffset = circumference - (circumference * matchDetails.score) / 100;

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveMatchCircle(null)}
                className="absolute inset-0 bg-black/60 dark:bg-black/90 backdrop-blur-md"
              />
              
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative w-full max-w-md overflow-hidden rounded-[2.5rem] border border-violet-500/20 dark:border-violet-500/30 bg-white/95 dark:bg-background/80 p-8 shadow-[0_24px_60px_-15px_rgba(139,92,246,0.3)] backdrop-blur-2xl text-foreground"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-black tracking-tight text-foreground flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-violet-500 animate-pulse" /> Compatibility Fit
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveMatchCircle(null)}
                    className="rounded-full p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex flex-col items-center text-center space-y-4 mb-6 p-4 rounded-[2rem] bg-gradient-to-b from-violet-500/[0.04] to-transparent border border-violet-500/10">
                  {/* SVG Radial Score */}
                  <div className="relative flex items-center justify-center h-28 w-28">
                    <svg className="w-full h-full -rotate-90">
                      <circle
                        cx="56"
                        cy="56"
                        r={radius}
                        className="stroke-zinc-100 dark:stroke-zinc-800/60 fill-none"
                        strokeWidth="8"
                      />
                      <motion.circle
                        cx="56"
                        cy="56"
                        r={radius}
                        className="stroke-violet-500 dark:stroke-violet-400 fill-none"
                        strokeWidth="8"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="text-2xl font-black text-violet-600 dark:text-violet-400">{matchDetails.score}%</span>
                      <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">Match Score</span>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-bold text-base text-foreground">{activeMatchCircle.name}</h4>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mt-0.5">{activeMatchCircle.niche} Circle</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Category Fit */}
                  <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-zinc-50 dark:bg-card/40 border border-zinc-100 dark:border-border/60">
                    <div className="flex items-center justify-between text-xs font-bold text-foreground">
                      <span className="flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-blue-500" /> Niche & Tag Similarity</span>
                      <span className="text-blue-500">{matchDetails.breakdown.niche}/50</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(matchDetails.breakdown.niche / 50) * 100}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="h-full bg-blue-500 rounded-full" 
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground font-semibold leading-relaxed mt-1">
                      Matches interests: <span className="text-violet-500 dark:text-violet-400 font-bold">{matchDetails.matchingTags.join(", ")}</span>.
                    </p>
                  </div>

                  {/* Stage Fit */}
                  <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-zinc-50 dark:bg-card/40 border border-zinc-100 dark:border-border/60">
                    <div className="flex items-center justify-between text-xs font-bold text-foreground">
                      <span className="flex items-center gap-1.5"><Rocket className="h-3.5 w-3.5 text-emerald-500" /> Stage Compatibility</span>
                      <span className="text-emerald-500">{matchDetails.breakdown.stage}/30</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(matchDetails.breakdown.stage / 30) * 100}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="h-full bg-emerald-500 rounded-full" 
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground font-semibold leading-relaxed mt-1">
                      {matchDetails.stageReason}
                    </p>
                  </div>

                  {/* Location Fit */}
                  <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-zinc-50 dark:bg-card/40 border border-zinc-100 dark:border-border/60">
                    <div className="flex items-center justify-between text-xs font-bold text-foreground">
                      <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-orange-500" /> Location Synergies</span>
                      <span className="text-orange-500">{matchDetails.breakdown.location}/20</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(matchDetails.breakdown.location / 20) * 100}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="h-full bg-orange-500 rounded-full" 
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground font-semibold leading-relaxed mt-1">
                      {matchDetails.locationReason}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border/80">
                  <Button
                    onClick={() => setActiveMatchCircle(null)}
                    className="w-full rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold py-2.5 text-xs"
                  >
                    Awesome, Got it
                  </Button>
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
