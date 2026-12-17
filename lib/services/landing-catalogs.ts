export type LandingPersonaId = "all" | "founder" | "builder" | "investor";
export type SimulatorRoleId = "tech" | "ceo" | "growth" | "product";
export type SimulatorGoalId =
  | "Find Co-founder"
  | "Hire Early Engineers"
  | "Raise Seed Capital"
  | "Validate Pitch Idea";
export type SimulatorStageId = "idea" | "pre-seed" | "seed" | "series-a";
export type SynergyRoleId = "dev" | "gtm" | "design" | "product" | "ai";
export type CurrencyCode = "USD" | "INR";

export interface PersonaProfile {
  id: LandingPersonaId;
  label: string;
  shortLabel: string;
  tagline: string;
  heroBadge: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  defaultRole: SimulatorRoleId;
  defaultGoal: SimulatorGoalId;
  recommendedPlan: "Builder" | "Founder" | "Recruiter / Scale";
  focusSectionId: string;
}

export interface MatchCandidateSeed {
  id: string;
  name: string;
  stage: string;
  stageKey: SimulatorStageId;
  baseScore: number;
  roles: SimulatorRoleId[];
  goalAffinity: SimulatorGoalId[];
  tags: string[];
  roleNeeded: string;
  velocitySignal: string;
  introEta: string;
  ctaHref: string;
}

export interface SynergyCell {
  execution: number;
  distribution: number;
  complementarity: number;
  title: string;
  missingCapability: string;
  recommendedSplit: string;
}

export const LANDING_PERSONAS: Record<LandingPersonaId, PersonaProfile> = {
  all: {
    id: "all",
    label: "Full Ecosystem",
    shortLabel: "All",
    tagline: "One operating layer for founders, builders, and seed investors.",
    heroBadge: "StartupSync 3.0 • Proof-of-Work & Warm Intros Live",
    primaryCtaLabel: "Explore Value Hub",
    primaryCtaHref: "/resources",
    secondaryCtaLabel: "Explore Startups",
    secondaryCtaHref: "/startups",
    defaultRole: "tech",
    defaultGoal: "Find Co-founder",
    recommendedPlan: "Founder",
    focusSectionId: "match-engine",
  },
  founder: {
    id: "founder",
    label: "Founders & Operators",
    shortLabel: "Founder",
    tagline: "Find complementary co-founders, hire with equity transparency, and model runway.",
    heroBadge: "Founder OS • Synergy Matching & Runway Studio",
    primaryCtaLabel: "Launch Venture Profile",
    primaryCtaHref: "/startups/new",
    secondaryCtaLabel: "Open Runway Studio",
    secondaryCtaHref: "/dashboard/runway",
    defaultRole: "ceo",
    defaultGoal: "Find Co-founder",
    recommendedPlan: "Founder",
    focusSectionId: "synergy-lab",
  },
  builder: {
    id: "builder",
    label: "Engineers & Designers",
    shortLabel: "Builder",
    tagline: "Discover transparent salary + equity roles and ship escrow milestone bounties.",
    heroBadge: "Builder Track • Transparent Equity & Escrow Bounties",
    primaryCtaLabel: "Browse Equity Roles",
    primaryCtaHref: "/jobs",
    secondaryCtaLabel: "Enter Bounty Arena",
    secondaryCtaHref: "/dashboard/bounties",
    defaultRole: "tech",
    defaultGoal: "Hire Early Engineers",
    recommendedPlan: "Builder",
    focusSectionId: "opportunities",
  },
  investor: {
    id: "investor",
    label: "Angels & Seed VCs",
    shortLabel: "Investor",
    tagline: "Track live founder velocity logs and request double opt-in warm introductions.",
    heroBadge: "Dealflow Radar • Verified Velocity & Warm Intros",
    primaryCtaLabel: "Inspect Live Startups",
    primaryCtaHref: "/startups",
    secondaryCtaLabel: "Explore Network Map",
    secondaryCtaHref: "/dashboard/network-map",
    defaultRole: "growth",
    defaultGoal: "Raise Seed Capital",
    recommendedPlan: "Recruiter / Scale",
    focusSectionId: "featured-launchpad",
  },
};

export const MATCH_CATALOG: MatchCandidateSeed[] = [];

