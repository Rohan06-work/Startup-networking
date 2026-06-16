import Link from "next/link";
import Image from "next/image";
import {
  Rocket,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { LiveStats } from "@/components/marketing/LiveStats";
import { InteractiveDemo } from "@/components/shared/InteractiveDemo";
import { SynergyCalculator } from "@/components/marketing/SynergyCalculator";
import {
  features,
  categories,
  proofPoints,
  audiences,
  workflow,
} from "@/components/marketing/MarketingData";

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

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Animated ambient premium glow orbs */}
        <div className="absolute top-[-10%] left-[-10%] h-[600px] w-[600px] rounded-full bg-blue-500/10 blur-[130px] animate-float-orb-1 animate-pulse-glow" />
        <div className="absolute top-[25%] right-[-10%] h-[550px] w-[550px] rounded-full bg-emerald-500/8 blur-[120px] animate-float-orb-2 animate-pulse-glow" />
        <div className="absolute bottom-[10%] left-[15%] h-[500px] w-[500px] rounded-full bg-amber-500/8 blur-[110px] animate-float-orb-1 animate-pulse-glow" />

        <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.18)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.18)_1px,transparent_1px)] bg-[size:36px_36px]" />
        <div className="absolute inset-x-0 top-0 h-[520px] bg-[linear-gradient(180deg,hsl(var(--primary)/0.12),transparent_72%)]" />
      </div>

      <section className="relative pb-12 pt-28 lg:pb-16 lg:pt-32">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50/80 px-4 py-1.5 text-xs font-black text-blue-700 shadow-sm backdrop-blur-md dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
            <span>Equity-transparent startup hiring network</span>
          </div>

          <h1 className="font-display text-gradient mx-auto max-w-5xl text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            Find startup jobs<br />
            <span className="bg-gradient-to-r from-blue-600 via-emerald-600 to-amber-500 bg-clip-text text-transparent">with real equity.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Every role shows salary and equity upfront. Browse {jobsCount ?? 0}+ open roles, inspect founder momentum, and connect with teams already building in public.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/jobs">
              <button className="btn-shine-effect h-[52px] rounded-2xl bg-blue-600 px-7 text-sm font-bold text-white shadow-[0_18px_34px_-22px_rgba(37,99,235,0.85)] transition-all duration-300 hover:scale-[1.02] hover:bg-blue-700">
                Browse {jobsCount ?? 0}+ Open Jobs
              </button>
            </Link>
            <Link href="/startups">
              <button className="btn-shine-effect h-[52px] rounded-2xl border border-border/80 bg-card/75 px-7 text-sm font-bold text-foreground shadow-[0_12px_26px_-24px_rgba(15,23,42,0.35)] backdrop-blur-md transition-all duration-300 hover:scale-[1.02] hover:bg-muted/70">
                Explore Startups
              </button>
            </Link>
          </div>

          <LiveStats
            initial={{
              founders: foundersCount ?? 0,
              startups: startupsCount ?? 0,
              jobs: jobsCount ?? 0,
              community: communityCount ?? 0,
            }}
          />

          <div className="relative mx-auto mt-10 max-w-5xl">
            <InteractiveDemo />
          </div>

          <div className="relative">
            <SynergyCalculator />
          </div>
        </div>
      </section>

      <section className="relative pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 rounded-[1.75rem] border border-border/80 bg-card/75 p-3.5 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.28)] backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4">
            {proofPoints.map((point) => (
              <div key={point} className="flex items-center gap-3 rounded-2xl border border-border/60 bg-white/70 px-5 py-4 shadow-sm dark:bg-card/60">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs font-bold text-foreground">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Audience Focus Cards */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-left">
          <div className="mb-14 max-w-2xl">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50/80 dark:border-amber-900/40 dark:bg-amber-950/40 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest font-display">
              Ecosystem Design
            </span>
            <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl leading-tight">
              A command center for builders, not a standard directory.
            </h2>
            <p className="mt-4 text-sm text-muted-foreground font-semibold leading-relaxed">
              StartupSync integrates the fragmented startup lifecycle into a single hub: founder reputation, transparent hiring metrics, execution loops, and real-time intros.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {audiences.map((item) => (
              <div key={item.title} className="saas-card saas-card-hover group p-8 text-left">
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-blue-500/5 blur-2xl transition-opacity group-hover:bg-blue-500/10 pointer-events-none" />
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 shadow-sm transition-all duration-300 group-hover:scale-105">
                  <item.icon className="h-5.5 w-5.5 transition-transform duration-300 group-hover:rotate-6" />
                </div>
                <h3 className="text-xl font-bold tracking-tight text-foreground">{item.title}</h3>
                <p className="mt-3.5 text-xs text-muted-foreground leading-relaxed font-semibold">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Startups Carousel-like Cards */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-left">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-6">
            <div>
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 dark:border-indigo-900/40 dark:bg-indigo-950/40 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest font-display">
                Featured Launchpad
              </span>
              <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-4xl">
                Latest Published Startups
              </h2>
              <p className="mt-2 text-xs text-muted-foreground font-semibold">
                Pioneering companies active in the platform building out new solutions.
              </p>
            </div>
            <Link href="/startups">
              <Button variant="ghost" className="group h-11 px-4 font-bold border border-border/80 bg-card/40 hover:bg-muted/50 rounded-xl">
                Explore Directory <ArrowRight className="ml-2 h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((startup) => (
              <Link key={startup.id} href={`/startups/${startup.id}`} className="group relative rounded-3xl border border-border bg-card/65 p-7 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-500/25 hover:shadow-[0_20px_50px_-32px_rgba(37,99,235,0.28)] flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div className="h-12 w-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 transition-all duration-300 group-hover:scale-105">
                      <Rocket className="h-6 w-6" />
                    </div>
                    {startup.stage && (
                      <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-display">
                        {startup.stage}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{startup.name}</h3>
                  <p className="mt-2.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed font-semibold">
                    {startup.tagline || "No tagline yet."}
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-border/60 flex items-center justify-between">
                  <span className="text-xs font-bold text-muted-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Launch Profile</span>
                  <ExternalLink className="h-4.5 w-4.5 text-muted-foreground transition-transform duration-200 group-hover:scale-110 group-hover:text-blue-500" />
                </div>
              </Link>
            ))}
          </div>

          {featured.length === 0 && (
            <div className="rounded-3xl border border-border/70 bg-card/50 p-12 text-center text-xs font-semibold text-muted-foreground">
              No published startups active on the launchpad.
            </div>
          )}
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 bg-card/30 border-y border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-gradient text-3xl font-black tracking-tight mb-12">Browse by Domain Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link key={cat} href={`/startups?category=${encodeURIComponent(cat)}`} className="saas-card saas-card-hover group p-6 flex flex-col justify-center items-center text-center cursor-pointer">
                <span className="text-xs font-bold text-slate-800 dark:text-white transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Restructured Workflow Section (Operating Loop) */}
      <section className="py-24 relative overflow-hidden text-left">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 dark:border-emerald-900/40 dark:bg-emerald-950/40 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-amber-400 uppercase tracking-widest font-display">
                Operating Loop
              </span>
              <h2 className="font-display text-gradient text-4xl font-black tracking-tight sm:text-5xl leading-tight">
                Turn invisible progress into active momentum.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground font-semibold">
                Ecosystem networks thrive on velocity, not static profiles. We connect your team, traction, milestones, and hiring demands directly in the social loops.
              </p>
              <div className="mt-8 flex items-center gap-4 rounded-2xl border border-border bg-card/60 p-5 shadow-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <TrendingUp className="h-5 w-5 signal-pulse" />
                </div>
                <p className="text-xs font-semibold text-muted-foreground leading-relaxed">
                  Engineered around repeat visibility loops: publish, index momentum, interact, and invite matches.
                </p>
              </div>
            </div>

            {/* Custom Workflow Timeline */}
            <div className="relative pl-6 lg:pl-10">
              {/* Timeline Connector Line */}
              <div className="absolute left-6 lg:left-10 top-6 bottom-6 w-0.5 bg-gradient-to-b from-blue-600 via-indigo-500 to-violet-600 pointer-events-none" />

              <div className="space-y-8">
                {workflow.map((item) => (
                  <div key={item.step} className="group relative flex gap-6 sm:gap-8 items-start pl-8">
                    {/* Timeline Node Badge */}
                    <div className="absolute -left-3.5 top-0 flex h-7 w-7 items-center justify-center rounded-full bg-slate-950 dark:bg-slate-900 border-2 border-indigo-600 text-indigo-500 font-display text-[10px] font-black group-hover:scale-110 transition-all duration-300 z-10 shadow-sm">
                      {item.step}
                    </div>
                    <div className="saas-card group-hover:border-indigo-500/30 p-6 flex-1 text-left relative overflow-hidden transition-all duration-300">
                      <h3 className="text-lg font-bold text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{item.title}</h3>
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
      <section className="py-24 border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-left">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-widest font-display">
              Feature Suite
            </span>
            <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl leading-tight">
              Everything required to scale your reach
            </h2>
            <p className="mt-4 text-sm text-muted-foreground font-semibold leading-relaxed">
              From matchmaking to direct execution updates, StartupSync provides comprehensive tools for modern scaling.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="saas-card saas-card-hover group p-7 text-left">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 shadow-sm transition-all duration-300 group-hover:scale-105">
                  <feature.icon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-6" />
                </div>
                <h3 className="text-lg font-bold tracking-tight text-foreground">{feature.title}</h3>
                <p className="mt-3.5 text-xs text-muted-foreground leading-relaxed font-semibold">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Conversion Focused Premium CTA Section */}
      <section className="relative py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/20 to-indigo-950/20 dark:from-blue-950/50 dark:to-indigo-950/50 -z-10" />
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-[130px] pointer-events-none" />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="font-display text-gradient text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl mb-6">
            Ready to turn network momentum into growth?
          </h2>
          <p className="text-base text-muted-foreground mb-10 max-w-xl mx-auto font-semibold leading-relaxed">
            Create your personalized builder card, index your startup stage, share hiring demands, and align with verified founders.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/jobs">
              <Button size="lg" className="h-14 px-8 rounded-2xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-500/20">
                Browse Open Jobs
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline" className="h-14 px-8 rounded-2xl text-sm font-bold border border-border bg-card/65 text-foreground hover:bg-muted/50">
                Create Free Profile
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
