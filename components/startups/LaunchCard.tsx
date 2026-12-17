"use client";

import { motion, AnimatePresence } from "framer-motion";
import { LaunchWithDetails } from "@/src/domain/entities/Launch";
import { ChevronUp, MessageCircle, ExternalLink, Zap, Plus, Send, X, Flame } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import Link from "next/link";
import { useState, useTransition, useEffect } from "react";
import { toggleLaunchVote, registerLaunchClick, addLaunchComment, updateLaunchMilestone } from "@/lib/actions/launch.actions";
import { createClient } from "@/lib/supabase/client";

interface LaunchCardProps {
  launch: LaunchWithDetails & {
    milestones_logs?: Array<{ text: string; created_at: string }>;
    clicks_count?: number;
    comments_count?: number;
  };
  rank: number;
  currentUserId?: string;
}

export function LaunchCard({ launch, rank, currentUserId }: LaunchCardProps) {
  const [votes, setVotes] = useState(launch.votes_count);
  const [hasVoted, setHasVoted] = useState(launch.has_voted);
  const [clicks, setClicks] = useState(launch.clicks_count || 0);
  const [isPending, startTransition] = useTransition();

  // AMA Comments State
  const [showAma, setShowAma] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);

  // Milestone Update State
  const [milestones, setMilestones] = useState<any[]>(launch.milestones_logs || []);
  const [newMilestoneText, setNewMilestoneText] = useState("");
  const [showMilestoneInput, setShowMilestoneInput] = useState(false);

  const isOwner = currentUserId === launch.founder_id;

  const handleVote = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isPending) return;

    // Optimistic UI updates
    const previousVoted = hasVoted;
    const previousVotes = votes;
    setHasVoted(!hasVoted);
    setVotes(hasVoted ? votes - 1 : votes + 1);

    startTransition(async () => {
      const res = await toggleLaunchVote(launch.id);
      if (res.error) {
        setHasVoted(previousVoted);
        setVotes(previousVotes);
        alert(res.error);
      } else if (res.data) {
        setHasVoted(res.data.voted);
        setVotes(res.data.votes_count);
      }
    });
  };

  const handleVisit = () => {
    setClicks((c: number) => c + 1);
    void registerLaunchClick(launch.id);
  };

  const fetchComments = async () => {
    setLoadingComments(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("launch_comments")
      .select("*, profile:profiles(full_name, username, avatar_url)")
      .eq("launch_id", launch.id)
      .order("created_at", { ascending: true });
    setComments(data || []);
    setLoadingComments(false);
  };

  useEffect(() => {
    if (showAma) {
      void fetchComments();
    }
  }, [showAma]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const text = newComment.trim();
    setNewComment("");

    const res = await addLaunchComment(launch.id, text);
    if (res.error) {
      alert(res.error);
    } else {
      void fetchComments();
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestoneText.trim()) return;

    const text = newMilestoneText.trim();
    setNewMilestoneText("");
    setShowMilestoneInput(false);

    const res = await updateLaunchMilestone(launch.id, text);
    if (res.error) {
      alert(res.error);
    } else {
      setMilestones((prev) => [...prev, { text, created_at: new Date().toISOString() }]);
    }
  };

  const ctr = votes > 0 ? ((clicks / votes) * 100).toFixed(1) : "0.0";

  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: rank * 0.05 }}
        className="glass-panel rounded-2xl p-5 border border-white/5 hover:border-brand-500/20 transition-all flex flex-col gap-4 group"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            {/* Rank display with dynamic colors */}
            <div className={`text-sm font-black w-8 h-8 rounded-full flex items-center justify-center shrink-0 border select-none ${
              rank === 1 ? "bg-amber-500/10 border-amber-500/30 text-amber-500 shadow-md shadow-amber-500/10" :
              rank === 2 ? "bg-slate-350/15 border-slate-350/30 text-muted-foreground" :
              rank === 3 ? "bg-amber-700/15 border-amber-700/30 text-amber-600" :
              "bg-white/5 border-white/10 text-muted-foreground"
            }`}>
              {rank}
            </div>

            <div className="h-14 w-14 rounded-xl bg-white/5 border border-white/10 shrink-0 overflow-hidden relative">
              {launch.thumbnail_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={launch.thumbnail_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-brand-500/10">
                  <Zap className="h-7 w-7 text-brand-400" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0 text-left">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
                <h3 className="font-bold text-foreground text-base truncate group-hover:text-brand-400 transition-colors">
                  {launch.title}
                </h3>
                <span className="text-[10px] text-zinc-500 uppercase font-black tracking-wider">• {launch.startup.name}</span>
                
                {launch.trending_score && launch.trending_score > 0 && (
                  <span className="inline-flex items-center gap-1 rounded bg-orange-500/10 border border-orange-500/25 px-1.5 py-0.5 text-[9px] font-black uppercase text-orange-400">
                    <Flame className="h-3 w-3 animate-pulse text-orange-500" /> Hotness {Math.round(launch.trending_score)}
                  </span>
                )}
              </div>
              
              <p className="text-xs text-muted-foreground line-clamp-1 leading-relaxed">
                {launch.tagline}
              </p>
              
              <div className="flex flex-wrap items-center gap-4 mt-2.5">
                {launch.founder && (
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground dark:text-zinc-500 uppercase tracking-wide">
                    <Avatar className="h-4 w-4 border border-border/80">
                      <AvatarImage src={launch.founder.avatar_url || undefined} alt={launch.founder.username || "Founder"} />
                      <AvatarFallback className="bg-muted text-[8px] font-bold text-foreground">
                        {(launch.founder.username || "F").slice(0, 1).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span>by @{launch.founder.username}</span>
                  </div>
                )}
                
                <button 
                  onClick={() => setShowAma(true)} 
                  className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-bold uppercase hover:text-foreground transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-blue-500" /> {launch.comments_count || 0} AMA Comments
                </button>
                {launch.product_url && (
                  <a 
                    href={launch.product_url} 
                    target="_blank" 
                    rel="noreferrer" 
                    onClick={handleVisit}
                    className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-bold uppercase hover:text-foreground transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-brand-400" /> visit site
                  </a>
                )}
                {isOwner && (
                  <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 text-[9px] font-black uppercase text-blue-600 dark:text-blue-400 flex items-center gap-1">
                    CTR: {ctr}% ({clicks} clicks)
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={handleVote}
            disabled={isPending}
            className={`flex flex-row sm:flex-col items-center justify-center w-full sm:w-16 h-12 sm:h-16 rounded-xl border gap-1.5 shrink-0 transition-all ${
              hasVoted 
                ? "bg-brand-500/20 border-brand-500/50 text-brand-400 shadow-lg shadow-brand-500/10" 
                : "bg-white/5 border-white/10 text-muted-foreground hover:border-brand-500/30 hover:text-foreground"
            }`}
          >
            <ChevronUp className={`h-5 w-5 sm:h-6 sm:w-6 ${hasVoted ? "animate-bounce text-brand-400" : ""}`} />
            <span className="text-sm font-black">{votes}</span>
          </button>
        </div>

        {/* Post-Launch Milestones Timeline */}
        {milestones.length > 0 && (
          <div className="border-t border-white/5 pt-3.5 mt-1.5 text-left pl-14">
            <span className="text-[9px] font-black uppercase tracking-wider text-amber-500 flex items-center gap-1 mb-2">
              <Flame className="h-3.5 w-3.5 text-amber-500 animate-pulse" /> Launch Timeline Updates
            </span>
            <div className="space-y-2 border-l border-white/10 pl-3">
              {milestones.map((m, idx) => (
                <div key={idx} className="relative text-xs">
                  <div className="absolute -left-[16px] top-1.5 h-2 w-2 rounded-full bg-amber-500 border border-zinc-950" />
                  <span className="font-bold text-zinc-200">{m.text}</span>
                  <span className="text-[10px] text-zinc-500 ml-2 font-mono">
                    ({new Date(m.created_at).toLocaleDateString()})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add Milestone Update (Owner only) */}
        {isOwner && (
          <div className="pl-14 text-left">
            {!showMilestoneInput ? (
              <button
                onClick={() => setShowMilestoneInput(true)}
                className="text-[10px] font-black text-brand-400 hover:text-brand-300 uppercase flex items-center gap-1"
              >
                <Plus className="h-3 w-3" /> Add Launch Update
              </button>
            ) : (
              <form onSubmit={handleAddMilestone} className="flex gap-2 max-w-md mt-1">
                <input
                  value={newMilestoneText}
                  onChange={(e) => setNewMilestoneText(e.target.value)}
                  placeholder="e.g. Hit $1k MRR! / Launched v2"
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-foreground outline-none focus:border-brand-500/30"
                />
                <Button type="submit" size="sm" className="bg-brand-600 hover:bg-brand-700 text-white font-bold h-7 px-3 text-[10px]">
                  Add
                </Button>
                <button type="button" onClick={() => setShowMilestoneInput(false)} className="text-zinc-500 hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        )}
      </motion.div>

      {/* Maker AMA Comment Panel Slide-Out Drawer */}
      <AnimatePresence>
        {showAma && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full max-w-lg bg-card dark:bg-zinc-950 border-l border-border/80 p-6 flex flex-col h-full shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-border/80 pb-4 mb-4">
                <div>
                  <h3 className="font-display font-black text-lg text-foreground">Maker AMA Session</h3>
                  <p className="text-xs text-muted-foreground">{launch.title} Curated AMA Thread</p>
                </div>
                <button onClick={() => setShowAma(false)} className="p-1.5 rounded-lg bg-card/80 dark:bg-zinc-900 text-zinc-400 hover:text-foreground transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Comments Feed */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar text-left">
                {loadingComments ? (
                  <div className="text-center py-8 text-xs text-zinc-500">Loading AMA conversations...</div>
                ) : comments.length === 0 ? (
                  <div className="text-center py-16 text-xs text-zinc-500">No questions asked yet. Be the first to ask the maker!</div>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="bg-white/[0.02] border border-zinc-850 p-3.5 rounded-xl space-y-2">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7 border border-border/80">
                          <AvatarImage src={c.profile?.avatar_url || ""} />
                          <AvatarFallback className="bg-zinc-800 text-[10px] text-zinc-400 font-bold">
                            {c.profile?.full_name?.[0] || c.profile?.username?.[0] || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-xs font-bold text-foreground">
                            {c.profile?.full_name || `@${c.profile?.username}`}
                            {c.profile_id === launch.founder_id && (
                              <span className="ml-1.5 rounded-md bg-amber-500/10 border border-amber-500/20 px-1 py-0.5 text-[8px] font-black uppercase tracking-wider text-amber-500">Maker</span>
                            )}
                          </p>
                          <p className="text-[8.5px] text-zinc-500 font-mono">{new Date(c.created_at).toLocaleTimeString()}</p>
                        </div>
                      </div>
                      <p className="text-xs text-zinc-300 font-medium pl-9 leading-relaxed">{c.content}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Comment Input */}
              <form onSubmit={handlePostComment} className="border-t border-border/80 pt-4 mt-4 flex gap-2">
                <input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Ask the maker a technical or business question..."
                  className="flex-1 bg-card/80 dark:bg-zinc-900 border border-zinc-850 rounded-xl px-4 py-2.5 text-xs text-foreground outline-none focus:border-brand-500/40"
                />
                <Button type="submit" size="icon" className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl h-9.5 w-9.5 shrink-0 shadow-md">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