export const SYNERGY_MATRIX: Record<SynergyRoleId, Record<SynergyRoleId, SynergyCell>> = {
  dev: {
    dev: { execution: 95, distribution: 38, complementarity: 45, title: "Dual-Builder Velocity", missingCapability: "Enterprise Sales & GTM Narrative", recommendedSplit: "50% / 50% (assign one CTO, one CEO)" },
    gtm: { execution: 91, distribution: 96, complementarity: 98, title: "The Hacker & Hustler Loop", missingCapability: "Dedicated UX Systems at Series A", recommendedSplit: "50% / 50% (vesting over 4 yrs)" },
    design: { execution: 92, distribution: 70, complementarity: 90, title: "Product Craft & Systems Engine", missingCapability: "Outbound Revenue & Fundraising", recommendedSplit: "55% / 45% (by technical scope)" },
    product: { execution: 86, distribution: 78, complementarity: 86, title: "Structured Iteration Pair", missingCapability: "Direct Founder-Led Sales", recommendedSplit: "55% / 45%" },
    ai: { execution: 96, distribution: 52, complementarity: 88, title: "Deep-Tech Research to Prod", missingCapability: "Customer Discovery & Pricing", recommendedSplit: "50% / 50%" },
  },
  gtm: {
    dev: { execution: 91, distribution: 96, complementarity: 98, title: "The Hacker & Hustler Loop", missingCapability: "Dedicated UX Systems at Series A", recommendedSplit: "50% / 50% (vesting over 4 yrs)" },
    gtm: { execution: 42, distribution: 94, complementarity: 40, title: "Distribution Without Engineering", missingCapability: "Core Product Architecture & Shipping", recommendedSplit: "Reserve 35%+ for Technical Co-founder" },
    design: { execution: 64, distribution: 89, complementarity: 79, title: "Brand & Demand Storytelling", missingCapability: "Backend & Infrastructure Lead", recommendedSplit: "50% / 50% + Technical Hire" },
    product: { execution: 74, distribution: 90, complementarity: 84, title: "Commercial Roadmap Engine", missingCapability: "Founding Full-Stack Engineer", recommendedSplit: "50% / 50%" },
    ai: { execution: 86, distribution: 93, complementarity: 94, title: "Applied AI Commercialization", missingCapability: "Production DevOps & Frontend Scale", recommendedSplit: "50% / 50%" },
  },
  design: {
    dev: { execution: 92, distribution: 70, complementarity: 90, title: "Product Craft & Systems Engine", missingCapability: "Outbound Revenue & Fundraising", recommendedSplit: "45% / 55%" },
    gtm: { execution: 64, distribution: 89, complementarity: 79, title: "Brand & Demand Storytelling", missingCapability: "Core Systems Engineering", recommendedSplit: "50% / 50%" },
    design: { execution: 58, distribution: 54, complementarity: 48, title: "Overlapping Craft Focus", missingCapability: "Engineering Velocity & GTM Pipeline", recommendedSplit: "Bring in CTO before locking split" },
    product: { execution: 72, distribution: 68, complementarity: 74, title: "Discovery & Experience Pair", missingCapability: "Full-Stack Implementation", recommendedSplit: "50% / 50%" },
    ai: { execution: 88, distribution: 62, complementarity: 85, title: "AI-Native UX Pioneer", missingCapability: "Enterprise GTM Distribution", recommendedSplit: "50% / 50%" },
  },
  product: {
    dev: { execution: 86, distribution: 78, complementarity: 86, title: "Structured Iteration Pair", missingCapability: "Dedicated Growth Loop Ownership", recommendedSplit: "45% / 55%" },
    gtm: { execution: 74, distribution: 90, complementarity: 84, title: "Commercial Roadmap Engine", missingCapability: "Founding Systems Engineer", recommendedSplit: "50% / 50%" },
    design: { execution: 72, distribution: 68, complementarity: 74, title: "Discovery & Experience Pair", missingCapability: "Backend Engineering & Sales", recommendedSplit: "50% / 50%" },
    product: { execution: 56, distribution: 60, complementarity: 46, title: "Coordination Overlap Risk", missingCapability: "Hands-On Shipping & Direct Sales", recommendedSplit: "Clarify CEO vs CPO ownership" },
    ai: { execution: 85, distribution: 72, complementarity: 86, title: "Applied AI Product Lab", missingCapability: "Self-Serve Growth & Distribution", recommendedSplit: "50% / 50%" },
  },
  ai: {
    dev: { execution: 96, distribution: 52, complementarity: 88, title: "Deep-Tech Research to Prod", missingCapability: "Customer Discovery & Pricing", recommendedSplit: "50% / 50%" },
    gtm: { execution: 86, distribution: 93, complementarity: 94, title: "Applied AI Commercialization", missingCapability: "Frontend & Infra Scaling", recommendedSplit: "50% / 50%" },
    design: { execution: 88, distribution: 62, complementarity: 85, title: "AI-Native UX Pioneer", missingCapability: "Enterprise Sales Pipeline", recommendedSplit: "50% / 50%" },
    product: { execution: 85, distribution: 72, complementarity: 86, title: "Applied AI Product Lab", missingCapability: "Growth & Demand Generation", recommendedSplit: "50% / 50%" },
    ai: { execution: 90, distribution: 35, complementarity: 52, title: "Research Silo Risk", missingCapability: "Productization & Commercial GTM", recommendedSplit: "Add GTM or Full-Stack Lead early" },
  },
};
