import type { Metadata } from "next";
import Link from "next/link";
import { Search, MapPin, Briefcase, DollarSign, Clock, ChevronDown, ArrowRight, Zap, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import * as motion from "framer-motion/m";
import { jobRepository } from "@/src/config/dependencies";
import { formatDistanceToNow } from "date-fns";

export const metadata: Metadata = {
  title: "Startup Jobs",
  description:
    "Find startup jobs with salary and equity transparency. Explore roles across engineering, product, and growth.",
  alternates: { canonical: "/jobs" },
};

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q : "";

  const { data: jobs } = await jobRepository.getJobs({
    search: query,
    limit: 12
  });

  const filters = [
    "Job Function", "Location", "Salary Range", "Equity", "Experience Level"
  ];

  return (
    <div className="flex min-h-screen flex-col relative bg-background">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-brand-500/10 via-purple-500/5 to-background pointer-events-none" />
      <div className="absolute top-[20%] right-[-100px] w-[500px] h-[500px] bg-brand-500/10 blur-[100px] rounded-full pointer-events-none" />
      
      <Navbar />
      
      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-5xl px-6">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-semibold mb-6">
              <Target className="h-4 w-4" /> Actively Hiring
            </div>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 text-white text-center">
              Find your next <span className="text-brand-400">mission</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed text-center">
              Discover roles at the world's most innovative startups. Work on problems that matter and earn equity in the future.
            </p>
          </div>

          {/* Search & Filters */}
          <form action="/jobs" className="flex flex-col mb-12 gap-4">
            <div className="relative w-full group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
              <Input 
                name="q"
                defaultValue={query}
                className="pl-16 h-20 rounded-[2rem] glass-panel border-white/10 text-xl text-white placeholder:text-muted-foreground/50 focus-visible:ring-2 focus-visible:ring-brand-500/50 transition-all shadow-[0_8px_30px_rgb(0,0,0,0.12)]" 
                placeholder="Search by job title, skill, or startup name..." 
              />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar items-center">
              {filters.map((filter) => (
                <button 
                  key={filter} 
                  type="button"
                  className="flex items-center gap-2 h-12 px-5 rounded-xl glass-panel border border-white/5 hover:border-white/20 hover:bg-white/5 text-sm font-medium text-white whitespace-nowrap transition-all interactive-scale"
                >
                  {filter} <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          </form>

          {/* Job List */}
          <div className="space-y-4">
            {jobs.map((job) => (
              <Link key={job.id} href={`/jobs/${job.id}`} className="block group">
                <div className={`relative overflow-hidden rounded-[2rem] p-6 sm:p-8 transition-all duration-300 hover:shadow-[0_0_40px_rgba(99,102,241,0.15)] hover:-translate-y-1 glass-card border border-white/5`}>
                  
                  {/* Hover Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-r from-brand-500/0 via-brand-500/5 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 text-left">
                    <div className="flex items-start sm:items-center gap-6">
                      <div className="h-16 w-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-brand-500/10 group-hover:border-brand-500/30 transition-all duration-300">
                        <Briefcase className="h-8 w-8 text-muted-foreground group-hover:text-brand-400 transition-colors" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-white group-hover:text-brand-300 transition-colors">{job.title}</h3>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-2">
                          <p className="font-semibold text-brand-400">{job.startup?.name}</p>
                          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4 shrink-0" /> {job.location}
                          </span>
                          <span className="flex items-center gap-1.5 text-sm text-muted-foreground uppercase">
                            <DollarSign className="h-4 w-4 shrink-0" /> 
                            {job.salary_min ? `${job.salary_min / 1000}k` : 'Competitive'}
                            {job.salary_max ? ` - ${job.salary_max / 1000}k` : ''}
                          </span>
                          <span className="flex items-center gap-1.5 text-sm font-semibold text-green-400 bg-green-400/10 px-2 py-0.5 rounded-md border border-green-400/20">
                            <Zap className="h-3 w-3 shrink-0" /> 
                            {job.equity_min !== null ? `${job.equity_min}%` : '0%'}
                            {job.equity_max !== null && job.equity_max !== job.equity_min ? ` - ${job.equity_max}%` : ''} Equity
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between md:flex-col md:items-end gap-4 mt-2 md:mt-0 pt-4 md:pt-0 border-t md:border-0 border-white/5">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" /> {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                      </span>
                      <Button className="rounded-xl px-6 bg-white text-zinc-950 hover:bg-zinc-200 font-semibold group-hover:scale-105 transition-transform shadow-lg hidden sm:flex">
                        Easy Apply <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {jobs.length === 0 && (
            <div className="py-20 text-center">
              <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <p className="text-muted-foreground">No roles found matching your search.</p>
            </div>
          )}

          {/* More CTA */}
          <div className="mt-16 p-12 rounded-[2.5rem] bg-gradient-to-br from-white/5 to-transparent border border-white/10 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.03] mix-blend-overlay"></div>
            <h3 className="text-2xl font-bold mb-4 text-white relative z-10 text-center">Don't see your dream role?</h3>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto relative z-10 text-center">
              Create a profile and let the startups come to you. Our Synergy Engine matches you with founders looking for your exact skills.
            </p>
            <Link href="/onboarding">
              <Button className="rounded-xl px-8 bg-brand-600 hover:bg-brand-500 text-white font-semibold shadow-lg shadow-brand-500/20 relative z-10">
                Create Builder Profile
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
