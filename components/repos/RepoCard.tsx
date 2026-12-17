"use client";

import { motion } from "framer-motion";
import { RepositoryWithOwner } from "@/src/domain/entities/Repository";
import { Star, GitFork, Github, Code2, Globe, ShieldCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";

export function RepoCard({ repo }: { repo: RepositoryWithOwner }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
      className="glass-panel rounded-3xl p-6 border border-white/5 hover:border-brand-500/30 transition-all flex flex-col h-full group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-zinc-800 to-black border border-white/10 flex items-center justify-center">
          <Code2 className="h-6 w-6 text-brand-400" />
        </div>
        <div className="flex gap-2">
          <a href={repo.github_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all">
            <Github className="h-4 w-4" />
          </a>
          {repo.demo_url && (
            <a href={repo.demo_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all">
              <Globe className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>

      <div className="flex-1">
        <Link href={`/dashboard/repos/${repo.id}`} className="block">
          <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-brand-400 transition-colors">
            {repo.name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
            {repo.description}
          </p>
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {repo.tech_stack.slice(0, 3).map((tech) => (
          <span key={tech} className="px-2 py-1 rounded-md bg-brand-500/10 text-brand-400 text-[10px] font-bold uppercase tracking-wider">
            {tech}
          </span>
        ))}
      </div>

      <div className="pt-4 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {repo.demo_url ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-500">
              <ShieldCheck className="h-3.5 w-3.5" />
              Live Demo Verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-400">
              <Github className="h-3.5 w-3.5" />
              Source Linked
            </span>
          )}
          <div className="flex items-center gap-1 text-xs text-muted-foreground font-medium">
            <Star className="h-3.5 w-3.5 text-yellow-500/80" />
            {repo.stars_count}
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground font-medium">
            <GitFork className="h-3.5 w-3.5 text-brand-400" />
            {repo.forks_count}
          </div>
        </div>
        
        <Link href={`/dashboard/founders/${repo.owner.username}`} className="flex items-center gap-2 group/author">
          <Avatar className="h-6 w-6 border border-white/10">
            <AvatarImage src={repo.owner.avatar_url || ""} />
            <AvatarFallback className="text-[8px] bg-brand-500/10 text-brand-400">
              {repo.owner.username[0]}
            </AvatarFallback>
          </Avatar>
          <span className="text-[10px] font-bold text-muted-foreground group-hover/author:text-foreground transition-colors">
            @{repo.owner.username}
          </span>
        </Link>
      </div>
    </motion.div>
  );
}
