import { redirect } from "next/navigation";
import { launchRepository } from "@/src/config/dependencies";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getOwnedStartups } from "@/lib/queries/growth.queries";
import { LaunchpadClient } from "@/components/startups/LaunchpadClient";
import { Rocket, Trophy, TrendingUp } from "lucide-react";

export const metadata = {
  title: "The Launchpad",
};

export default async function LaunchesPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // SupabaseLaunchRepository already sorts by trending decay score
  const launches = await launchRepository.getLaunches();
  const ownedStartups = await getOwnedStartups(user.id);

  return (
    <div className="max-w-5xl mx-auto py-12 px-6 lg:px-8 text-left animate-rise-in">
      {/* Header */}
      <div className="text-center mb-16 relative overflow-hidden p-8 rounded-3xl border border-white/5 bg-white/[0.01]">
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-brand-500/5 blur-[90px] rounded-full pointer-events-none" />
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-[10px] font-black uppercase tracking-widest mb-6">
          <Rocket className="h-4 w-4" /> The Launchpad
        </div>
        <h1 className="text-5xl md:text-6xl font-display font-black text-foreground mb-6">
          Today's <span className="brand-gradient">Top Products</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          The best new startups and tools, curated by the community using our hotness decay algorithm. Upvote, comment on Maker AMAs, and follow milestones live.
        </p>
      </div>

      {/* Main Client-Side Launchpad Component */}
      <LaunchpadClient
        initialLaunches={launches}
        ownedStartups={ownedStartups}
        currentUserId={user.id}
      />

      {/* Hall of Fame Snippet */}
      <div className="mt-20 p-8 md:p-12 glass-panel rounded-[2rem] border border-amber-300/10 bg-gradient-to-br from-amber-300/[0.02] to-transparent flex flex-col md:flex-row items-center gap-8 md:gap-12 text-left">
        <div className="h-20 w-20 md:h-24 md:w-24 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 shrink-0">
          <Trophy className="h-10 w-10 md:h-12 md:w-12 text-amber-500" />
        </div>
        <div>
          <h3 className="text-xl md:text-2xl font-bold text-foreground mb-2">Build in Public, Get Discovered</h3>
          <p className="text-muted-foreground text-sm md:text-base mb-4 leading-relaxed">
            Startups on StartupSync share incremental milestones and launch live AMAs to connect with early adopters, partners, and founding engineers.
          </p>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-8 w-8 rounded-full bg-zinc-800 border-2 border-background" />
              ))}
            </div>
            <p className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Join 500+ builders launching this month</p>
          </div>
        </div>
      </div>
    </div>
  );
}
