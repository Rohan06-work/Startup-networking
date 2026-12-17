import { cn } from "@/lib/utils/helpers";
import { features } from "@/components/marketing/MarketingData";
import { InteractiveBentoCard } from "@/components/marketing/InteractiveBentoCard";
import {
  GrowthAnalyticsWidget,
  InvestorDiscoveryWidget,
  SynergySandboxWidget,
  TransparentCompWidget,
  VelocityFeedWidget,
  VentureScoutWidget,
} from "@/components/marketing/BentoWidgets";
import type {
  ActivityFeedItem,
  FeaturedStartupItem,
  OpenJobItem,
  PlatformStats,
} from "@/lib/queries/landing-queries";
import type { LandingSnapshot } from "@/lib/marketing/landing-insights";

const FEATURE_ACCENTS = [
  {
    border: "hover:border-blue-500/40",
    shadow: "hover:shadow-[0_24px_50px_-30px_rgba(59,130,246,0.22)]",
    iconBg: "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400",
    gradient: "from-blue-500/[0.04]",
  },
  {
    border: "hover:border-indigo-500/40",
    shadow: "hover:shadow-[0_24px_50px_-30px_rgba(99,102,241,0.22)]",
    iconBg: "bg-indigo-500/10 border-indigo-500/20 text-indigo-600 dark:text-indigo-400",
    gradient: "from-indigo-500/[0.04]",
  },
  {
    border: "hover:border-emerald-500/40",
    shadow: "hover:shadow-[0_24px_50px_-30px_rgba(16,185,129,0.22)]",
    iconBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
    gradient: "from-emerald-500/[0.04]",
  },
  {
    border: "hover:border-sky-500/40",
    shadow: "hover:shadow-[0_24px_50px_-30px_rgba(14,165,233,0.22)]",
    iconBg: "bg-sky-500/10 border-sky-500/20 text-sky-600 dark:text-sky-400",
    gradient: "from-sky-500/[0.04]",
  },
  {
    border: "hover:border-violet-500/40",
    shadow: "hover:shadow-[0_24px_50px_-30px_rgba(139,92,246,0.22)]",
    iconBg: "bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400",
    gradient: "from-violet-500/[0.04]",
  },
  {
    border: "hover:border-teal-500/40",
    shadow: "hover:shadow-[0_24px_50px_-30px_rgba(20,184,166,0.22)]",
    iconBg: "bg-teal-500/10 border-teal-500/20 text-teal-600 dark:text-teal-400",
    gradient: "from-teal-500/[0.04]",
  },
];

interface FeatureBentoSectionProps {
  stats?: PlatformStats;
  snapshot?: LandingSnapshot;
  openJobs?: OpenJobItem[];
  featuredStartups?: FeaturedStartupItem[];
  recentActivity?: ActivityFeedItem[];
}

function renderFeatureWidget(title: string, props: FeatureBentoSectionProps) {
  switch (title) {
    case "Startup Acceleration Hub":
      return <VelocityFeedWidget items={props.recentActivity} />;
    case "Growth Analytics":
      return <GrowthAnalyticsWidget stats={props.stats} snapshot={props.snapshot} />;
    case "AI Match Engine":
      return <SynergySandboxWidget startups={props.featuredStartups} />;
    case "Expert Network":
      return <TransparentCompWidget jobs={props.openJobs} />;
    case "Investor Discovery":
      return <InvestorDiscoveryWidget stats={props.stats} />;
    case "Verified Ecosystem":
      return <VentureScoutWidget />;
    default:
      return null;
  }
}

export function FeatureBentoSection(props: FeatureBentoSectionProps) {
  return (
    <section id="features" className="py-24 relative scroll-mt-24" aria-labelledby="features-heading">
      <div className="absolute inset-0 bg-gradient-to-b from-violet-50/30 via-transparent to-blue-50/20 dark:from-violet-950/15 dark:via-transparent dark:to-blue-950/10 pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-violet-400/15 to-transparent dark:via-violet-400/25" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-left relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-widest font-display">
            Feature Suite
          </span>
          <h2
            id="features-heading"
            className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl leading-tight text-balance"
          >
            Everything required to scale your reach
          </h2>
          <p className="mt-4 text-sm text-muted-foreground font-semibold leading-relaxed">
            Every widget below is wired directly to live database records from registered founders and startups.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, idx) => {
            const accent = FEATURE_ACCENTS[idx % FEATURE_ACCENTS.length];
            const isLarge = idx === 0;
            const isFullRow = idx === features.length - 1;
            const Icon = feature.icon;

            return (
              <InteractiveBentoCard
                key={feature.title}
                className={cn(
                  "bento-card p-8 text-left group flex flex-col justify-between",
                  accent.border,
                  accent.shadow,
                  isLarge && "sm:col-span-2 sm:row-span-1 lg:col-span-2",
                  isFullRow && "sm:col-span-2 lg:col-span-3",
                )}
                gradientClassName={cn("rounded-[2rem] bg-gradient-to-br to-transparent", accent.gradient)}
              >
                <div>
                  <div
                    className={cn(
                      "mb-5 flex items-center justify-center rounded-xl border shadow-sm transition-all duration-300 group-hover:scale-105 relative z-10",
                      isLarge ? "h-14 w-14" : "h-11 w-11",
                      accent.iconBg,
                    )}
                  >
                    <Icon
                      className={cn(
                        "transition-transform duration-300 group-hover:rotate-6",
                        isLarge ? "h-6 w-6" : "h-5 w-5",
                      )}
                    />
                  </div>
                  <h3
                    className={cn(
                      "font-bold tracking-tight text-slate-900 dark:text-zinc-100 relative z-10",
                      isLarge ? "text-2xl" : "text-lg",
                    )}
                  >
                    {feature.title}
                  </h3>
                  <p
                    className={cn(
                      "mt-3.5 text-muted-foreground leading-relaxed font-semibold relative z-10",
                      isLarge ? "text-sm max-w-lg" : "text-xs",
                    )}
                  >
                    {feature.description}
                  </p>
                </div>

                <div className="relative z-10 mt-2">{renderFeatureWidget(feature.title, props)}</div>
              </InteractiveBentoCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
