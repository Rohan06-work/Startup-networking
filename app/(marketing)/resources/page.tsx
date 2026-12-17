import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  Compass,
  Flame,
  Lightbulb,
  Network,
  Rocket,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Value Hub & Founder Playbooks | StartupSync",
  description:
    "Explore verified startup playbooks, interactive runway & equity tools, pitch coaching, and founder community resources.",
};

const playbooks = [
  {
    title: "Runway, Burn & Dilution Studio",
    description:
      "Model monthly net burn, hiring impact, Default Alive horizons, and SAFE/Seed dilution before raising capital.",
    href: "/dashboard/runway",
    cta: "Open Runway Studio",
    badge: "Interactive Tool",
    icon: Calculator,
    accent: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  },
  {
    title: "AI Pitch Validator & Deal Memo",
    description:
      "Stress-test your startup narrative with VC persona simulation, structured scoring, and instant deal memos.",
    href: "/dashboard/pitch-validator",
    cta: "Launch Pitch AI",
    badge: "AI Powered",
    icon: Lightbulb,
    accent: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  {
    title: "Founder Resource Library",
    description:
      "Access fundraising checklists, hiring scorecards, equity split calculators, and live grant opportunities.",
    href: "/dashboard/resources",
    cta: "Browse Library",
    badge: "Playbooks",
    icon: BookOpen,
    accent: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
  },
  {
    title: "Transparent Jobs & Equity",
    description:
      "Inspect real salary bands, equity percentages, and simulate 4-year exit payouts across vetted startups.",
    href: "/jobs",
    cta: "Browse Open Roles",
    badge: "Live Roles",
    icon: Briefcase,
    accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    title: "Co-Founder Synergy & Matching",
    description:
      "Discover complementary builders ranked by stack harmony, commitment level, and verified proof-of-work.",
    href: "/founders",
    cta: "Explore Founders",
    badge: "Directory",
    icon: Network,
    accent: "text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/20",
  },
  {
    title: "Bounties, Grants & Challenges",
    description:
      "Ship real milestones, earn XP and verified trust badges, and compete in ecosystem sprint challenges.",
    href: "/dashboard/bounties",
    cta: "Enter Bounty Arena",
    badge: "Earn XP",
    icon: Trophy,
    accent: "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20",
  },
];

const visualPreviews = [
  {
    title: "Runway, Burn & Dilution Studio",
    caption: "Model cash runway, planned hires, Default Alive status, and round dilution live.",
    image: "/images/arch-runway.png",
    href: "/dashboard/runway",
  },
  {
    title: "AI Pitch Validator & Deal Memo",
    caption: "Score your narrative against VC personas and export investor-ready deal memos.",
    image: "/images/arch-synergy.png",
    href: "/dashboard/pitch-validator",
  },
  {
    title: "Hiring Room & Kanban Pipeline",
    caption: "Screen applicants with synergy scores, transparent salary bands, and technical trials.",
    image: "/images/stitch/stitch_hiring_room.jpg",
    href: "/dashboard/recruiting",
  },
  {
    title: "Bounty Arena & Grants Hub",
    caption: "Ship milestone bounties, earn XP, and unlock non-dilutive micro-grants.",
    image: "/images/stitch/stitch_bounty_arena.jpg",
    href: "/dashboard/bounties",
  },
  {
    title: "Command Center & Operating Loops",
    caption: "Track momentum score, action queues, and hiring pipelines from one unified OS.",
    image: "/images/stitch/stitch_command_center.png",
    href: "/dashboard",
  },
  {
    title: "Global Ecosystem Telemetry",
    caption: "Visualize 1st and 2nd degree warm-intro pathways across founders and investors.",
    image: "/images/arch-network.png",
    href: "/dashboard/network-map",
  },
];

export default function ResourcesHubPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <header className="mx-auto max-w-3xl text-center space-y-4 mb-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">
          <Compass className="h-3.5 w-3.5" />
          StartupSync Value Hub
        </span>
        <h1 className="font-display text-4xl font-black tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Tools &amp; playbooks built for{" "}
          <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 bg-clip-text text-transparent">
            high-velocity execution
          </span>
        </h1>
        <p className="text-base font-medium text-muted-foreground sm:text-lg leading-relaxed">
          Everything founders and early-stage builders need to model runway, validate pitches, recruit transparently, and connect through warm trust signals.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          <Button asChild size="lg" variant="gradient" className="rounded-full px-7">
            <Link href="/signup">
              Get Free Access <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full px-7">
            <Link href="/startups">Explore Startups</Link>
          </Button>
        </div>
      </header>

      {/* Playbooks & Tools Grid */}
      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-20">
        {playbooks.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="group flex flex-col justify-between rounded-3xl border border-border/80 bg-card/95 p-7 shadow-soft transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl"
          >
            <div>
              <div className="mb-5 flex items-center justify-between">
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border ${item.accent}`}
                >
                  <item.icon className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-border/70 bg-muted/60 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                  {item.badge}
                </span>
              </div>
              <h2 className="font-display text-xl font-black text-foreground group-hover:text-primary transition-colors">
                {item.title}
              </h2>
              <p className="mt-2.5 text-sm font-medium leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-primary">
              <span>{item.cta}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </section>

      {/* Visual Tour */}
      <section className="space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" /> Inside the Platform
            </span>
            <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-foreground">
              Interactive Visual Walkthrough
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-primary hover:underline"
          >
            Read Operator Guides <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visualPreviwsSafe(visualPreviews).map((shot) => (
            <Link
              key={shot.title}
              href={shot.href}
              className="group overflow-hidden rounded-3xl border border-border/80 bg-card/95 shadow-soft transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-xl"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                <Image
                  src={shot.image}
                  alt={shot.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6">
                <h3 className="font-display text-base font-black text-foreground group-hover:text-primary transition-colors">{shot.title}</h3>
                <p className="mt-1.5 text-xs font-medium leading-relaxed text-muted-foreground">
                  {shot.caption}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom Trust & Action Strip */}
      <section className="mt-20 rounded-3xl border border-border/80 bg-card/95 p-8 sm:p-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between shadow-soft">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4" /> Free Builder Tier Included
          </div>
          <h2 className="font-display text-2xl font-black text-foreground">
            Ready to launch your profile &amp; unlock full Founder OS?
          </h2>
          <p className="text-sm font-medium text-muted-foreground">
            Join builders using StartupSync for warm intros, transparent hiring, and weekly build-in-public velocity.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Button asChild variant="outline" className="rounded-full px-6">
            <Link href="/features">
              <Flame className="mr-2 h-4 w-4 text-amber-500" /> View All Features
            </Link>
          </Button>
          <Button asChild variant="gradient" className="rounded-full px-6">
            <Link href="/dashboard/startups/new">
              <Rocket className="mr-2 h-4 w-4" /> Launch Startup
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

function visualPreviwsSafe(items: typeof visualPreviews) {
  return items;
}
