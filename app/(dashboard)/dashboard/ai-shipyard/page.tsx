import { redirect } from "next/navigation";
import Link from "next/link";
import { Cpu, Sparkles, Wrench } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { postRepository, profileRepository } from "@/src/config/dependencies";
import { CreatePost } from "@/components/social/CreatePost";
import { PostCard } from "@/components/social/PostCard";

export const metadata = {
  title: "AI Shipyard",
};

export default async function AIShipyardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await profileRepository.getProfileById(user.id);
  const { data: posts } = await postRepository.getPosts({ type: "ai_build", limit: 40 }, user.id);

  const tagMap = new Map<string, number>();
  posts.forEach((post) => {
    (post.ai_stack_tags || []).forEach((tag) => {
      const key = tag.trim().toLowerCase();
      if (!key) return;
      tagMap.set(key, (tagMap.get(key) || 0) + 1);
    });
  });

  const trendingTags = [...tagMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const withDemo = posts.filter((post) => Boolean(post.ai_demo_url)).length;
  const withRepo = posts.filter((post) => Boolean(post.ai_repo_url)).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 rounded-2xl border border-border/80 bg-card/85 p-5">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-400">
          <Cpu className="h-3.5 w-3.5" /> AI Community
        </p>
        <h1 className="mt-3 text-3xl font-bold text-foreground">AI Shipyard</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Discover AI tools, real use cases, working demos, and GitHub repos from the community.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/dashboard/feed" className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted">
            Back to Global Feed
          </Link>
          <span className="rounded-lg bg-muted px-3 py-1.5 text-xs font-semibold text-foreground">
            {posts.length} AI builds
          </span>
          <span className="rounded-lg bg-muted px-3 py-1.5 text-xs font-semibold text-foreground">
            {withDemo} with demos
          </span>
          <span className="rounded-lg bg-muted px-3 py-1.5 text-xs font-semibold text-foreground">
            {withRepo} with repos
          </span>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <CreatePost
            user={{
              username: profile?.username || user.email?.split("@")[0] || "builder",
              full_name: profile?.full_name || null,
              avatar_url: profile?.avatar_url || null,
            }}
          />
          <div className="space-y-3">
            {posts.length > 0 ? (
              posts.map((post) => <PostCard key={post.id} post={post} />)
            ) : (
              <div className="rounded-2xl border border-border/80 bg-card/85 p-8 text-center">
                <p className="text-base font-semibold text-foreground">No AI builds yet.</p>
                <p className="mt-1 text-sm text-muted-foreground">Be the first to share a tool, use case, and demo.</p>
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-border/80 bg-card/85 p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Sparkles className="h-4 w-4 text-brand-400" /> Trending Stacks
            </h2>
            <div className="flex flex-wrap gap-2">
              {trendingTags.length > 0 ? (
                trendingTags.map(([tag, count]) => (
                  <span key={tag} className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                    {tag} ({count})
                  </span>
                ))
              ) : (
                <p className="text-xs text-muted-foreground">No stack tags yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card/85 p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Wrench className="h-4 w-4 text-brand-400" /> Posting Format
            </h2>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>1. Toggle `Share AI Build` in composer</li>
              <li>2. Add tool name + use case</li>
              <li>3. Add demo and GitHub links</li>
              <li>4. Add stack tags (comma separated)</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
