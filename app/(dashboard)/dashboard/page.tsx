import { getCurrentUser } from "@/lib/actions/auth.actions";
import { 
  Rocket, Briefcase, Users, MessageSquare, 
  TrendingUp, Star, ArrowUpRight, Plus,
  Search, Bell, Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Leaderboard } from "@/components/dashboard/Leaderboard";
import { momentumService, startupRepository } from "@/src/config/dependencies";

export default async function DashboardPage() {
  const profile = await getCurrentUser();
  const { data: startups } = await startupRepository.getStartups({ limit: 5 });

  // Mock activity data for demonstration
  const leaderboardItems = startups.map(s => ({
    id: s.id,
    name: s.name,
    logo_url: s.logo_url,
    score: momentumService.calculateScore([
      { type: "view", count: Math.floor(Math.random() * 100), daysAgo: 1 },
      { type: "application", count: Math.floor(Math.random() * 5), daysAgo: 2 },
      { type: "follow", count: Math.floor(Math.random() * 20), daysAgo: 0 },
    ]),
    trend: "up" as const
  })).sort((a, b) => b.score - a.score);

  return (
    <div className="p-8 lg:p-10 max-w-7xl mx-auto animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-white/5 pb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-bold uppercase tracking-widest mb-4">
            <Activity className="h-4 w-4" /> Network Status: Active
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white">Welcome back, {profile?.full_name?.split(' ')[0] || 'Builder'}!</h1>
          <p className="text-muted-foreground mt-2 text-lg">Here's what's happening in your startup network today.</p>
        </div>
        <div className="flex gap-4">
          <Link href="/jobs/new">
            <Button variant="outline" className="rounded-xl px-6 h-12 border-white/10 hover:bg-white/5 text-white font-medium">Post a Job</Button>
          </Link>
          <Link href="/startups/new">
            <Button className="rounded-xl px-6 h-12 bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/20 font-semibold">Launch Startup</Button>
          </Link>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {[
          { label: "Profile Views", value: "1,284", growth: "+12%", icon: Users },
          { label: "Applications", value: "42", growth: "+5%", icon: Briefcase },
          { label: "Network Size", value: "348", growth: "+18%", icon: Rocket },
          { label: "Messages", value: "12", growth: "3 new", icon: MessageSquare },
        ].map((stat, i) => (
          <div key={stat.label} className="p-6 rounded-[2rem] glass-card border border-white/5 hover:border-brand-500/30 hover:shadow-[0_0_30px_rgba(99,102,241,0.1)] transition-all group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-500/0 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground group-hover:text-brand-400 group-hover:bg-brand-500/10 group-hover:border-brand-500/30 transition-all">
                <stat.icon className="h-6 w-6" />
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${stat.growth.includes('+') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-brand-500/10 text-brand-400 border border-brand-500/20'}`}>
                {stat.growth}
              </span>
            </div>
            <div className="relative z-10">
              <p className="text-sm font-medium text-muted-foreground mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-white tracking-tight">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content: Recent Activity */}
        <div className="lg:col-span-2 space-y-8">
          <section className="p-8 rounded-[2.5rem] glass-panel border border-white/5">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white">Recent Updates</h2>
              <Link href="/feed" className="text-sm font-medium text-brand-400 hover:text-brand-300 transition-colors">View Feed</Link>
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-5 p-5 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-brand-500/30 transition-all group cursor-pointer">
                  <div className="h-14 w-14 rounded-[1.25rem] bg-gradient-to-br from-brand-500/20 to-purple-600/20 border border-brand-500/30 flex items-center justify-center shrink-0">
                     <Rocket className="h-6 w-6 text-brand-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-base text-muted-foreground leading-relaxed">
                      <span className="font-bold text-white group-hover:text-brand-400 transition-colors">InnovateAI</span> launched a new feature: <span className="text-white font-medium">Neural Engine v2</span>
                    </p>
                    <p className="text-sm text-muted-foreground/60 mt-1">2 hours ago • Product Update</p>
                  </div>
                  <div className="flex items-center justify-center">
                    <ArrowUpRight className="h-5 w-5 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:text-brand-400 transition-all translate-y-1 group-hover:translate-y-0" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="p-8 rounded-[2.5rem] glass-panel border border-white/5">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white">Recommended for You</h2>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-white">Refresh</Button>
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              {[1, 2].map((i) => (
                <div key={i} className="p-6 rounded-3xl border border-white/5 bg-white/[0.02] hover:border-brand-500/30 transition-all group">
                  <div className="h-12 w-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400 mb-5 border border-brand-500/20 group-hover:scale-110 transition-transform">
                    <Briefcase className="h-6 w-6" />
                  </div>
                  <h4 className="text-lg font-bold text-white mb-1 group-hover:text-brand-400 transition-colors">GrowthFlow</h4>
                  <p className="text-sm text-muted-foreground mb-6">SaaS • Series A</p>
                  <Button variant="outline" className="w-full rounded-xl h-11 border-white/10 hover:bg-white/5 text-white font-medium">Follow</Button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar: Notifications & Upcoming */}
        <div className="space-y-8">
          <section className="p-8 rounded-[2.5rem] glass-panel border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-brand-500/10 blur-[50px] rounded-full pointer-events-none" />
            <h3 className="text-xl font-bold text-white mb-6 flex items-center justify-between relative z-10">
              Notifications
              <div className="relative">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <div className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-brand-500 border-2 border-background" />
              </div>
            </h3>
            <div className="space-y-3 relative z-10">
              {[
                "New application for Frontend dev",
                "Sarah Chen started following you",
                "Your startup was featured today!"
              ].map((note, idx) => (
                <div key={idx} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all cursor-pointer">
                  <div className="h-2 w-2 rounded-full bg-brand-400 mt-2 shrink-0 shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
                  <p className="text-sm text-muted-foreground leading-relaxed">{note}</p>
                </div>
              ))}
            </div>
            <Button variant="link" className="w-full mt-6 text-sm text-brand-400 hover:text-brand-300 relative z-10">View all notifications</Button>
          </section>

          <Leaderboard items={leaderboardItems} />

          <section className="p-8 rounded-[2.5rem] bg-gradient-to-br from-brand-500/10 to-purple-600/5 border border-brand-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 bg-brand-500/20 blur-[30px] rounded-full pointer-events-none" />
            <h3 className="text-xl font-bold text-white mb-5 relative z-10">Startup Goal</h3>
            <div className="space-y-5 relative z-10">
              <div className="flex justify-between text-sm font-medium mb-2 text-white">
                <span>Profile Completion</span>
                <span className="text-brand-400">85%</span>
              </div>
              <div className="h-2.5 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
                <div className="h-full bg-gradient-to-r from-brand-500 to-purple-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]" style={{ width: '85%' }} />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mt-4">
                Complete your startup metrics to unlock verified status and better visibility on the discovery feed.
              </p>
              <Button className="w-full rounded-xl h-12 mt-2 bg-white text-zinc-950 hover:bg-zinc-200 font-bold shadow-lg">Complete Profile</Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
