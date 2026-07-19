"use client";

import { useEffect, useState } from "react";
import { Zap, ExternalLink, Star, GitFork } from "lucide-react";
import { PostWithAuthor } from "@/src/domain/entities/Post";
import { PostAiReview } from "./PostAiReview";

interface PostAiBuildSectionProps {
  post: PostWithAuthor;
}

export function PostAiBuildSection({ post }: PostAiBuildSectionProps) {
  const [githubStats, setGithubStats] = useState<{ stars: number; forks: number; language: string } | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!post.ai_repo_url) return;
    const match = post.ai_repo_url.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) return;
    const owner = match[1];
    const repo = match[2].replace(/\.git$/, "");
    fetch(`https://api.github.com/repos/${owner}/${repo}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch repo");
        return res.json();
      })
      .then((data) => {
        setGithubStats({
          stars: data.stargazers_count,
          forks: data.forks_count,
          language: data.language,
        });
      })
      .catch((err) => console.error("Error fetching github stats:", err));
  }, [post.ai_repo_url]);

  if (!(post.type === "ai_build" || post.ai_tool_name || post.ai_use_case || post.ai_demo_url || post.ai_repo_url)) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="mt-4 relative overflow-hidden rounded-2xl border border-blue-500/10 dark:border-blue-400/15 bg-gradient-to-b from-blue-50/20 to-blue-50/[0.02] dark:from-blue-950/10 dark:to-blue-950/[0.02] p-5 backdrop-blur-md shadow-sm">
        <div className="absolute -top-4 -right-4 p-4 opacity-5 blur-sm pointer-events-none">
          <Zap className="h-32 w-32 text-blue-500" />
        </div>
        <div className="flex items-center gap-2 mb-3.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <Zap className="h-3.5 w-3.5 fill-current" />
          </span>
          <p className="text-[10px] uppercase tracking-[0.18em] text-blue-700 dark:text-blue-400 font-black">AI Shipyard Build</p>
        </div>
        <div className="space-y-3.5 text-sm relative z-10">
          {post.ai_tool_name && (
            <div className="flex flex-col gap-0.5">
              <span className="text-[9px] uppercase tracking-wider text-blue-600/70 dark:text-blue-400/70 font-black">Tool Name</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-400 font-black text-[16px] tracking-tight">{post.ai_tool_name}</span>
            </div>
          )}
          {post.ai_use_case && (
            <div className="flex flex-col gap-0.5 mt-1.5">
              <span className="text-[9px] uppercase tracking-wider text-blue-600/70 dark:text-blue-400/70 font-black">Use Case</span>
              <div className="border border-blue-500/10 dark:border-blue-400/10 bg-white/40 dark:bg-zinc-900/40 p-3 rounded-xl">
                <span className="text-slate-700 dark:text-zinc-300 leading-relaxed font-semibold text-[13px]">{post.ai_use_case}</span>
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-2 pt-2">
            {post.ai_demo_url && (
              <>
                <a href={post.ai_demo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-[0_4px_12px_rgba(37,99,235,0.2)] hover:from-blue-500 hover:to-indigo-500 hover:scale-[1.03] active:scale-[0.98] transition-all">
                  View Demo <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 px-3.5 py-2 text-xs font-bold text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:scale-[1.03] active:scale-[0.98] transition-all"
                >
                  {showPreview ? "Hide Preview" : "Show Preview"}
                </button>
              </>
            )}
            {post.ai_repo_url && (
              <a href={post.ai_repo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 px-3.5 py-2 text-xs font-bold text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:scale-[1.03] active:scale-[0.98] transition-all">
                GitHub Repo <ExternalLink className="h-3.5 w-3.5" />
                {githubStats && (
                  <span className="ml-1.5 flex items-center gap-1 border-l border-slate-300 dark:border-zinc-700 pl-1.5 text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold">
                    <Star className="h-3 w-3 text-amber-500 fill-amber-500/10" /> {githubStats.stars}
                    <GitFork className="h-3 w-3 text-blue-500 ml-0.5" /> {githubStats.forks}
                    {githubStats.language && <span className="ml-1 rounded bg-slate-100 dark:bg-zinc-850 px-1 py-0.2">{githubStats.language}</span>}
                  </span>
                )}
              </a>
            )}
          </div>

          {showPreview && post.ai_demo_url && (
            <div className="mt-3 relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-slate-50 dark:bg-zinc-950/20">
              <img
                src={`https://api.microlink.io/?url=${encodeURIComponent(post.ai_demo_url)}&screenshot=true&embed=screenshot.url`}
                alt="Live Demo Preview"
                className="h-full w-full object-cover"
                loading="lazy"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
            </div>
          )}
          
          {(post.ai_stack_tags?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-3 border-t border-blue-500/10 dark:border-blue-400/10 mt-3">
              {post.ai_stack_tags!.slice(0, 6).map((tag) => (
                <span key={tag} className="rounded-full border border-blue-500/10 dark:border-blue-400/10 bg-blue-500/5 dark:bg-blue-400/5 px-2.5 py-0.5 text-[9px] font-bold text-blue-600 dark:text-blue-400 shadow-xs">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <PostAiReview postId={post.id} stackTags={post.ai_stack_tags || []} content={post.content} />
    </div>
  );
}
