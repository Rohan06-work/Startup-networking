import type { Metadata } from "next";
import Link from "next/link";
import { Search, Rocket, Users, ArrowRight, ChevronDown, TrendingUp, Zap, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { startupRepository } from "@/src/config/dependencies";

export const metadata: Metadata = {
  title: "Startups Directory | StartupSync",
  description: "Discover fast-growing startups, filter by stage and industry, and connect with teams building the future.",
  alternates: { canonical: "/startups" },
};

export default async function StartupsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";

  const { data: startups } = await startupRepository.getStartups({
    search: query,
    limit: 12,
  });

  const filters = ["Industry", "Stage", "Funding", "Team Size"];

  return (
    <div className="relative flex min-h-screen flex-col bg-background overflow-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 inset-x-0 h-[600px] bg-gradient-to-b from-amber-50/70 via-orange-50/20 to-transparent dark:from-amber-950/20 dark:via-orange-950/5 dark:to-transparent" />
        <div className="absolute -top-40 -right-40 h-[700px] w-[700px] rounded-full bg-amber-400/10 blur-[150px] dark:bg-amber-500/8" />
        <div className="absolute top-60 -left-40 h-[500px] w-[500px] rounded-full bg-blue-400/10 blur-[130px] dark:bg-blue-500/8" />
      </div>

      <Navbar />

      <main className="flex-1 pt-28 pb-24 relative z-10">
        <div className="mx-auto max-w-7xl px-6">

          {/* ── Hero Header ─────────────────────────────────────────────── */}
          <div className="mb-14">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/80 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800/30 px-4 py-1.5 text-sm font-bold text-amber-700 dark:text-amber-300 mb-6 shadow-sm">
              <Rocket className="h-4 w-4" />
              {startups.length}+ startups actively building
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.05] mb-5">
              <span className="text-slate-900 dark:text-white">Discover the </span>
              <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 bg-clip-text text-transparent">
                next big thing
              </span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl">
              Browse startups building the future across every industry. Find your next mission, co-found, invest early, or join as a builder.
            </p>
          </div>

          {/* ── Search & Filters ─────────────────────────────────────────── */}
          <form action="/startups" className="flex flex-col lg:flex-row gap-4 mb-12">
            <div className="relative flex-1 group">
              <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-amber-500" />
              <Input
                name="q"
                defaultValue={query}
                className="h-16 rounded-2xl pl-14 text-lg border-border/80 bg-white/80 dark:bg-card/70 text-slate-900 dark:text-white placeholder:text-muted-foreground focus-visible:ring-amber-500/50 shadow-sm"
                placeholder="Search startups by name, keyword, or industry..."
              />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 lg:pb-0 items-center">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className="flex h-16 items-center gap-2 whitespace-nowrap rounded-2xl border border-border/70 dark:border-white/10 bg-card/70 dark:bg-white/5 px-6 text-sm font-bold text-slate-800 dark:text-white transition-all hover:border-amber-500/40 hover:bg-amber-50/50 dark:hover:bg-amber-950/20 shadow-sm"
                >
                  {filter} <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
              ))}
              <button
                type="submit"
                className="flex h-16 items-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 px-8 text-sm font-black text-white shadow-lg shadow-amber-500/25 transition-all"
              >
                Search
              </button>
            </div>
          </form>

          {/* ── Stats strip ─────────────────────────────────────────────── */}
          <div className="flex flex-wrap items-center gap-6 mb-10 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500">
                <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 opacity-75" />
              </span>
              <strong className="text-slate-900 dark:text-white">{startups.length}</strong> startups found
            </span>
            <span className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-amber-500" />Updated live</span>
            <span className="flex items-center gap-2"><Zap className="h-4 w-4 text-blue-500" />Equity opportunities included</span>
          </div>

          {/* ── Grid ─────────────────────────────────────────────────────── */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {startups.map((startup, idx) => (
              <Link key={startup.id} href={`/startups/${startup.id}`} className="block h-full group">
                <div className="relative h-full rounded-[2rem] border border-border/70 dark:border-white/8 bg-card/60 dark:bg-white/[0.02] overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:border-amber-500/40 hover:shadow-[0_20px_60px_-20px_rgba(245,158,11,0.2)] dark:hover:shadow-[0_20px_60px_-20px_rgba(245,158,11,0.15)] p-7 flex flex-col">
                  {/* Hover glow */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-50 via-transparent to-orange-50/50 dark:from-amber-950/15 dark:via-transparent dark:to-orange-950/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  {/* Top row */}
                  <div className="relative z-10 flex items-start justify-between mb-6">
                    <div className="h-14 w-14 rounded-2xl border border-border dark:border-amber-300/20 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/40 flex items-center justify-center transition-all group-hover:border-amber-500/50 group-hover:scale-110">
                      <Rocket className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                    </div>
                    {idx < 3 && (
                      <span className="flex items-center gap-1 rounded-full bg-green-100 dark:bg-green-900/30 px-2.5 py-1 text-xs font-black text-green-700 dark:text-green-400">
                        <Star className="h-3 w-3 fill-current" /> Featured
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="relative z-10 flex-1">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors mb-1">
                      {startup.name}
                    </h3>
                    <p className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-3">
                      {startup.industry}
                    </p>
                    <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                      {startup.tagline || startup.description}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="relative z-10 mt-6 pt-5 border-t border-border/60 dark:border-white/5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5" />
                          {startup.team_size ?? startup.member_count}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Zap className="h-3.5 w-3.5" />
                          {startup.open_jobs_count} roles
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full border border-border/70 dark:border-white/10 bg-muted/40 dark:bg-white/5 px-2.5 py-1 text-[11px] font-bold uppercase text-slate-600 dark:text-slate-400">
                          {startup.stage}
                        </span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {startups.length === 0 && (
            <div className="py-24 text-center">
              <div className="h-20 w-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-5">
                <Rocket className="h-10 w-10 text-muted-foreground opacity-30" />
              </div>
              <p className="text-muted-foreground text-lg font-medium">No startups found matching your search.</p>
              <Link href="/startups" className="inline-flex items-center gap-2 mt-4 text-amber-600 dark:text-amber-400 font-bold hover:underline">
                Clear search <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
