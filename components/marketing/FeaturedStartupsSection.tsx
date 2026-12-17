"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Rocket, 
  ExternalLink, 
  Users, 
  Tag, 
  ArrowRight, 
  PlusCircle, 
  ShieldCheck, 
  Globe,
  Sparkles,
  Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FeaturedStartupItem } from "@/lib/queries/landing-queries";
import { startupHref } from "@/lib/routes/safe-redirect";

interface FeaturedStartupsSectionProps {
  startups: FeaturedStartupItem[];
}

export function FeaturedStartupsSection({ startups }: FeaturedStartupsSectionProps) {
  const getStageBadgeColor = (stage: string | null) => {
    switch (stage?.toLowerCase()) {
      case "idea":
        return "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300 border-slate-200 dark:border-zinc-700";
      case "pre-seed":
        return "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/50";
      case "seed":
        return "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200/60 dark:border-blue-800/50";
      case "series-a":
      case "series a":
        return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/50";
      case "growth":
        return "bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200/60 dark:border-purple-800/50";
      default:
        return "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200/60 dark:border-blue-800/50";
    }
  };

  const getIndustryGradient = (industry: string | null) => {
    switch (industry?.toLowerCase()) {
      case "ai":
      case "ai saas":
      case "artificial intelligence":
        return "from-blue-600/20 via-indigo-600/10 to-transparent";
      case "fintech":
        return "from-emerald-600/20 via-teal-600/10 to-transparent";
      case "healthtech":
        return "from-rose-600/20 via-orange-600/10 to-transparent";
      case "developer tools":
        return "from-purple-600/20 via-indigo-600/10 to-transparent";
      case "deeptech":
        return "from-cyan-600/20 via-blue-600/10 to-transparent";
      default:
        return "from-slate-600/15 via-blue-600/10 to-transparent";
    }
  };

  return (
    <section className="py-24 bg-background relative overflow-hidden scroll-mt-24" id="featured-launchpad">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-200/80 dark:border-blue-900/40 bg-blue-50/60 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 text-xs font-bold uppercase tracking-wider mb-3">
              <Rocket className="h-3.5 w-3.5 text-blue-500 animate-pulse" />
              Verified Ventures
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
              Startups building in public
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-zinc-400">
              Explore live ventures with transparent team metrics, stages, and hiring roadmaps.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Button asChild variant="outline" className="rounded-full font-bold text-xs h-10 px-5">
              <Link href="/startups">
                View all directory {startups.length > 0 ? `(${startups.length})` : ""}
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
            <Button asChild className="rounded-full bg-blue-600 hover:bg-blue-700 font-bold text-xs text-white h-10 px-5 shadow-md shadow-blue-500/20">
              <Link href="/startups/new">
                <PlusCircle className="mr-1.5 h-3.5 w-3.5" />
                List Your Startup
              </Link>
            </Button>
          </div>
        </div>

        {/* Startups Grid or Empty State */}
        {startups.length === 0 ? (
          <div className="p-12 rounded-3xl border border-dashed border-slate-300 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/20 text-center max-w-xl mx-auto">
            <div className="h-12 w-12 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-4">
              <Rocket className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              No startups published yet
            </h3>
            <p className="text-sm text-muted-foreground mt-2 mb-6">
              Be the first founder to list your startup on StartupSync and reach co-founders and early builders.
            </p>
            <Button asChild className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs">
              <Link href="/startups/new">
                Launch your venture profile &rarr;
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {startups.map((startup, idx) => {
              const initial = startup.name ? startup.name.charAt(0).toUpperCase() : "S";

              return (
                <motion.div
                  key={startup.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  whileHover={{ y: -4 }}
                  className="hover-beam-sweep group relative rounded-2xl border border-border/80 bg-card overflow-hidden shadow-sm hover:border-blue-500/40 hover:shadow-xl dark:hover:shadow-blue-500/5 transition-all duration-300 flex flex-col justify-between"
                >
                  {/* Decorative Banner Background */}
                  <div className={`h-24 w-full bg-gradient-to-r ${getIndustryGradient(startup.industry)} relative`}>
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      {startup.stage && (
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-sm ${getStageBadgeColor(
                            startup.stage
                          )}`}
                        >
                          {startup.stage}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Content with overlap avatar */}
                  <div className="px-6 pb-6 pt-0 relative flex-1 flex flex-col justify-between">
                    <div>
                      {/* Avatar Overlap */}
                      <div className="-mt-10 mb-4 flex items-center justify-between">
                        {startup.logoUrl ? (
                          <img
                            src={startup.logoUrl}
                            alt={startup.name}
                            className="h-16 w-16 rounded-2xl object-cover border-2 border-white dark:border-zinc-900 shadow-md bg-white dark:bg-zinc-800"
                          />
                        ) : (
                          <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-emerald-500 text-white font-black text-2xl flex items-center justify-center border-2 border-white dark:border-zinc-900 shadow-md">
                            {initial}
                          </div>
                        )}

                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-1 rounded-lg">
                          <Activity className="h-3 w-3 text-emerald-500" />
                          Live Launch
                        </span>
                      </div>

                      {/* Title & Industry */}
                      <div>
                        <Link
                          href={startupHref(startup.slug || startup.id)}
                          className="text-lg font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors inline-flex items-center gap-1.5"
                        >
                          {startup.name}
                          <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0" />
                        </Link>
                        {startup.industry && (
                          <div className="text-xs text-muted-foreground font-semibold mt-0.5">
                            {startup.industry}
                          </div>
                        )}
                      </div>

                      {/* Tagline */}
                      <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed line-clamp-2 min-h-[38px]">
                        {startup.tagline || "Early-stage venture building in public on StartupSync."}
                      </p>
                    </div>

                    {/* Footer Row */}
                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-2 font-medium">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          {startup.teamSize ? `${startup.teamSize} team` : "Founding team"}
                        </span>
                      </div>

                      <Link
                        href={startupHref(startup.slug || startup.id)}
                        className="font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                      >
                        Profile
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
