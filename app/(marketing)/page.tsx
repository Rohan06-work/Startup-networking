import type { Metadata } from "next";
import Link from "next/link";
import { LiveStats } from "@/components/marketing/LiveStats";
import { InteractiveHero } from "@/components/marketing/InteractiveHero";
import { ScrollReveal } from "@/components/marketing/ScrollReveal";
import { LogoCloud } from "@/components/marketing/LogoCloud";
import { TestimonialCarousel } from "@/components/marketing/TestimonialCarousel";
import { WorkflowTimeline } from "@/components/marketing/WorkflowTimeline";
import { BackgroundEffects } from "@/components/marketing/BackgroundEffects";
import { MatchAndSynergyLab } from "@/components/marketing/MatchAndSynergyLab";
import { LiveActivityFeed } from "@/components/marketing/LiveActivityFeed";
import { OpenOpportunities } from "@/components/marketing/OpenOpportunities";
import { FeaturedStartupsSection } from "@/components/marketing/FeaturedStartupsSection";
import { FeatureBentoSection } from "@/components/marketing/FeatureBentoSection";
import { LandingFinalCta } from "@/components/marketing/LandingFinalCta";
import { LandingCoordinatorProvider } from "@/components/marketing/LandingCoordinator";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { PricingTeaser } from "@/components/marketing/PricingTeaser";
import {
  categories,
  workflow,
} from "@/components/marketing/MarketingData";
import { getLandingPageData } from "@/lib/queries/landing-queries";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://startupsync.app";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: "StartupSync — The Startup Network for Founders and Builders",
  },
  description:
    "Accelerate your startup's growth. Connect with verified builders, track founder velocity logs, and access real value to scale your startup.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "StartupSync — The Startup Network for Founders and Builders",
    description:
      "Accelerate your startup's growth. Connect with verified builders, track founder velocity logs, and access real value to scale your startup.",
    url: siteUrl,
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
    title: "StartupSync — The Startup Network for Founders and Builders",
    description:
      "Accelerate your startup's growth. Connect with verified builders, track founder velocity logs, and access real value to scale your startup.",
    images: ["/twitter-image"],
  },
};

export default async function LandingPage() {
  const {
    isAuthenticated,
    stats,
    featuredStartups,
    openJobs,
    activeBounties,
    recentActivity,
    organicReviews,
    snapshot,
  } = await getLandingPageData();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "StartupSync",
      url: siteUrl,
      description: "The Startup Network for Founders and Builders",
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/startups?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "StartupSync Platform",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      description:
        "A centralized network for accelerating your startup's growth with actionable insights, a vetted founder network, and transparent performance metrics.",
    },
  ];

  return (
    <LandingCoordinatorProvider
      initialCounts={{
        founders: stats.totalFounders,
        startups: stats.publishedStartups,
        jobs: stats.openJobs,
        community: stats.totalBuilders,
      }}
    >
      <div className="relative min-h-screen overflow-x-clip bg-background">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <BackgroundEffects />

        {/* 1. Focused Hero with integrated Persona Lens & Live Telemetry */}
        <InteractiveHero
          jobsCount={stats.openJobs}
          communityCount={stats.totalBuilders}
          isAuthenticated={isAuthenticated}
          statsChild={
            <LiveStats
              initial={{
                founders: stats.totalFounders,
                startups: stats.publishedStartups,
                jobs: stats.openJobs,
                community: stats.totalBuilders,
              }}
            />
          }
        />

        {/* 2. Registered Ventures Marquee & Live Network Pulse */}
        <ScrollReveal variant="fade-in">
          <LogoCloud startups={featuredStartups} />
        </ScrollReveal>

        <ScrollReveal variant="fade-in">
          <LiveActivityFeed items={recentActivity} />
        </ScrollReveal>

        {/* 3. Interactive Match & Synergy Lab */}
        <ScrollReveal variant="slide-up">
          <MatchAndSynergyLab startups={featuredStartups} jobs={openJobs} />
        </ScrollReveal>

        {/* 4. Transparent High-Equity Roles & Escrow Bounties */}
        <ScrollReveal variant="slide-up">
          <OpenOpportunities jobs={openJobs} bounties={activeBounties} />
        </ScrollReveal>

        {/* 5. Featured Launchpad Startups */}
        <ScrollReveal variant="slide-up" stagger>
          <FeaturedStartupsSection startups={featuredStartups} />
        </ScrollReveal>

        {/* 6. Operating Loop / How It Works + Domain Directory */}
        <ScrollReveal variant="fade-in">
          <section
            id="how-it-works"
            className="py-20 relative overflow-hidden text-left scroll-mt-24"
            aria-label="How StartupSync works"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
              <WorkflowTimeline items={workflow} />

              <div className="pt-8 border-t border-border/60">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                      Explore by Vertical
                    </p>
                    <h3 className="text-lg font-bold tracking-tight text-foreground">
                      Browse Startups by Domain Category
                    </h3>
                  </div>
                  <Link
                    href="/startups"
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Open full directory &rarr;
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat}
                      href={`/startups?category=${encodeURIComponent(cat)}`}
                      className="rounded-xl border border-border/70 bg-card/80 px-4 py-2 text-xs font-semibold text-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-colors duration-150"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* 7. Feature Suite Bento Grid (live DB widgets) */}
        <ScrollReveal variant="slide-up" stagger>
          <FeatureBentoSection
            stats={stats}
            snapshot={snapshot}
            openJobs={openJobs}
            featuredStartups={featuredStartups}
            recentActivity={recentActivity}
          />
        </ScrollReveal>

        {/* 8. Member Reviews, Pricing, FAQ & Final CTA */}
        <ScrollReveal variant="slide-up">
          <TestimonialCarousel reviews={organicReviews} isAuthenticated={isAuthenticated} />
        </ScrollReveal>

        <ScrollReveal variant="slide-up" stagger>
          <PricingTeaser />
        </ScrollReveal>

        <ScrollReveal variant="fade-in">
          <FaqAccordion />
        </ScrollReveal>

        <ScrollReveal variant="fade-in">
          <LandingFinalCta isAuthenticated={isAuthenticated} />
        </ScrollReveal>
      </div>
    </LandingCoordinatorProvider>
  );
}
