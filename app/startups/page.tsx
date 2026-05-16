import type { Metadata } from "next";
import Link from "next/link";
import { Search, Rocket, Users, ArrowRight, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { startupRepository } from "@/src/config/dependencies";

export const metadata: Metadata = {
  title: "Startups Directory",
  description:
    "Discover fast-growing startups, filter by stage and industry, and connect with teams building the future.",
  alternates: { canonical: "/startups" },
};

export default async function StartupsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q : "";
  
  const { data: startups } = await startupRepository.getStartups({ 
    search: query,
    limit: 12 
  });

  const filters = [
    "Industry", "Stage", "Funding", "Team Size"
  ];

  return (
    <div className="flex min-h-screen flex-col relative bg-background">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-brand-500/10 via-background to-background pointer-events-none" />
      <div className="absolute top-[-200px] right-[-100px] w-[600px] h-[600px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <Navbar />
      
      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header */}
          <div className="max-w-3xl mb-16 text-left">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 text-white">
              Discover the next <span className="text-brand-400">big thing</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Browse through thousands of startups building the future across every industry. Join early, invest, or find inspiration.
            </p>
          </div>

          {/* Search & Filters */}
          <form action="/startups" className="flex flex-col lg:flex-row gap-4 mb-12">
            <div className="relative flex-1 group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
              <Input 
                name="q"
                defaultValue={query}
                className="pl-14 h-16 rounded-2xl glass-panel border-white/10 text-lg text-white placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-brand-500 transition-all" 
                placeholder="Search startups by name, keyword, or industry..." 
              />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 lg:pb-0 hide-scrollbar items-center">
              {filters.map((filter) => (
                <button 
                  key={filter} 
                  type="button"
                  className="flex items-center gap-2 h-16 px-6 rounded-2xl glass-panel border border-white/5 hover:border-white/20 hover:bg-white/5 text-sm font-medium text-white whitespace-nowrap transition-all interactive-scale"
                >
                  {filter} <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          </form>

          {/* Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {startups.map((startup) => (
              <Link key={startup.id} href={`/startups/${startup.id}`} className="block h-full group">
                <div className="h-full rounded-3xl glass-card p-8 flex flex-col relative overflow-hidden border border-white/5 hover:border-brand-500/30 transition-all">
                  {/* Hover Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  
                  <div className="flex items-start justify-between relative z-10">
                    <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-brand-500/20 group-hover:border-brand-500/30 transition-all duration-300">
                      <Rocket className="h-6 w-6 text-muted-foreground group-hover:text-brand-400 transition-colors" />
                    </div>
                  </div>
                  
                  <div className="mt-6 flex-1 relative z-10 text-left">
                    <h3 className="text-2xl font-bold text-white group-hover:text-brand-400 transition-colors">{startup.name}</h3>
                    <p className="mt-2 text-xs font-semibold text-brand-400 uppercase tracking-wider">{startup.industry}</p>
                    <p className="mt-4 text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                      {startup.tagline || startup.description}
                    </p>
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/5 grid grid-cols-2 gap-4 relative z-10 text-left">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4 shrink-0" />
                      <span>{startup.team_size ?? startup.member_count} Builders</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Rocket className="h-4 w-4 shrink-0" />
                      <span>{startup.open_jobs_count} open roles</span>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between relative z-10">
                    <span className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-muted-foreground uppercase">
                      {startup.stage}
                    </span>
                    <div className="flex items-center text-sm font-medium text-white group-hover:text-brand-400 transition-colors">
                      View Profile <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {startups.length === 0 && (
            <div className="py-20 text-center">
              <Rocket className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <p className="text-muted-foreground">No startups found matching your search.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
