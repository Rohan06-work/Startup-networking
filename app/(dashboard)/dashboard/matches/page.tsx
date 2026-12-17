import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getMyMatches } from "@/lib/queries/growth.queries";
import { RegenerateMatchesButton } from "@/components/shared/RegenerateMatchesButton";
import { MatchList } from "@/components/matches/MatchList";
import { Orbit, ArrowUpRight, Handshake, MessageSquare } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Founder Synergy Engine — Co-Founder & Collaborator Matches",
  description: "Algorithmic co-founder and collaborator alignment based on technical stack harmony, equity expectations, and commitment phase.",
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
      <header className="relative overflow-hidden rounded-3xl border border-border/80 bg-card/80 backdrop-blur-xl p-6 sm:p-8 shadow-soft mb-8 animate-fade-in text-left">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-blue-500/10 via-indigo-500/5 to-transparent blur-3xl pointer-events-none -z-10" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 shadow-2xs">
            <Orbit className="h-3.5 w-3.5 animate-spin-slow" /> Founder Synergy Engine™
          </span>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-foreground mt-3">
            Co-Founder &amp; Collaborator Matches
          </h1>
          <p className="mt-2 max-w-3xl text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed mb-6">
            Multi-variable co-founder alignment ranked by technical stack harmony, equity expectations, commitment phases, and verified work-style archetypes — updated in real time.
          </p>
          <div className="pt-1">
            <RegenerateMatchesButton />
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Scores rank likely relevance using your stated profile signals; they are not guarantees or automated hiring decisions.{" "}
            <Link href="/ai-transparency" className="font-bold text-primary hover:underline">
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
            <Link href={`/dashboard/matches?page=${prevPage}`} className="rounded-xl border border-border/80 bg-card/60 px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground hover:border-blue-500/30 transition-all shadow-xs">
              &larr; Prev Page
            </Link>
          ) : (
            <span />
          )}
          <span className="text-xs font-mono font-bold text-muted-foreground">Page {page}</span>
          {nextPage ? (
            <Link href={`/dashboard/matches?page=${nextPage}`} className="rounded-xl border border-border/80 bg-card/60 px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground hover:border-blue-500/30 transition-all shadow-xs">
              Next Page &rarr;
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}

      {/* Next Actions */}
      <div className="rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl p-6 sm:p-7 text-left mt-8 relative overflow-hidden shadow-soft">
        <h3 className="font-display font-black text-foreground text-base mb-1.5">Ecosystem Pipelines</h3>
        <p className="text-xs sm:text-sm text-muted-foreground font-medium mb-4 leading-relaxed max-w-2xl">
          Convert alignment metrics into mutual trust. Initiate a direct, connector-backed warm intro or message them to explore synergies.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <Link 
            href="/dashboard/warm-intros" 
            className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-card/80 px-4 py-2 text-xs font-bold text-foreground hover:border-violet-500/30 hover:text-violet-600 dark:hover:text-violet-400 transition-all shadow-2xs"
          >
            <Handshake className="h-4 w-4 text-violet-500" /> Request Warm Intro
          </Link>
          <Link 
            href="/dashboard/messages" 
            className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-card/80 px-4 py-2 text-xs font-bold text-foreground hover:border-blue-500/30 hover:text-blue-600 dark:hover:text-blue-400 transition-all shadow-2xs"
          >
            <MessageSquare className="h-4 w-4 text-blue-500" /> Start Direct Chat
          </Link>
        </div>
      </div>

    </div>
  );
}
