export type LandingSnapshotStatus = "early" | "growing" | "credible";

export interface LandingSnapshotInput {
  founders?: number | null;
  startups?: number | null;
  jobs?: number | null;
  community?: number | null;
  featuredStartups?: number | null;
}

export interface LandingSnapshot {
  founders: number;
  startups: number;
  jobs: number;
  community: number;
  featuredStartups: number;
  marketplaceScore: number;
  status: LandingSnapshotStatus;
  strongestSignal: "jobs" | "startups" | "community";
  narrative: string;
  recommendedHref: string;
  recommendedLabel: string;
}

function safeCount(value: number | null | undefined): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value || 0));
}

export function buildLandingSnapshot(input: LandingSnapshotInput): LandingSnapshot {
  const founders = safeCount(input.founders);
  const startups = safeCount(input.startups);
  const jobs = safeCount(input.jobs);
  const community = safeCount(input.community);
  const featuredStartups = safeCount(input.featuredStartups);
  const marketplaceScore = Math.min(
    100,
    Math.round(founders * 1.8 + startups * 3 + jobs * 2.5 + featuredStartups * 4 + community * 0.4),
  );
  const status: LandingSnapshotStatus =
    marketplaceScore >= 75 ? "credible" : marketplaceScore >= 30 ? "growing" : "early";
  const strongestSignal =
    jobs >= startups && jobs >= community / 4 ? "jobs" : startups >= community / 4 ? "startups" : "community";

  const signalMeta: Record<
    LandingSnapshot["strongestSignal"],
    { narrative: string; recommendedHref: string; recommendedLabel: string }
  > = {
    jobs: {
      narrative: "Hiring demand is leading network activity across transparent equity roles.",
      recommendedHref: "/jobs",
      recommendedLabel: "Browse High-Equity Roles",
    },
    startups: {
      narrative: "Published ventures are driving new co-founder and investor discovery.",
      recommendedHref: "/startups",
      recommendedLabel: "Explore Live Launchpad",
    },
    community: {
      narrative: "Builder discussions and warm-intro pathways are compounding weekly.",
      recommendedHref: "/founders",
      recommendedLabel: "Connect with Builders",
    },
  };

  return {
    founders,
    startups,
    jobs,
    community,
    featuredStartups,
    marketplaceScore,
    status,
    strongestSignal,
    ...signalMeta[strongestSignal],
  };
}
