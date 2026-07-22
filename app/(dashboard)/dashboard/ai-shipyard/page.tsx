import { redirect } from "next/navigation";
import Link from "next/link";
import { Cpu, ExternalLink, MessageSquare, Sparkles, SlidersHorizontal, ArrowLeft, ArrowUpRight, TrendingUp } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { postRepository, profileRepository } from "@/src/config/dependencies";
import { CreatePost } from "@/components/social/CreatePost";
import { PostCard } from "@/components/social/PostCard";
import { getRoadmapItems } from "@/lib/queries/growth.queries";

export const metadata = {
  title: "AI Shipyard",
};

export default async function AIShipyardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const lane = typeof params.lane === "string" ? params.lane : "all";
  const sort = typeof params.sort === "string" ? params.sort : "hot";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await profileRepository.getProfileById(user.id);
  const { data: posts } = await postRepository.getPosts({ type: "ai_build", limit: 40 }, user.id);
  const roadmapItems = await getRoadmapItems(user.id, 1, 100);
  const completedMilestones = roadmapItems.filter((item: any) => item.status === "done");

  const tagMap = new Map<string, number>();
  posts.forEach((post: any) => {
    (post.ai_stack_tags || []).forEach((tag: any) => {
      const key = String(tag).trim().toLowerCase();
      if (!key) return;
      tagMap.set(key, (tagMap.get(key) || 0) + 1);
    });
  });

  const trendingTags = [...tagMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const withDemo = posts.filter((post: any) => Boolean(post.ai_demo_url)).length;
  const withRepo = posts.filter((post: any) => Boolean(post.ai_repo_url)).length;
  const ideaPosts = posts.filter((post: any) => post.type !== "ai_build");
  const filteredPosts = posts.filter((post: any) => {
    if (lane === "all") return true;
    if (lane === "ideas") return post.type !== "ai_build";
    if (lane === "repos") return Boolean(post.ai_repo_url);
    if (lane === "demos") return Boolean(post.ai_demo_url);
    if (lane === "builds") return post.type === "ai_build";
    return true;
  });
  
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (sort === "new") return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    if (sort === "top") return b.likes_count + b.comments_count - (a.likes_count + a.comments_count);
    const scoreA = a.likes_count * 2 + a.comments_count * 3;
    const scoreB = b.likes_count * 2 + b.comments_count * 3;
    if (scoreB !== scoreA) return scoreB - scoreA;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
  
  const topDiscussions = [...posts]
    .sort((a, b) => b.comments_count + b.likes_count - (a.comments_count + a.likes_count))
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 animate-rise-in text-left">
      
      {/* 1. Header Banner */}
      <header className="premium-glass-card rounded-[2rem] p-6 sm:p-8 relative overflow-hidden mb-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/[0.04] blur-[80px] rounded-full pointer-events-none" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-violet-400">
            <Cpu className="h-4 w-4 text-violet-500 animate-pulse" /> AI Shipyard Command
          </span>
          <h1 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-4xl mt-4">
            Build In Public. Ship Daily.
          </h1>
          <p className="mt-2.5 max-w-3xl text-sm font-semibold text-zinc-400 leading-relaxed">
            The playground for vibe coders. Share live demo previews, upvote open repos, and trade rapid execution feedback with active peer builders.
          </p>
          
          <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs font-black uppercase tracking-wider text-muted-foreground">
            <span className="rounded-full bg-card/75 dark:bg-zinc-900/60 border border-border/70 px-4 py-1.5 text-foreground/80 dark:text-zinc-300">
              ⚡ {posts.length} builds
            </span>
            <span className="rounded-full bg-card/75 dark:bg-zinc-900/60 border border-border/70 px-4 py-1.5 text-foreground/80 dark:text-zinc-300">
              💻 {withRepo} repos
            </span>
            <span className="rounded-full bg-card/75 dark:bg-zinc-900/60 border border-border/70 px-4 py-1.5 text-foreground/80 dark:text-zinc-300">
              📹 {withDemo} demos
            </span>
            <span className="rounded-full bg-card/75 dark:bg-zinc-900/60 border border-border/70 px-4 py-1.5 text-foreground/80 dark:text-zinc-300">
              💡 {ideaPosts.length} ideas
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link 
              href="/dashboard/feed" 
              className="rounded-xl border border-border bg-card/65 dark:bg-zinc-900/60 px-4.5 py-2.5 text-xs font-bold text-muted-foreground hover:bg-muted dark:hover:bg-zinc-800 transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Global
            </Link>
            <a 
              href="#shipyard-composer" 
              className="rounded-xl bg-violet-600 px-4.5 py-2.5 text-xs font-bold text-white shadow-[0_12px_24px_-18px_rgba(139,92,246,0.6)] hover:bg-violet-700 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 text-white animate-pulse" /> Start Shipping
            </a>
          </div>
        </div>
      </header>

      {/* Grid structure */}
      <div className="grid gap-6 lg:grid-cols-12">
        
        {/* Left Column: Feeds & Filtering */}
        <div className="space-y-6 lg:col-span-8">
          
          {/* Lanes Filter Panel */}
          <div className="premium-glass-card rounded-[2rem] p-5">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-zinc-500">
                <SlidersHorizontal className="h-4 w-4 text-zinc-600" /> Filter Lanes
              </span>
              <div className="flex flex-wrap gap-2 flex-1">
                {[
                  { key: "all", label: "All Activity" },
                  { key: "ideas", label: "Ideas" },
                  { key: "builds", label: "AI Builds" },
                  { key: "repos", label: "Repos" },
                  { key: "demos", label: "Demos" },
                ].map((item) => (
                  <Link
                    key={item.key}
                    href={`/dashboard/ai-shipyard?lane=${item.key}&sort=${sort}`}
                    className={`rounded-full border px-3.5 py-2 text-xs font-bold transition-all ${
                      lane === item.key
                        ? "border-violet-500/20 bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-[0_6px_16px_rgba(139,92,246,0.25)] hover:scale-[1.02]"
                        : "border-border/80 bg-background/55 text-muted-foreground hover:text-foreground hover:border-border"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            
            <div className="flex items-center gap-4 border-t border-white/5 pt-4 mt-4">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-zinc-500">
                <TrendingUp className="h-4 w-4 text-zinc-600" /> Sort Order
              </span>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "hot", label: "Hot & Popular" },
                  { key: "new", label: "Fresh Releases" },
                  { key: "top", label: "Top Discussions" },
                ].map((item) => (
                  <Link
                    key={item.key}
                    href={`/dashboard/ai-shipyard?lane=${lane}&sort=${item.key}`}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                      sort === item.key
                        ? "border-blue-500/20 bg-blue-600/10 text-blue-400"
                        : "border-border/80 bg-background/55 text-muted-foreground hover:text-foreground hover:border-border"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Launch Input section */}
          <div id="shipyard-composer">
            <CreatePost
              user={{
                username: profile?.username || user.email?.split("@")[0] || "builder",
                full_name: profile?.full_name || null,
                avatar_url: profile?.avatar_url || null,
              }}
              defaultAiBuild
              contextLabel="Shipyard Composer"
              placeholder="What are you vibe coding today? Share repo URLs, live demo previews, and request active peer feedback..."
              completedMilestones={completedMilestones}
            />
          </div>

          {/* Sorted Posts List */}
          <div className="space-y-4">
            {sortedPosts.length > 0 ? (
              sortedPosts.map((post) => <PostCard key={post.id} post={post} />)
            ) : (
              <div className="premium-glass-card rounded-[2rem] p-10 text-center">
                <p className="text-sm font-bold text-white">No updates in this lane yet</p>
                <p className="mt-1 text-xs text-zinc-550">Switch lanes or start the momentum with a new build log!</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Trending AI Stacks & Discussions */}
        <aside className="space-y-6 lg:col-span-4">
          
          {/* Top Discussions Panel */}
          <div className="premium-glass-card rounded-[2rem] p-5 text-left">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-black uppercase tracking-widest text-zinc-400">
              <MessageSquare className="h-4 w-4 text-violet-500" /> Hot Discussions
            </h2>
            <div className="space-y-3">
              {topDiscussions.length > 0 ? (
                topDiscussions.map((post, index) => (
                  <Link
                    key={`top-${post.id}`}
                    href={`/dashboard/feed/${post.id}`}
                    className="group block rounded-xl border border-border bg-background/55 dark:bg-zinc-950/20 p-3.5 hover:border-blue-500/20 dark:hover:border-blue-500/30 hover:bg-card transition-all text-left"
                  >
                    <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">#{index + 1} by @{post.author.username}</p>
                    <p className="line-clamp-2 text-xs font-bold text-foreground/90 mt-1 leading-relaxed group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {post.content}
                    </p>
                    <p className="mt-2 text-[10px] font-bold text-muted-foreground">
                      💚 {post.likes_count} likes • 💬 {post.comments_count} replies
                    </p>
                  </Link>
                ))
              ) : (
                <p className="text-xs font-semibold text-zinc-600">No active discussions yet.</p>
              )}
            </div>
          </div>

          {/* Dynamic Stacks list */}
          <div className="premium-glass-card rounded-[2rem] p-5 text-left">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-black uppercase tracking-widest text-zinc-400">
              <Sparkles className="h-4 w-4 text-violet-400 animate-pulse" /> Trending AI Stacks
            </h2>
            <div className="flex flex-wrap gap-2 mb-4">
              {trendingTags.length > 0 ? (
                trendingTags.map(([tag, count]) => (
                  <span 
                    key={tag} 
                    className="rounded-lg bg-background border border-border px-2.5 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground hover:border-violet-500/25 transition-all cursor-pointer"
                  >
                    {tag} <span className="text-[10px] font-mono text-muted-foreground/60 font-black ml-0.5">({count})</span>
                  </span>
                ))
              ) : (
                <p className="text-xs font-semibold text-zinc-600">No stack tags logged yet.</p>
              )}
            </div>
            <p className="text-[10.5px] text-zinc-550 leading-relaxed font-semibold">
              Post formatting: problem &rarr; stack approach &rarr; live result. Always link a direct demo sandbox for maximal peer visibility.
            </p>
          </div>
        </aside>

      </div>
    </div>
  );
}
