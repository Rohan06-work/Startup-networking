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
  Zap,
  Star,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils/helpers";
import { LiveStats } from "@/components/marketing/LiveStats";
import { InteractiveDemo } from "@/components/shared/InteractiveDemo";
import { SynergyCalculator } from "@/components/marketing/SynergyCalculator";
import { InteractiveHero } from "@/components/marketing/InteractiveHero";
import { ScrollReveal } from "@/components/marketing/ScrollReveal";
import { LogoCloud } from "@/components/marketing/LogoCloud";
import { TestimonialCarousel } from "@/components/marketing/TestimonialCarousel";
import { WorkflowTimeline } from "@/components/marketing/WorkflowTimeline";
import { InteractiveBentoCard } from "@/components/marketing/InteractiveBentoCard";
import { BackgroundEffects } from "@/components/marketing/BackgroundEffects";
import { LiveMatchSimulator } from "@/components/marketing/LiveMatchSimulator";
import {
  TransparentCompWidget,
  VelocityFeedWidget,
  SynergySandboxWidget,
  VentureScoutWidget
} from "@/components/marketing/BentoWidgets";
import {
  features,
  categories,
  proofPoints,
  audiences,
  workflow,
} from "@/components/marketing/MarketingData";
import { buildLandingSnapshot } from "@/lib/marketing/landing-insights";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { PricingTeaser } from "@/components/marketing/PricingTeaser";

