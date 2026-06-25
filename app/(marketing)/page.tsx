import type { Metadata } from "next";
import Link from "next/link";
import {
  Rocket,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  TrendingUp,
  Activity,
  BarChart3,
  BriefcaseBusiness,
  Network,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils/helpers";
import { LiveStats } from "@/components/marketing/LiveStats";
import { InteractiveDemo } from "@/components/shared/InteractiveDemo";
import { SynergyCalculator } from "@/components/marketing/SynergyCalculator";
import { InteractiveHero } from "@/components/marketing/InteractiveHero";
import {
  features,
  categories,
  proofPoints,
  audiences,
  workflow,
} from "@/components/marketing/MarketingData";
import { buildLandingSnapshot } from "@/lib/marketing/landing-insights";

export const metadata: Metadata = {
  title: "StartupSync — Equity-Transparent Startup Hiring & Founder Network",
  description: "Find startup jobs showing salary and equity upfront. Connect with verified builders, track founder velocity logs, and build your startup network.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "StartupSync — Equity-Transparent Startup Hiring & Founder Network",
    description: "Find startup jobs showing salary and equity upfront. Connect with verified builders, track founder velocity logs, and build your startup network.",
    url: "https://startupsync.com",
    siteName: "StartupSync",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "StartupSync Platform Preview",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "StartupSync — Equity-Transparent Startup Hiring & Founder Network",
    description: "Find startup jobs showing salary and equity upfront. Connect with verified builders and founders.",
    images: ["/twitter-image.png"],
  },
};

