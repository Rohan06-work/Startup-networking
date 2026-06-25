import { Rocket, Plus, Globe, Users, ArrowRight, Sparkles, Building2, TrendingUp, Layers } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { startupRepository } from "@/src/config/dependencies";
import Image from "next/image";
import { Badge } from "@/components/shared/Badge";
import { cleanImageSrc } from "@/lib/utils/helpers";

export default async function DashboardStartupsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const startups = await startupRepository.getStartupsByOwner(user.id);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 animate-rise-in text-left relative min-h-[80vh]">
      {/* Ambient Dashboard Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex justify-center -z-10">
        <div className="absolute -top-[10%] -right-[10%] w-[500px] h-[500px] bg-blue-500/10 dark:bg-blue-500/5 blur-[100px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
        <div className="absolute top-[30%] -left-[10%] w-[400px] h-[400px] bg-indigo-500/10 dark:bg-indigo-500/5 blur-[80px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
      </div>

      {/* Premium Command Center Header */}
      <div className="mb-10 rounded-3xl border border-white/50 bg-white/40 p-6 sm:p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-zinc-800/50 dark:bg-zinc-900/40 relative overflow-hidden group">
        {/* Inner Glow */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-blue-500/5 to-transparent dark:from-blue-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 dark:bg-blue-500/20 px-3 py-1 text-[10px] uppercase tracking-widest font-black text-blue-700 dark:text-blue-400">
              <Sparkles className="h-3.5 w-3.5 signal-pulse text-blue-500" /> Venture Matrix
            </span>
            <h1 className="font-display font-black text-slate-900 dark:text-white text-3xl tracking-tight sm:text-4xl">
              My Ventures
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-semibold max-w-xl leading-relaxed">
              Launch, manage, and scale your active startup platforms across the ecosystem network. Monitor member growth and open roles from a unified command center.
            </p>
          </div>
          <Link href="/dashboard/startups/new" className="shrink-0">
            <Button className="h-12 rounded-xl bg-blue-600 px-6 font-black text-white shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-1 hover:bg-blue-700 hover:shadow-blue-500/30">
              <Plus className="mr-2 h-4 w-4" /> Initialize Startup
            </Button>
          </Link>
        </div>

        {/* Quick Stats Strip */}
        <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-200/50 dark:border-zinc-800/50 pt-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600 dark:text-blue-400">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Active Entities</p>
              <p className="font-display text-lg font-black text-slate-900 dark:text-white leading-none mt-0.5">{startups.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Total Members</p>
              <p className="font-display text-lg font-black text-slate-900 dark:text-white leading-none mt-0.5">
                {startups.reduce((acc, s) => acc + (s.member_count || 1), 0)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-600 dark:text-indigo-400">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Avg. Stage</p>
              <p className="font-display text-lg font-black text-slate-900 dark:text-white leading-none mt-0.5 uppercase">
                {startups.length > 0 ? startups[0].stage || 'Seed' : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {startups.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2">
          {startups.map((startup) => (
            <Link
              key={startup.id}
              href={`/dashboard/startups/${startup.id}`}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/40 bg-white/30 p-6 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:bg-white/50 hover:shadow-xl hover:shadow-blue-500/10 dark:border-zinc-800/50 dark:bg-zinc-900/30 dark:hover:bg-zinc-900/50"
            >
              {/* Glow overlay */}
              <div className="absolute -right-20 -bottom-20 h-56 w-56 rounded-full bg-gradient-to-tl from-blue-500/10 to-indigo-500/10 dark:from-blue-500/20 dark:to-indigo-500/20 blur-[50px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              
              <div className="relative z-10 flex items-start justify-between mb-6">
                <div className="relative h-20 w-20 overflow-hidden rounded-2xl border-2 border-white/60 bg-white shadow-sm dark:border-zinc-800/80 dark:bg-zinc-950 transition-transform duration-500 group-hover:scale-105 group-hover:rotate-1">
                  {startup.logo_url ? (
                    <Image
                      src={cleanImageSrc(startup.logo_url)}
                      alt={startup.name}
                      fill
                      className="object-cover"
                      unoptimized={cleanImageSrc(startup.logo_url).startsWith("data:")}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500/10 to-indigo-500/10">
                      <Building2 className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="text-[10px] font-black uppercase tracking-wider border-blue-500/20 text-blue-600 bg-blue-500/5 dark:text-blue-400">
                    {startup.stage}
                  </Badge>
                </div>
              </div>
              
              <div className="relative z-10">
                <h3 className="font-display text-2xl font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {startup.name}
                </h3>
                <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-500 dark:text-zinc-400 line-clamp-2">
                  {startup.tagline || startup.description}
                </p>
                
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-1.5 text-xs font-bold text-slate-600 dark:text-zinc-300">
                    <Users className="h-3.5 w-3.5 text-indigo-500" /> 
                    <span>{startup.member_count ?? 1} Builder{(startup.member_count ?? 1) !== 1 ? 's' : ''}</span>
                  </div>
                  {startup.industry && (
                    <div className="flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-1.5 text-xs font-bold text-slate-600 dark:text-zinc-300">
                      <Globe className="h-3.5 w-3.5 text-blue-500" /> 
                      <span>{startup.industry}</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="relative z-10 mt-6 pt-5 border-t border-slate-200/50 dark:border-zinc-800/50 flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-400 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400 flex items-center gap-1.5">
                  Manage Venture <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
                
                {/* Simulated activity pulses */}
                <div className="flex gap-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-500/40 animate-pulse delay-75"></div>
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-500/70 animate-pulse delay-150"></div>
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse delay-300"></div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="py-12 relative z-10">
          <EmptyState
            icon={<Rocket className="h-12 w-12 text-blue-500" />}
            title="No ventures active"
            description="Your venture dashboard is empty. Launch your first platform to begin networking."
            action={
              <Link href="/dashboard/startups/new">
                <Button className="mt-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-8 font-black uppercase tracking-wider shadow-md">
                  Initialize Startup
                </Button>
              </Link>
            }
          />
        </div>
      )}
    </div>
  );
}