export const metadata: Metadata = {
  title: "StartupSync — The Ultimate Value Platform for Startups",
  description: "Accelerate your startup's growth. Connect with verified builders, track founder velocity logs, and access real value to scale your startup.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "StartupSync — The Ultimate Value Platform for Startups",
    description: "Accelerate your startup's growth. Connect with verified builders, track founder velocity logs, and access real value to scale your startup.",
    url: "https://startupsync.com",
    siteName: "StartupSync",
    images: [
      {
        url: "/opengraph-image",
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
    title: "StartupSync — The Ultimate Value Platform for Startups",
    description: "Accelerate your startup's growth. Connect with verified builders, track founder velocity logs, and access real value to scale your startup.",
    images: ["/twitter-image"],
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

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "StartupSync",
      "url": "https://startupsync.com",
      "description": "The Ultimate Value Platform for Startups",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://startupsync.com/startups?query={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "StartupSync Platform",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      },
      "description": "A centralized network for accelerating your startup's growth with actionable insights, a vetted founder network, and transparent performance metrics."
    }
  ];

  /* Accent colors for feature bento cards */
  const featureAccents = [
    { border: "hover:border-blue-500/40", shadow: "hover:shadow-[0_24px_50px_-30px_rgba(59,130,246,0.22)]", iconBg: "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400", gradient: "from-blue-500/[0.04]" },
    { border: "hover:border-violet-500/40", shadow: "hover:shadow-[0_24px_50px_-30px_rgba(139,92,246,0.22)]", iconBg: "bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400", gradient: "from-violet-500/[0.04]" },
    { border: "hover:border-emerald-500/40", shadow: "hover:shadow-[0_24px_50px_-30px_rgba(16,185,129,0.22)]", iconBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400", gradient: "from-emerald-500/[0.04]" },
    { border: "hover:border-amber-500/40", shadow: "hover:shadow-[0_24px_50px_-30px_rgba(245,158,11,0.22)]", iconBg: "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400", gradient: "from-amber-500/[0.04]" },
    { border: "hover:border-rose-500/40", shadow: "hover:shadow-[0_24px_50px_-30px_rgba(244,63,94,0.22)]", iconBg: "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400", gradient: "from-rose-500/[0.04]" },
    { border: "hover:border-cyan-500/40", shadow: "hover:shadow-[0_24px_50px_-30px_rgba(6,182,212,0.22)]", iconBg: "bg-cyan-500/10 border-cyan-500/20 text-cyan-600 dark:text-cyan-400", gradient: "from-cyan-500/[0.04]" },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-background" style={{ position: 'relative' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      {/* ── Background Effects ────────────────────────────────────── */}
      <BackgroundEffects />

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 1 — Hero                                              */}
      {/* ═══════════════════════════════════════════════════════════════ */}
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

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 2 — Logo Cloud (Social proof strip)                   */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="blur-in">
        <LogoCloud />
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 3 — Marketplace Snapshot                              */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="slide-up" stagger>
        <section className="relative pb-16" aria-labelledby="marketplace-snapshot-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-[2.2rem] border border-border/80 bg-card/95 p-6 shadow-xl backdrop-blur-xl sm:p-8 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.02] to-transparent pointer-events-none" />
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
                <div className="max-w-2xl text-left">
                  <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-black uppercase tracking-widest text-primary">
                    <Activity className="h-3.5 w-3.5" />
                    Marketplace status: {landingSnapshot.status}
                  </span>
                  <h2 id="marketplace-snapshot-heading" className="mt-4 text-2xl font-black tracking-tight text-foreground sm:text-3xl lg:text-4xl text-balance">
                    One operating layer for growth, insights, and execution.
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground font-semibold">
                    StartupSync turns founder profiles, startup pages, resources, launch signals, and direct conversations into one measurable value network.
                  </p>
                </div>

                {/* ── 3D Depth Metric Cards ─────────────────────────── */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[520px]">
                  {[
                    { label: "Market score", value: landingSnapshot.marketplaceScore, icon: BarChart3, color: "blue" },
                    { label: "Founders", value: landingSnapshot.founders, icon: Network, color: "violet" },
                    { label: "Startups", value: landingSnapshot.startups, icon: Rocket, color: "emerald" },
                    { label: "Open jobs", value: landingSnapshot.jobs, icon: BriefcaseBusiness, color: "amber" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={cn(
                        "rounded-2xl border bg-background/55 p-4 text-left shadow-sm relative overflow-hidden group/stat transition-all duration-300 hover:-translate-y-0.5",
                        item.color === "blue" && "border-blue-500/15 hover:border-blue-500/30 hover:shadow-[0_12px_30px_-20px_rgba(59,130,246,0.2)]",
                        item.color === "violet" && "border-violet-500/15 hover:border-violet-500/30 hover:shadow-[0_12px_30px_-20px_rgba(139,92,246,0.2)]",
                        item.color === "emerald" && "border-emerald-500/15 hover:border-emerald-500/30 hover:shadow-[0_12px_30px_-20px_rgba(16,185,129,0.2)]",
                        item.color === "amber" && "border-amber-500/15 hover:border-amber-500/30 hover:shadow-[0_12px_30px_-20px_rgba(245,158,11,0.2)]",
                      )}
                    >
                      {/* Inner glow border */}
                      <div className={cn(
                        "absolute inset-0 opacity-0 group-hover/stat:opacity-100 transition-opacity duration-300 pointer-events-none",
                        item.color === "blue" && "bg-gradient-to-br from-blue-500/[0.06] to-transparent",
                        item.color === "violet" && "bg-gradient-to-br from-violet-500/[0.06] to-transparent",
                        item.color === "emerald" && "bg-gradient-to-br from-emerald-500/[0.06] to-transparent",
                        item.color === "amber" && "bg-gradient-to-br from-amber-500/[0.06] to-transparent",
                      )} />
                      <div className="flex items-center justify-between gap-2 relative z-10">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{item.label}</p>
                        <item.icon className={cn(
                          "h-4 w-4 transition-transform duration-300 group-hover/stat:scale-110",
                          item.color === "blue" && "text-blue-600 dark:text-blue-400",
                          item.color === "violet" && "text-violet-600 dark:text-violet-400",
                          item.color === "emerald" && "text-emerald-600 dark:text-emerald-400",
                          item.color === "amber" && "text-amber-600 dark:text-amber-400",
                        )} />
                      </div>
                      <p className="mt-2.5 text-2xl font-black text-foreground relative z-10">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Value Proposition Cards ──────────────────────────── */}
              <div className="mt-6 grid gap-4 border-t border-border/60 pt-5 md:grid-cols-3 relative z-10">
                {[
                  {
                    title: "For accelerating founders",
                    body: "Access actionable playbooks, insights, and tools to navigate growth bottlenecks.",
                    href: "/resources",
                    icon: Zap,
                    accent: "emerald",
                  },
                  {
                    title: "For growth teams",
                    body: "Discover proven GTM strategies and optimize your conversion funnels.",
                    href: "/growth",
                    icon: Star,
                    accent: "blue",
                  },
                  {
                    title: "For ecosystem building",
                    body: "Browse active startups by stage, category, traction, and founder momentum.",
                    href: "/startups",
                    icon: Rocket,
                    accent: "violet",
                  },
                ].map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={cn(
                      "rounded-[1.6rem] border border-border/70 bg-background/40 p-5 text-left transition-all duration-300 hover:scale-[1.01] hover:shadow-md group/vp flex gap-4 items-start",
                      item.accent === "emerald" && "hover:border-emerald-500/35 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/15",
                      item.accent === "blue" && "hover:border-blue-500/35 hover:bg-blue-50/30 dark:hover:bg-blue-950/15",
                      item.accent === "violet" && "hover:border-violet-500/35 hover:bg-violet-50/30 dark:hover:bg-violet-950/15",
                    )}
                  >
                    <div className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border shadow-sm transition-all duration-300 group-hover/vp:scale-105",
                      item.accent === "emerald" && "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
                      item.accent === "blue" && "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400",
                      item.accent === "violet" && "bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400",
                    )}>
                      <item.icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-foreground">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground font-semibold">{item.body}</p>
                      <span className={cn(
                        "mt-3 inline-flex items-center gap-1 text-xs font-black transition-colors",
                        item.accent === "emerald" && "text-emerald-600 dark:text-emerald-400",
                        item.accent === "blue" && "text-blue-600 dark:text-blue-400",
                        item.accent === "violet" && "text-violet-600 dark:text-violet-400",
                      )}>
                        Open path <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/vp:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 3.5 — Live Match Engine Simulator                       */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="scale-in">
        <LiveMatchSimulator />
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 4 — Interactive Demo & Synergy Calculator             */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="fade-in">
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
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 5 — Ecosystem Proof Points                           */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="scale-in" stagger>
        <section className="relative pb-16" aria-label="Ecosystem Proof Points">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-4 rounded-[2rem] border border-border/60 bg-card/75 p-4 shadow-inner backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4">
              {proofPoints.map((point: any) => (
                <div 
                  key={point} 
                  className="flex items-center gap-3.5 rounded-2xl border border-border/80 bg-background/65 px-5 py-4 shadow-sm group hover:-translate-y-0.5 hover:border-emerald-500/30 dark:hover:border-emerald-500/40 hover:shadow-depth-2 transition-all duration-300 select-none cursor-default"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform duration-300">
                    <CheckCircle2 className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 6 — Testimonials                                     */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="slide-left">
        <TestimonialCarousel />
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 7 — Ecosystem Design (Audience cards)                */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="slide-right" stagger>
        <section className="py-20" aria-labelledby="audience-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-left">
            <div className="mb-14 max-w-2xl">
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50/80 dark:border-amber-900/40 dark:bg-amber-950/40 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest font-display">
                Ecosystem Design
              </span>
              <h2 id="audience-heading" className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl leading-tight text-slate-900 dark:text-white text-balance">
                A command center for builders, not a static list.
              </h2>
              <p className="mt-4 text-sm text-muted-foreground font-semibold leading-relaxed">
                StartupSync integrates the fragmented startup lifecycle into a single hub: founder reputation, transparent hiring metrics, execution loops, and real-time intros.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {audiences.map((item: any, idx: number) => {
                const accentColor = idx === 0 ? "amber" : idx === 1 ? "blue" : "violet";
                return (
                  <div 
                    key={item.title} 
                    className={cn(
                      "rounded-[2rem] border border-border/80 bg-card/75 p-8 text-left relative overflow-hidden group hover:-translate-y-1 transition-all duration-300",
                      accentColor === "amber" && "hover:border-amber-500/30 dark:hover:border-amber-500/40 hover:shadow-[0_20px_45px_-30px_rgba(245,158,11,0.2)]",
                      accentColor === "blue" && "hover:border-blue-500/30 dark:hover:border-blue-500/40 hover:shadow-[0_20px_45px_-30px_rgba(59,130,246,0.2)]",
                      accentColor === "violet" && "hover:border-violet-500/30 dark:hover:border-violet-500/40 hover:shadow-[0_20px_45px_-30px_rgba(139,92,246,0.2)]"
                    )}
                  >
                    <div className={cn(
                      "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-gradient-to-br",
                      accentColor === "amber" && "from-amber-500/[0.04] to-transparent",
                      accentColor === "blue" && "from-blue-500/[0.04] to-transparent",
                      accentColor === "violet" && "from-violet-500/[0.04] to-transparent"
                    )} />

                    <div className={cn(
                      "mb-6 flex h-12 w-12 items-center justify-center rounded-xl border shadow-sm transition-all duration-300 group-hover:scale-105 relative z-10",
                      accentColor === "amber" && "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
                      accentColor === "blue" && "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400",
                      accentColor === "violet" && "bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400"
                    )}>
                      <item.icon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-6" />
                    </div>
                    
                    <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 relative z-10">{item.title}</h3>
                    <p className="mt-3.5 text-xs text-muted-foreground leading-relaxed font-semibold relative z-10">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 8 — Featured Launchpad Startups                      */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="blur-in" stagger>
        <section className="py-20" aria-labelledby="featured-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-left">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-6">
              <div>
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 dark:border-indigo-900/40 dark:bg-indigo-950/40 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest font-display">
                  Featured Launchpad
                </span>
                <h2 id="featured-heading" className="font-display text-gradient text-3xl font-black tracking-tight sm:text-4xl text-slate-900 dark:text-white text-balance">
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
                  className="group relative rounded-[2rem] border border-border/80 bg-card/75 p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/30 dark:hover:border-blue-500/40 hover:shadow-[0_20px_50px_-32px_rgba(37,99,235,0.25)] flex flex-col justify-between overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-[2rem]" />
                  <div className="relative z-10">
                    <div className="flex items-start justify-between">
                      <div className="h-12 w-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 transition-all duration-300 group-hover:scale-105 shadow-sm">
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
                  <div className="mt-6 pt-5 border-t border-border/40 flex items-center justify-between relative z-10">
                    <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Launch Profile</span>
                    <ExternalLink className="h-4 w-4 text-slate-400 dark:text-zinc-500 transition-all duration-200 group-hover:scale-110 group-hover:text-blue-500" />
                  </div>
                </Link>
              ))}
            </div>

            {featured.length === 0 && (
              <div className="rounded-[2rem] border border-border/60 bg-card/50 p-12 text-center text-xs font-semibold text-muted-foreground">
                No published startups active on the launchpad.
              </div>
            )}
          </div>
        </section>
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 9 — Browse by Domain Category                        */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="slide-up" stagger>
        <section className="py-20 relative" aria-labelledby="categories-heading">
          {/* Section gradient background */}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-50/50 via-indigo-50/30 to-transparent dark:from-blue-950/20 dark:via-indigo-950/10 dark:to-transparent pointer-events-none" />
          {/* Top separator glow line */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-400/20 to-transparent dark:via-blue-400/30" />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <h2 id="categories-heading" className="font-display text-gradient text-3xl font-black tracking-tight mb-12">Browse by Domain Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((cat: any) => (
                <Link 
                  key={cat} 
                  href={`/startups?category=${encodeURIComponent(cat)}`} 
                  className="rounded-2xl border border-border/60 bg-card/75 p-6 flex flex-col justify-center items-center text-center cursor-pointer group hover:-translate-y-0.5 hover:border-blue-500/30 dark:hover:border-blue-500/40 hover:shadow-md transition-all duration-300"
                >
                  <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">{cat}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 10 — Operating Loop / Workflow Timeline               */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="fade-in">
        <section className="py-24 relative overflow-hidden text-left" aria-labelledby="workflow-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <WorkflowTimeline items={workflow} />
          </div>
        </section>
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 11 — Feature Suite (Bento Grid)                      */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="scale-in" stagger>
        <section className="py-24 relative" aria-labelledby="features-heading">
          {/* Section gradient background */}
          <div className="absolute inset-0 bg-gradient-to-b from-violet-50/30 via-transparent to-blue-50/20 dark:from-violet-950/15 dark:via-transparent dark:to-blue-950/10 pointer-events-none" />
          {/* Top separator glow line */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-violet-400/15 to-transparent dark:via-violet-400/25" />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-left relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-widest font-display">
                Feature Suite
              </span>
              <h2 id="features-heading" className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl leading-tight text-balance">
                Everything required to scale your reach
              </h2>
              <p className="mt-4 text-sm text-muted-foreground font-semibold leading-relaxed">
                From matchmaking to direct execution updates, StartupSync provides comprehensive tools for modern scaling.
              </p>
            </div>

            {/* ── Bento Grid Layout ─────────────────────────── */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature: any, idx: number) => {
                const accent = featureAccents[idx % featureAccents.length];
                const isLarge = idx === 0;
                return (
                  <InteractiveBentoCard 
                    key={feature.title} 
                    className={cn(
                      "bento-card p-8 text-left group",
                      accent.border,
                      accent.shadow,
                      isLarge && "sm:col-span-2 sm:row-span-1 lg:col-span-2"
                    )}
                    gradientClassName={cn("rounded-[2rem] bg-gradient-to-br to-transparent", accent.gradient)}
                  >
                    <div className={cn(
                      "mb-5 flex items-center justify-center rounded-xl border shadow-sm transition-all duration-300 group-hover:scale-105 relative z-10",
                      isLarge ? "h-14 w-14" : "h-11 w-11",
                      accent.iconBg,
                    )}>
                      <feature.icon className={cn(
                        "transition-transform duration-300 group-hover:rotate-6",
                        isLarge ? "h-6 w-6" : "h-5 w-5"
                      )} />
                    </div>
                    <h3 className={cn(
                      "font-bold tracking-tight text-slate-900 dark:text-zinc-100 relative z-10",
                      isLarge ? "text-2xl" : "text-lg"
                    )}>{feature.title}</h3>
                    <p className={cn(
                      "mt-3.5 text-muted-foreground leading-relaxed font-semibold relative z-10",
                      isLarge ? "text-sm max-w-lg" : "text-xs"
                    )}>
                      {feature.description}
                    </p>
                    
                    {/* Interactive widgets for high-fidelity showcase */}
                    {feature.title === "Startup Profiles" && <VelocityFeedWidget />}
                    {feature.title === "Job Board" && <TransparentCompWidget />}
                    {feature.title === "Founder Network" && <SynergySandboxWidget />}
                    {feature.title === "Verified Profiles" && <VentureScoutWidget />}
                  </InteractiveBentoCard>
                );
              })}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 11.5 — FAQ Accordion                                  */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="fade-in">
        <FaqAccordion />
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 11.7 — Pricing Teaser                                 */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="scale-in" stagger>
        <PricingTeaser />
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SECTION 12 — Final CTA                                       */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <ScrollReveal variant="scale-in">
        <section className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" aria-label="Signup Call To Action">
          {/* Glass Card Container */}
          <div className="relative overflow-hidden rounded-[2.5rem] border border-border/80 bg-card/65 px-8 py-16 text-center shadow-xl backdrop-blur-2xl sm:px-16 sm:py-24">
            
            {/* Inner decorative neon glowing backlights */}
            <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.03] to-violet-500/[0.03] dark:from-blue-500/[0.05] to-violet-500/[0.05]" />
              <div className="absolute -top-[30%] -left-[10%] w-[350px] h-[350px] rounded-full bg-blue-500/10 dark:bg-blue-500/15 blur-[90px] animate-float-slow" />
              <div className="absolute -bottom-[30%] -right-[10%] w-[320px] h-[320px] rounded-full bg-violet-500/10 dark:bg-violet-500/15 blur-[90px] animate-float-delayed" />
            </div>

            <div className="mx-auto max-w-2xl relative z-10">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 dark:border-indigo-900/40 bg-indigo-50/80 dark:bg-indigo-950/40 px-3 py-1.5 text-xs font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-widest">
                Start building today
              </span>
              
              <h2 className="font-display text-gradient text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl mb-6 text-balance leading-none">
                Ready to turn network momentum into growth?
              </h2>
              
              <p className="text-sm text-muted-foreground mb-10 max-w-lg mx-auto font-semibold leading-relaxed">
                Create your personalized founder profile, access growth playbooks, and connect with top-tier operators.
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <Link href="/resources" className="w-full sm:w-auto">
                  <Button variant="gradient" size="xl" className="w-full shadow-xl shadow-blue-500/15 group relative overflow-hidden rounded-2xl">
                    <span className="absolute inset-0 w-1/3 h-full bg-white/20 transform -skew-x-12 -translate-x-full group-hover:animate-shimmer-sweep pointer-events-none" />
                    Explore Value Hub
                  </Button>
                </Link>
                <Link href="/signup" className="w-full sm:w-auto">
                  <Button variant="outline" size="xl" className="w-full rounded-2xl border-slate-200 dark:border-zinc-800 bg-white/40 dark:bg-zinc-950/20 text-slate-700 dark:text-zinc-300 hover:bg-slate-100/50 dark:hover:bg-zinc-900/50">
                    Create Free Profile
                  </Button>
                </Link>
              </div>

              {/* ── Micro Trust Signals ─────────────────────────── */}
              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-semibold text-muted-foreground/80">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  No credit card required
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-blue-500" />
                  2-minute setup
                </span>
                <span className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 text-amber-500" />
                  Free forever
                </span>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      
      {/* Custom Styles for Button Sweep Shimmer and Floating Blobs */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-40px) scale(1.08); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) scale(1.08); }
          50% { transform: translateY(40px) scale(1); }
        }
        .animate-float-slow {
          animation: float-slow 15s infinite ease-in-out;
        }
        .animate-float-delayed {
          animation: float-delayed 18s infinite ease-in-out;
        }
      `}} />
    </div>
  );
}