export default async function LandingPage() {
  const supabase = await createClient();

  const [
    { count: foundersCount },
    { count: startupsCount },
    { count: jobsCount },
    { count: communityCount },
    { data: featuredStartups },
  ] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "founder"),
    supabase.from("startups").select("id", { count: "exact", head: true }).eq("is_published", true),
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase
      .from("startups")
      .select("id, slug, name, tagline, stage, logo_url")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const featured = (featuredStartups ?? []) as Array<{
    id: string;
    slug: string | null;
    name: string;
    tagline: string | null;
    stage: string | null;
    logo_url: string | null;
  }>;
  const landingSnapshot = buildLandingSnapshot({
    founders: foundersCount,
    startups: startupsCount,
    jobs: jobsCount,
    community: communityCount,
    featuredStartups: featured.length,
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "StartupSync",
    "url": "https://startupsync.com",
    "description": "Equity-Transparent Startup Hiring & Founder Network",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://startupsync.com/jobs?query={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:36px_36px]" />
        <div className="absolute inset-x-0 top-0 h-[560px] bg-gradient-to-b from-primary/[0.08] to-transparent" />
      </div>

      <InteractiveHero
        jobsCount={jobsCount ?? 0}
        statsChild={
          <LiveStats
            initial={{
              founders: foundersCount ?? 0,
              startups: startupsCount ?? 0,
              jobs: jobsCount ?? 0,
              community: communityCount ?? 0,
            }}
          />
        }
      />

      <section className="relative -mt-8 pb-16" aria-labelledby="marketplace-snapshot-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-border/80 bg-card/95 p-5 shadow-sm backdrop-blur sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl text-left">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-black uppercase tracking-widest text-primary">
                  <Activity className="h-3.5 w-3.5" />
                  Marketplace status: {landingSnapshot.status}
                </span>
                <h2 id="marketplace-snapshot-heading" className="mt-3 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                  One operating layer for discovery, hiring, and warm intros.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  StartupSync turns founder profiles, startup pages, jobs, launch signals, and direct conversations into one measurable network.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[520px]">
                {[
                  { label: "Market score", value: landingSnapshot.marketplaceScore, icon: BarChart3 },
                  { label: "Founders", value: landingSnapshot.founders, icon: Network },
                  { label: "Startups", value: landingSnapshot.startups, icon: Rocket },
                  { label: "Open jobs", value: landingSnapshot.jobs, icon: BriefcaseBusiness },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg border border-border/70 bg-background/55 p-4 text-left">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{item.label}</p>
                      <item.icon className="h-4 w-4 text-primary" />
                    </div>
                    <p className="mt-2 text-2xl font-black text-foreground">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-3 border-t border-border/60 pt-4 md:grid-cols-3">
              {[
                {
                  title: "For builders",
                  body: "Create a credible profile, publish work, and get found through live execution signals.",
                  href: "/signup",
                },
                {
                  title: "For hiring teams",
                  body: "Post roles with compensation and equity context so candidates know what is real.",
                  href: "/jobs",
                },
                {
                  title: "For startup discovery",
                  body: "Browse active startups by stage, category, traction, and founder momentum.",
                  href: "/startups",
                },
              ].map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="rounded-lg border border-border/70 bg-background/40 p-4 text-left transition-colors hover:border-primary/35 hover:bg-muted/40"
                >
                  <h3 className="text-sm font-black text-foreground">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.body}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-black text-primary">
                    Open path <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Walkthrough laptop display & Synergy Calculator */}
      <section className="relative pb-16" aria-label="Ecosystem Demo and Synergy Calculator">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative mx-auto max-w-5xl">
            <InteractiveDemo />
          </div>
          <div className="relative mt-16">
            <SynergyCalculator />
          </div>
        </div>
      </section>

      {/* Proof points section */}
      <section className="relative pb-16" aria-label="Ecosystem Proof Points">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 rounded-lg border border-border/60 bg-card/75 p-3.5 shadow-inner backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4">
            {proofPoints.map((point) => (
              <div 
                key={point} 
                className="flex items-center gap-3 rounded-lg border border-border/80 bg-background/65 px-5 py-4 shadow-sm group hover:-translate-y-0.5 hover:border-emerald-500/30 dark:hover:border-emerald-500/40 hover:shadow-depth-2 transition-all duration-300 select-none cursor-default"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform duration-300">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Audience Focus Cards */}
      <section className="py-20" aria-labelledby="audience-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-left">
          <div className="mb-14 max-w-2xl">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50/80 dark:border-amber-900/40 dark:bg-amber-950/40 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest font-display">
              Ecosystem Design
            </span>
            <h2 id="audience-heading" className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl leading-tight text-slate-900 dark:text-white">
              A command center for builders, not a static list.
            </h2>
            <p className="mt-4 text-sm text-muted-foreground font-semibold leading-relaxed">
              StartupSync integrates the fragmented startup lifecycle into a single hub: founder reputation, transparent hiring metrics, execution loops, and real-time intros.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {audiences.map((item, idx) => {
              const accentColor = idx === 0 ? "amber" : idx === 1 ? "blue" : "violet";
              return (
                <div 
                  key={item.title} 
                  className={cn(
                    "rounded-lg border border-border/80 bg-card/75 p-8 text-left relative overflow-hidden group hover:-translate-y-1 transition-all duration-300",
                    accentColor === "amber" && "hover:border-amber-500/30 dark:hover:border-amber-500/40 hover:shadow-[0_20px_45px_-30px_rgba(245,158,11,0.2)]",
                    accentColor === "blue" && "hover:border-blue-500/30 dark:hover:border-blue-500/40 hover:shadow-[0_20px_45px_-30px_rgba(59,130,246,0.2)]",
                    accentColor === "violet" && "hover:border-violet-500/30 dark:hover:border-violet-500/40 hover:shadow-[0_20px_45px_-30px_rgba(139,92,246,0.2)]"
                  )}
                >
                  <div className={cn(
                    "mb-6 flex h-12 w-12 items-center justify-center rounded-lg border shadow-sm transition-all duration-300 group-hover:scale-105",
                    accentColor === "amber" && "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
                    accentColor === "blue" && "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400",
                    accentColor === "violet" && "bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400"
                  )}>
                    <item.icon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-6" />
                  </div>
                  
                  <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">{item.title}</h3>
                  <p className="mt-3.5 text-xs text-muted-foreground leading-relaxed font-semibold">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Startups launchpad */}
      <section className="py-20" aria-labelledby="featured-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-left">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-6">
            <div>
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 dark:border-indigo-900/40 dark:bg-indigo-950/40 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest font-display">
                Featured Launchpad
              </span>
              <h2 id="featured-heading" className="font-display text-gradient text-3xl font-black tracking-tight sm:text-4xl text-slate-900 dark:text-white">
                Latest Active Startups
              </h2>
              <p className="mt-2 text-xs text-muted-foreground font-semibold">
                Pioneering companies active in the platform building out new solutions.
              </p>
            </div>
            <Link href="/startups">
              <Button variant="ghost" className="group h-11 px-4 font-bold border border-border/80 bg-white/40 dark:bg-zinc-950/30 hover:bg-slate-100 dark:hover:bg-zinc-900 rounded-xl">
                Explore Directory <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((startup) => (
              <Link 
                key={startup.id} 
                href={`/startups/${startup.id}`} 
                className="group relative rounded-lg border border-border/80 bg-card/75 p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/30 dark:hover:border-blue-500/40 hover:shadow-[0_20px_50px_-32px_rgba(37,99,235,0.25)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="h-12 w-12 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 transition-all duration-300 group-hover:scale-105 shadow-sm">
                      <Rocket className="h-6 w-6 group-hover:rotate-3 transition-transform" />
                    </div>
                    {startup.stage && (
                      <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-display">
                        {startup.stage}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-slate-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{startup.name}</h3>
                  <p className="mt-2.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed font-semibold">
                    {startup.tagline || "No tagline yet."}
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-border/40 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Launch Profile</span>
                  <ExternalLink className="h-4 w-4 text-slate-400 dark:text-zinc-500 transition-all duration-200 group-hover:scale-110 group-hover:text-blue-500" />
                </div>
              </Link>
            ))}
          </div>

          {featured.length === 0 && (
            <div className="rounded-lg border border-border/60 bg-card/50 p-12 text-center text-xs font-semibold text-muted-foreground">
              No published startups active on the launchpad.
            </div>
          )}
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 bg-white/10 dark:bg-zinc-950/10 border-y border-border/50" aria-labelledby="categories-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 id="categories-heading" className="font-display text-gradient text-3xl font-black tracking-tight mb-12">Browse by Domain Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link 
                key={cat} 
                href={`/startups?category=${encodeURIComponent(cat)}`} 
                className="rounded-lg border border-border/60 bg-card/75 p-6 flex flex-col justify-center items-center text-center cursor-pointer group hover:-translate-y-0.5 hover:border-blue-500/30 dark:hover:border-blue-500/40 hover:shadow-md transition-all duration-300"
              >
                <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Restructured Workflow Section (Operating Loop) */}
      <section className="py-24 relative overflow-hidden text-left" aria-labelledby="workflow-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 dark:border-emerald-900/40 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest font-display">
                Operating Loop
              </span>
              <h2 id="workflow-heading" className="font-display text-gradient text-4xl font-black tracking-tight sm:text-5xl leading-tight">
                Turn invisible progress into active momentum.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground font-semibold">
                Ecosystem networks thrive on velocity, not static profiles. We connect your team, traction, milestones, and hiring demands directly in the social loops.
              </p>
              <div className="mt-8 flex items-center gap-4 rounded-lg border border-border/80 bg-card/75 p-5 shadow-inner">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <TrendingUp className="h-5 w-5 signal-pulse" />
                </div>
                <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400 leading-relaxed">
                  Engineered around repeat visibility loops: publish, index momentum, interact, and invite matches.
                </p>
              </div>
            </div>

            {/* Custom Workflow Timeline */}
            <div className="relative pl-6 lg:pl-10">
              {/* Timeline Connector Line */}
              <div className="absolute left-6 lg:left-10 top-6 bottom-6 w-0.5 bg-gradient-to-b from-blue-500 via-emerald-500 to-violet-500 pointer-events-none" />

              <div className="space-y-8">
                {workflow.map((item) => (
                  <div key={item.step} className="group relative flex gap-6 sm:gap-8 items-start pl-8">
                    {/* Timeline Node Badge */}
                    <div className="absolute -left-3.5 top-0 flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 dark:bg-zinc-950 border-2 border-indigo-500 text-indigo-500 font-display text-[10px] font-black group-hover:scale-110 group-hover:border-indigo-400 group-hover:text-indigo-400 transition-all duration-300 z-10 shadow-md">
                      {item.step}
                    </div>
                    <div className="rounded-lg border border-border/60 bg-card/75 group-hover:border-indigo-500/30 p-6 flex-1 text-left relative overflow-hidden transition-all duration-300">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{item.title}</h3>
                      <p className="mt-2 text-xs text-muted-foreground font-semibold leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Core Features Grid */}
      <section className="py-24 border-t border-border/50" aria-labelledby="features-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-left">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-widest font-display">
              Feature Suite
            </span>
            <h2 id="features-heading" className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl leading-tight">
              Everything required to scale your reach
            </h2>
            <p className="mt-4 text-sm text-muted-foreground font-semibold leading-relaxed">
              From matchmaking to direct execution updates, StartupSync provides comprehensive tools for modern scaling.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div 
                key={feature.title} 
                className="rounded-lg border border-border/80 bg-card/75 p-7 text-left relative overflow-hidden group hover:-translate-y-1 hover:border-blue-500/30 dark:hover:border-blue-500/40 hover:shadow-[0_20px_45px_-30px_rgba(59,130,246,0.18)] transition-all duration-300"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 shadow-sm transition-all duration-300 group-hover:scale-105">
                  <feature.icon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-6" />
                </div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-100">{feature.title}</h3>
                <p className="mt-3.5 text-xs text-muted-foreground leading-relaxed font-semibold">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Conversion Focused Premium CTA Section */}
      <section className="relative py-28 overflow-hidden border-t border-border/40" aria-label="Signup Call To Action">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/20 to-indigo-950/20 dark:from-blue-950/40 dark:to-indigo-950/40 -z-10" />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="font-display text-gradient text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl mb-6">
            Ready to turn network momentum into growth?
          </h2>
          <p className="text-base text-muted-foreground mb-10 max-w-xl mx-auto font-semibold leading-relaxed">
            Create your personalized builder card, index your startup stage, share hiring demands, and align with verified founders.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/jobs">
              <Button size="lg" className="h-14 px-8 rounded-lg text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-500/20">
                Browse Open Jobs
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline" className="h-14 px-8 rounded-lg text-sm font-bold border border-border/80 bg-card/70 text-slate-800 dark:text-zinc-150 hover:bg-slate-100 dark:hover:bg-zinc-900">
                Create Free Profile
              </Button>
            </Link>
          </div>
        </div>
      </section>
      
      {/* Custom Styles for Button Sweep Shimmer */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shimmer-sweep {
          0% { transform: skewX(-12deg) translateX(-150%); }
          100% { transform: skewX(-12deg) translateX(350%); }
        }
        .group:hover .group-hover\\:animate-shimmer-sweep {
          animation: shimmer-sweep 1.8s infinite ease-out;
        }
      `}} />
    </div>
  );
}
