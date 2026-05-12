import { launchRepository } from "@/src/config/dependencies";
import { LaunchCard } from "@/components/startups/LaunchCard";
import { Rocket, Trophy, Calendar, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function LaunchesPage() {
  const launches = await launchRepository.getLaunches();

  return (
    <div className="max-w-5xl mx-auto py-12 px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-[10px] font-bold uppercase tracking-widest mb-6">
          <Rocket className="h-4 w-4" /> The Launchpad
        </div>
        <h1 className="text-5xl md:text-6xl font-[family-name:var(--font-display)] font-bold text-white mb-6">
          Today's <span className="brand-gradient">Top Products</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          The best new startups and tools, curated by the community. Upvote your favorites and discover what's trending.
        </p>
      </div>

      {/* Date Switcher */}
      <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
        <div className="flex gap-8">
          <button className="text-sm font-bold text-white border-b-2 border-brand-500 pb-4">Today</button>
          <button className="text-sm font-medium text-muted-foreground hover:text-white transition-colors pb-4">Yesterday</button>
          <button className="text-sm font-medium text-muted-foreground hover:text-white transition-colors pb-4">This Week</button>
        </div>
        <Button variant="ghost" className="rounded-xl text-muted-foreground hover:text-white gap-2">
          <Calendar className="h-4 w-4" /> Archive
        </Button>
      </div>

      {/* Launches List */}
      <div className="space-y-4">
        {launches.map((launch, i) => (
          <LaunchCard key={launch.id} launch={launch} rank={i + 1} />
        ))}
      </div>

      {/* Empty State */}
      {launches.length === 0 && (
        <div className="text-center py-32 glass-panel rounded-[3rem] border border-white/5">
          <Trophy className="h-16 w-16 text-muted-foreground mx-auto mb-6 opacity-20" />
          <h3 className="text-xl font-bold text-white mb-2">No launches today</h3>
          <p className="text-muted-foreground">Be the first to launch and trend on the leaderboard!</p>
          <Button className="mt-8 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold h-12 px-8">
            Launch Now
          </Button>
        </div>
      )}

      {/* Hall of Fame Snippet */}
      <div className="mt-20 p-12 glass-panel rounded-[3rem] border border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-transparent flex flex-col md:flex-row items-center gap-12">
        <div className="h-32 w-32 rounded-[2rem] bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
          <TrendingUp className="h-12 w-12 text-purple-400" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-white mb-2">Build in Public</h3>
          <p className="text-muted-foreground text-lg mb-6 leading-relaxed">
            Startups on StartupSync have raised over $40M in funding after launching on our platform. Your journey starts here.
          </p>
          <div className="flex gap-4">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-10 w-10 rounded-full bg-zinc-800 border-2 border-background" />
              ))}
            </div>
            <p className="text-sm text-zinc-400 font-medium">Join 400+ builders launching this month</p>
          </div>
        </div>
      </div>
    </div>
  );
}
