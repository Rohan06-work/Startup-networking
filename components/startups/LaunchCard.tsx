"use client";

import { motion } from "framer-motion";
import { LaunchWithDetails } from "@/src/domain/entities/Launch";
import { ChevronUp, MessageCircle, ExternalLink, Zap } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import Link from "next/link";
import { useState } from "react";

interface LaunchCardProps {
  launch: LaunchWithDetails;
  rank: number;
}

export function LaunchCard({ launch, rank }: LaunchCardProps) {
  const [votes, setVotes] = useState(launch.votes_count);
  const [hasVoted, setHasVoted] = useState(launch.has_voted);

  const handleVote = (e: React.MouseEvent) => {
    e.preventDefault();
    setHasVoted(!hasVoted);
    setVotes(hasVoted ? votes - 1 : votes + 1);
    // Call API here
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: rank * 0.05 }}
      className="glass-panel rounded-2xl p-4 border border-white/5 hover:border-brand-500/20 transition-all flex items-center gap-6 group"
    >
      <div className="text-2xl font-bold text-muted-foreground/30 w-8 text-center group-hover:text-brand-500/50 transition-colors">
        {rank}
      </div>

      <div className="h-16 w-16 rounded-xl bg-white/5 border border-white/10 flex-shrink-0 overflow-hidden">
        {launch.thumbnail_url ? (
          <img src={launch.thumbnail_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-brand-500/10">
            <Zap className="h-8 w-8 text-brand-400" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-bold text-white text-lg truncate group-hover:text-brand-400 transition-colors">
            {launch.title}
          </h3>
          <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">• {launch.startup.name}</span>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-1">
          {launch.tagline}
        </p>
        
        <div className="flex items-center gap-4 mt-2">
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-bold uppercase">
            <MessageCircle className="h-3 w-3" /> 24 comments
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-bold uppercase">
            <ExternalLink className="h-3 w-3" /> visit site
          </div>
        </div>
      </div>

      <button
        onClick={handleVote}
        className={`flex flex-col items-center justify-center w-16 h-16 rounded-xl border transition-all ${
          hasVoted 
            ? "bg-brand-500/20 border-brand-500/50 text-brand-400 shadow-lg shadow-brand-500/10" 
            : "bg-white/5 border-white/10 text-muted-foreground hover:border-brand-500/30 hover:text-white"
        }`}
      >
        <ChevronUp className={`h-6 w-6 ${hasVoted ? "animate-bounce" : ""}`} />
        <span className="text-sm font-bold">{votes}</span>
      </button>
    </motion.div>
  );
}
