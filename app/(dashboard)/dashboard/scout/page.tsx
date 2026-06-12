import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { Telescope, TrendingUp, Zap, Sparkles, Building2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";

export default async function ScoutPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  
  // Fetch high momentum startups
  const { data: startups } = await supabase
    .from("startups")
    .select("*, founders:profiles(*)")
    .order("created_at", { ascending: false })
    .limit(12);

  // Fetch top builders (profiles)
  const { data: builders } = await supabase
    .from("profiles")
    .select("*")
    .eq("open_to_connect", true)
    .order("created_at", { ascending: false })
    .limit(8);

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      {/* Premium Header */}
      <div className="mb-10 rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-violet-500/[0.05] p-6 sm:p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-indigo-500/20 dark:from-indigo-950/30 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-violet-500/10 blur-[80px] rounded-full pointer-events-none" />
        
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 dark:border-indigo-900/40 dark:bg-indigo-950/40 px-3 py-1.5 text-[10px] uppercase tracking-wider font-extrabold text-indigo-700 dark:text-indigo-400">
              <Telescope className="h-3.5 w-3.5 text-indigo-500" />
              Investor Scout Mode Active
            </span>
            <h1 className="font-display font-black text-slate-900 dark:text-white text-3xl tracking-tight sm:text-4xl">
              Signal Intelligence
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-semibold max-w-xl leading-relaxed">
              Discover breakout startups and high-velocity founders before they hit the mainstream. 
              Ranked by product shipping velocity, network momentum, and peer endorsements.
            </p>
          </div>
          <div className="flex gap-4">
            <div className="premium-card p-4 text-center min-w-[120px]">
              <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500 mb-1">Signals Tracked</p>
              <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400">2,841</p>
            </div>
            <div className="premium-card p-4 text-center min-w-[120px]">
              <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500 mb-1">Breakouts</p>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">12</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-black flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-500" /> Trending Startups
            </h2>
            <Button variant="outline" className="h-8 rounded-xl text-xs font-bold border-indigo-500/20 text-indigo-600">
              View All
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {(startups || []).map((startup: any) => (
              <div key={startup.id} className="premium-glass-card p-5 rounded-3xl group transition-all duration-300 hover:shadow-xl hover:-translate-y-1 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                  <Building2 className="w-24 h-24 text-indigo-500" />
                </div>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-indigo-500/20 flex items-center justify-center font-black text-xl text-indigo-600">
                      {startup.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-display font-black text-lg group-hover:text-indigo-600 transition-colors">
                        {startup.name}
                      </h3>
                      <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500">{startup.industry || "Technology"}</p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-md">
                    <Zap className="h-3 w-3" /> High Velocity
                  </span>
                </div>
                
                <p className="text-sm text-slate-600 dark:text-zinc-400 font-medium line-clamp-2 mb-5">
                  {startup.tagline || startup.description || "Building the next generation of software."}
                </p>

                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center -space-x-2">
                    {[1,2,3].map((i) => (
                      <div key={i} className="h-6 w-6 rounded-full bg-slate-200 border-2 border-white dark:border-zinc-900" />
                    ))}
                    <span className="text-[10px] font-bold text-slate-500 ml-3">+2 team</span>
                  </div>
                  <Link href={`/dashboard/startups/${startup.id}`}>
                    <Button className="h-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs">
                      View Profile
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-black flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" /> Breakout Builders
            </h2>
          </div>

          <div className="premium-card p-5 space-y-4">
            {(builders || []).map((builder: any) => (
              <div key={builder.id} className="flex items-center justify-between group">
                <Link href={`/dashboard/founders/${builder.username}`} className="flex items-center gap-3">
                  <Avatar src={builder.avatar_url} name={builder.full_name || builder.username} size="md" />
                  <div>
                    <h4 className="font-bold text-sm group-hover:text-indigo-600 transition-colors">
                      {builder.full_name || `@${builder.username}`}
                    </h4>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500">{builder.role || "Founder"}</p>
                  </div>
                </Link>
                <Link href={`/dashboard/founders/${builder.username}`}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-indigo-500/10 hover:text-indigo-600">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
