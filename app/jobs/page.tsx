import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Search, MapPin, Briefcase, DollarSign, Clock,
  ArrowRight, Zap, Target, Filter, Users, TrendingUp, Star,
  UploadCloud, Sparkles, Moon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { jobRepository } from "@/src/config/dependencies";
import { formatDistanceToNow } from "date-fns";

export const metadata: Metadata = {
  title: "Startup Jobs | StartupSync",
  description: "Find startup jobs with salary and equity transparency. Explore roles across engineering, product, and growth.",
  alternates: { canonical: "/jobs" },
};

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const type = typeof params.type === "string" ? params.type : "";
  const remote = typeof params.remote === "string" ? params.remote : "all";
  const isRemote = remote === "remote" ? true : remote === "onsite" ? false : undefined;
  const location = typeof params.location === "string" ? params.location : "";
  const hasActiveFilters = Boolean(type || location || remote !== "all");

  const { data: jobs } = await jobRepository.getJobs({
    search: query,
    type: type || undefined,
    is_remote: isRemote,
    location: location || undefined,
    limit: 12,
  });

  const remoteCount = jobs.filter((j) => j.is_remote).length;
  const withEquityCount = jobs.filter((j) => (j.equity_max ?? 0) > 0 || (j.equity_min ?? 0) > 0).length;
  const typeOptions = [
    { value: "", label: "All types" },
    { value: "full-time", label: "Full-time" },
    { value: "part-time", label: "Part-time" },
    { value: "contract", label: "Contract" },
    { value: "internship", label: "Internship" },
  ] as const;

  return (
    <div className="relative flex min-h-screen flex-col bg-background overflow-hidden">
      {/* Ambient */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 inset-x-0 h-[600px] bg-gradient-to-b from-cyan-50/60 via-blue-50/20 to-transparent dark:from-cyan-950/20 dark:via-blue-950/5 dark:to-transparent" />
        <div className="absolute -top-40 right-0 h-[700px] w-[700px] rounded-full bg-cyan-400/10 blur-[150px] dark:bg-cyan-500/8" />
        <div className="absolute top-60 -left-40 h-[500px] w-[500px] rounded-full bg-blue-400/8 blur-[130px]" />
      </div>

      <Navbar />

      <main className="flex-1 pt-28 pb-24 relative z-10">
        <div className="mx-auto max-w-5xl px-6">

          {/* ── Hero ─────────────────────────────────────────────────────── */}
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200/80 bg-cyan-50 dark:bg-cyan-950/40 dark:border-cyan-800/30 px-4 py-1.5 text-sm font-bold text-cyan-700 dark:text-cyan-300 mb-6 shadow-sm">
              <Target className="h-4 w-4" />
              {jobs.length} roles actively hiring
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.05] mb-5">
              <span className="text-slate-900 dark:text-white">Find your next </span>
              <span className="bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
                mission
              </span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Discover roles at the world's most innovative startups. Work on problems that matter — and earn real equity in the future.
            </p>
          </div>

          {/* ── Search ───────────────────────────────────────────────────── */}
          <form action="/jobs" className="mb-8">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative w-full group">
                <Search className="absolute left-6 top-1/2 h-6 w-6 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-cyan-500" />
                <Input
                  name="q"
                  defaultValue={query}
                  className="h-16 rounded-2xl pl-16 text-lg border-border/80 bg-white/80 dark:bg-card/70 text-slate-900 dark:text-white placeholder:text-muted-foreground focus-visible:ring-cyan-500/50 shadow-sm"
                  placeholder="Search by job title, skill, or startup name..."
                />
              </div>
              <details className="group sm:w-auto" open={hasActiveFilters}>
                <summary className="flex h-16 cursor-pointer list-none items-center gap-2 rounded-2xl border border-border/70 dark:border-white/10 bg-card/70 dark:bg-white/5 px-5 text-sm font-bold text-slate-800 dark:text-white transition-colors hover:border-cyan-500/40 shadow-sm">
                  <Filter className="h-4 w-4" />Filters
                </summary>
                <div className="mt-3 grid gap-3 rounded-2xl border border-border/70 dark:border-white/10 bg-card/80 dark:bg-white/[0.03] backdrop-blur-xl p-4 sm:w-[720px] sm:grid-cols-2 lg:grid-cols-4 shadow-xl">
                  <div className="flex items-center gap-2 rounded-xl border border-border/70 dark:border-white/10 bg-background/60 px-3">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <select name="type" defaultValue={type} className="h-12 w-full bg-transparent text-sm text-slate-800 dark:text-white outline-none">
                      {typeOptions.map((o) => (
                        <option key={o.value} value={o.value} className="bg-white dark:bg-zinc-900">{o.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-border/70 dark:border-white/10 bg-background/60 px-3">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <Input name="location" defaultValue={location} placeholder="Location" className="h-12 border-0 bg-transparent px-0 text-sm focus-visible:ring-0" />
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-border/70 dark:border-white/10 bg-background/60 px-3">
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                    <select name="remote" defaultValue={remote} className="h-12 w-full bg-transparent text-sm text-slate-800 dark:text-white outline-none">
                      <option value="all" className="bg-white dark:bg-zinc-900">All locations</option>
                      <option value="remote" className="bg-white dark:bg-zinc-900">Remote only</option>
                      <option value="onsite" className="bg-white dark:bg-zinc-900">Onsite only</option>
                    </select>
                  </div>
                  <Button type="submit" className="h-12 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-black shadow-lg">
                    Apply Filters
                  </Button>
                </div>
              </details>
            </div>
          </form>

          {/* ── Stats Bar ─────────────────────────────────────────────────── */}
          <div className="mb-10 grid gap-4 sm:grid-cols-3">
            {[
              { label: "Roles found", value: jobs.length, dot: "bg-emerald-500", ping: "bg-emerald-400" },
              { label: "Remote roles", value: remoteCount, dot: "bg-blue-500", ping: "bg-blue-400" },
              { label: "Equity offered", value: withEquityCount, dot: "bg-indigo-500", ping: "bg-indigo-400" },
            ].map(({ label, value, dot, ping }) => (
              <div key={label} className="rounded-2xl border border-border/70 dark:border-white/8 bg-card/60 dark:bg-white/[0.02] p-5 hover:border-cyan-500/30 transition-colors">
                <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-2">{label}</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-slate-900 dark:text-white">{value}</span>
                  <span className="relative flex h-2 w-2">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${ping} opacity-75`} />
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${dot}`} />
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* ── How It Works Section ───────────────────────────────────────── */}
          <div className="mb-14 text-left">
            <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50/80 dark:border-cyan-800/40 dark:bg-cyan-950/40 px-3 py-1 text-xs font-bold text-cyan-700 dark:text-cyan-400 uppercase tracking-widest font-display">
                  Autoflow Matching
                </span>
                <h2 className="font-display text-3xl font-black text-slate-900 dark:text-white tracking-tight sm:text-4xl">
                  How It Works
                </h2>
                <p className="mt-2 text-sm text-muted-foreground font-semibold">
                  Let our matching platform automatically connect your experience with verified openings.
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  step: "1",
                  icon: UploadCloud,
                  title: "Upload Your Resume",
                  desc: "We extract skills, experience, keywords, and job preferences automatically — no long setup required.",
                  color: "border-cyan-500/30 text-cyan-500 bg-cyan-500/5",
                },
                {
                  step: "2",
                  icon: Sparkles,
                  title: "We Find the Right Jobs for You",
                  desc: "Our AI scans thousands of openings across popular job boards and shortlists roles that match your background.",
                  color: "border-blue-500/30 text-blue-500 bg-blue-500/5",
                },
                {
                  step: "3",
                  icon: Moon,
                  title: "AI Applies for You, While You Sleep",
                  desc: "Every application is customized: rewritten resume bullets, tailored answers, recruiter-friendly messaging.",
                  color: "border-indigo-500/30 text-indigo-500 bg-indigo-500/5",
                },
              ].map((item) => (
                <div key={item.step} className="group relative rounded-[2rem] border border-border bg-card/65 p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/25 hover:shadow-[0_16px_36px_-20px_rgba(6,182,212,0.2)] text-left flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/[0.02] blur-xl rounded-full pointer-events-none" />
                  <div>
                    <div className="mb-5 flex items-center justify-between">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${item.color} shadow-inner transition-transform duration-300 group-hover:scale-105`}>
                        <item.icon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-6" />
                      </div>
                      <span className="font-display text-4xl font-black bg-gradient-to-br from-slate-900 to-slate-400 dark:from-white dark:to-zinc-600 bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-300">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-cyan-500 dark:group-hover:text-cyan-400 transition-colors leading-tight">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-xs text-muted-foreground font-semibold leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Job List ─────────────────────────────────────────────────── */}
          <div className="space-y-4">
            {jobs.map((job, idx) => (
              <Link key={job.id} href={`/jobs/${job.id}`} className="block group">
                <div className="relative rounded-[1.5rem] border border-border/70 dark:border-white/8 bg-card/60 dark:bg-white/[0.02] overflow-hidden transition-all duration-400 hover:-translate-y-1 hover:border-cyan-500/40 hover:shadow-[0_16px_48px_-16px_rgba(6,182,212,0.2)] p-6 sm:p-7">
                  {/* Hover gradient */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-cyan-50/40 via-transparent to-blue-50/30 dark:from-cyan-950/15 dark:via-transparent dark:to-blue-950/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-left">
                    <div className="flex items-start sm:items-center gap-5">
                      {/* Company logo */}
                      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border dark:border-cyan-300/20 bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950/40 dark:to-blue-950/40 transition-all group-hover:border-cyan-500/50 group-hover:scale-105">
                        {job.startup?.logo_url ? (
                          <Image src={job.startup.logo_url} alt={job.startup?.name ?? ""} fill className="object-cover" />
                        ) : (
                          <Briefcase className="h-7 w-7 text-cyan-600 dark:text-cyan-400" />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-xl font-black text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                            {job.title}
                          </h3>
                          {idx < 2 && (
                            <span className="rounded-full bg-amber-100 dark:bg-amber-900/30 px-2.5 py-0.5 text-[10px] font-black text-amber-700 dark:text-amber-400 uppercase tracking-wide">
                              🔥 Hot
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-1">
                          <p className="font-bold text-cyan-600 dark:text-cyan-300">{job.startup?.name}</p>
                          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            {job.is_remote ? "Remote" : job.location || "Onsite"}
                          </span>
                          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <DollarSign className="h-3.5 w-3.5 shrink-0" />
                            {job.salary_min ? `${job.salary_min / 1000}k` : "Competitive"}
                            {job.salary_max ? ` – ${job.salary_max / 1000}k` : ""}
                          </span>
                          <span className="flex items-center gap-1.5 text-xs font-bold text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30 border border-green-200/60 dark:border-green-800/30 px-2.5 py-1 rounded-full">
                            <Zap className="h-3 w-3" />
                            {job.equity_min !== null ? `${job.equity_min}%` : "0%"}
                            {job.equity_max !== null && job.equity_max !== job.equity_min ? ` – ${job.equity_max}%` : ""} Equity
                          </span>
                        </div>
                        {job.tags?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {job.tags.slice(0, 3).map((tag) => (
                              <span key={tag.id} className="rounded-lg border border-border dark:border-white/10 bg-muted/40 dark:bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                                {tag.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:flex-col md:items-end gap-4 pt-4 md:pt-0 border-t md:border-0 border-border/60 dark:border-white/5">
                      <div className="flex flex-col items-start md:items-end gap-1.5">
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Users className="h-3.5 w-3.5" />
                          {job.application_count} applicant{job.application_count === 1 ? "" : "s"}
                        </span>
                      </div>
                      <Button className="hidden rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white px-6 font-black shadow-lg shadow-cyan-500/20 transition-transform group-hover:scale-105 sm:flex">
                        Easy Apply <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {jobs.length === 0 && (
            <div className="py-24 text-center">
              <div className="h-20 w-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-5">
                <Briefcase className="h-10 w-10 text-muted-foreground opacity-30" />
              </div>
              <p className="text-muted-foreground text-lg font-medium">No roles found matching your search.</p>
              <Link href="/jobs" className="inline-flex items-center gap-2 mt-4 text-cyan-600 dark:text-cyan-400 font-bold hover:underline">
                Clear filters <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {/* ── CTA Banner ────────────────────────────────────────────────── */}
          <div className="mt-16 rounded-[2rem] bg-gradient-to-br from-cyan-600 via-blue-600 to-indigo-600 p-12 text-center relative overflow-hidden shadow-2xl shadow-blue-500/20">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent" />
            <div className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-white/10 blur-[60px]" />
            <TrendingUp className="h-12 w-12 text-white/60 mx-auto mb-4 relative z-10" />
            <h3 className="relative z-10 mb-3 text-2xl font-black text-white">
              Don't see your dream role?
            </h3>
            <p className="text-blue-100 mb-8 max-w-md mx-auto relative z-10">
              Create a profile and let startups discover you. Our Synergy Engine matches you with founders who need your exact skills.
            </p>
            <Link href="/onboarding" className="relative z-10 inline-block">
              <Button className="rounded-2xl bg-white hover:bg-blue-50 text-blue-700 font-black px-8 h-13 shadow-xl">
                Create Builder Profile <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
