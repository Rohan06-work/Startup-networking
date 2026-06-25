import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getMyMatches } from "@/lib/queries/growth.queries";
import { RegenerateMatchesButton } from "@/components/shared/RegenerateMatchesButton";
import { MatchList } from "@/components/matches/MatchList";
import { Orbit, ArrowUpRight, Handshake, MessageSquare } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Smart Matches",
};

export default async function MatchesPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  const page = Math.max(1, Number(params?.page || "1") || 1);
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: userTagsRaw } = await supabase
    .from("profile_tags")
    .select("tag:tags(name)")
    .eq("profile_id", user.id);
  const userTags = userTagsRaw?.map((t: any) => t.tag?.name).filter(Boolean) || [];

  const matches = await getMyMatches(user.id, page, 20);
  const hasNextPage = matches.length === 20;
  const prevPage = page > 1 ? page - 1 : null;
  const nextPage = hasNextPage ? page + 1 : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 animate-rise-in text-left">
      
      {/* Header Banner */}
      <header className="premium-glass-card rounded-[2rem] p-6 sm:p-8 relative overflow-hidden mb-8 animate-fade-in text-left">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/[0.03] blur-[80px] rounded-full pointer-events-none" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-blue-500 dark:text-blue-400">
            <Orbit className="h-4 w-4 animate-spin-slow" /> Synergy Alignment
          </span>
          <h1 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-4xl mt-4">
            Smart Matches
          </h1>
          <p className="mt-2.5 max-w-3xl text-sm font-semibold text-zinc-650 dark:text-zinc-400 leading-relaxed mb-6">
            High-signal collaborator, startup, and opportunity recommendations. Calibrated in real time by your semantic Jaccard and complementary skill profiles.
          </p>
          <div className="pt-2">
            <RegenerateMatchesButton />
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Scores rank likely relevance using your stated profile signals; they are not guarantees or automated hiring decisions.{" "}
            <Link href="/ai-transparency" className="font-black text-blue-600 hover:underline">
              How suggestions work
            </Link>
          </p>
        </div>
      </header>

      {/* Matches List Grid (Client component with interactive outreach modal) */}
      <MatchList initialMatches={matches} currentUserTags={userTags} />

      {/* Pagination */}
      {matches.length > 0 && (
        <div className="mt-8 flex items-center justify-between">
          {prevPage ? (
            <Link href={`/dashboard/matches?page=${prevPage}`} className="rounded-xl border border-border bg-white/40 dark:bg-zinc-900/20 px-4.5 py-2 text-xs font-bold text-muted-foreground hover:text-foreground hover:border-blue-500/20 transition-all">
              &larr; Prev Page
            </Link>
          ) : (
            <span />
          )}
          <span className="text-xs font-mono font-bold text-muted-foreground">Page {page}</span>
          {nextPage ? (
            <Link href={`/dashboard/matches?page=${nextPage}`} className="rounded-xl border border-border bg-white/40 dark:bg-zinc-900/20 px-4.5 py-2 text-xs font-bold text-muted-foreground hover:text-foreground hover:border-blue-500/20 transition-all">
              Next Page &rarr;
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}

      {/* Next Actions */}
      <div className="aurora-border rounded-[2rem] border border-blue-500/20 bg-blue-500/[0.01] dark:bg-blue-950/[0.02] p-6 text-left mt-8 relative overflow-hidden">
        <h3 className="font-display font-black text-slate-900 dark:text-white text-base mb-2">Ecosystem Pipelines</h3>
        <p className="text-xs text-zinc-650 dark:text-zinc-400 font-semibold mb-4 leading-relaxed">
          Convert alignment metrics into mutual trust. Initiate a direct, connector-backed warm intro or message them to explore synergies.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <Link 
            href="/dashboard/warm-intros" 
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white/50 dark:bg-zinc-900/60 px-4 py-2.5 text-xs font-bold text-slate-800 dark:text-zinc-200 hover:border-violet-500/20 hover:text-violet-650 dark:hover:text-violet-400 transition-all"
          >
            <Handshake className="h-4 w-4" /> Request Warm Intro
          </Link>
          <Link 
            href="/dashboard/messages" 
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white/50 dark:bg-zinc-900/60 px-4 py-2.5 text-xs font-bold text-slate-800 dark:text-zinc-200 hover:border-blue-500/20 hover:text-blue-650 dark:hover:text-blue-400 transition-all"
          >
            <MessageSquare className="h-4 w-4" /> Start Direct Chat
          </Link>
        </div>
      </div>

    </div>
  );
}
