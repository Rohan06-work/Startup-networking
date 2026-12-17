import {
  Banknote,
  BookOpenCheck,
  BriefcaseBusiness,
  Cloud,
  GraduationCap,
  Megaphone,
  Scale,
  UsersRound,
} from "lucide-react";

export type ResourceType = "Guide" | "Template" | "Opportunity" | "Perk" | "Scheme";
export type FounderStage = "Idea" | "MVP" | "Launched" | "Revenue" | "Fundraising" | "Hiring";

export interface FounderResource {
  id: string;
  title: string;
  description: string;
  type: ResourceType;
  category: string;
  stage: FounderStage[];
  audience: string;
  action: string;
  href: string;
  impact: string;
  source: string;
  featured?: boolean;
  steps: string[];
}

export interface StartupOption {
  id: string;
  name: string;
  stage?: string | null;
}

export const filters: Array<"All" | ResourceType | "Live Opportunities"> = [
  "All",
  "Guide",
  "Template",
  "Opportunity",
  "Perk",
  "Scheme",
  "Live Opportunities",
];

export const resources: FounderResource[] = [
  {
    id: "dpiit-recognition",
    title: "DPIIT Startup India recognition checklist",
    description: "Understand eligibility, documents, entity basics, and proof needed before applying for recognition.",
    type: "Scheme",
    category: "Legal",
    stage: ["MVP", "Launched", "Revenue", "Fundraising"],
    audience: "India-based founders",
    action: "Review checklist",
    href: "https://www.startupindia.gov.in/",
    impact: "Unlocks credibility signals, tax exemptions, and official startup benefits.",
    source: "Startup India",
    featured: true,
    steps: [
      "Incorporate as a Private Limited Company, LLP, or Registered Partnership.",
      "Ensure entity age is less than 10 years from the date of incorporation.",
      "Verify that annual turnover has not exceeded INR 100 Crore in any financial year.",
      "Prepare a pitch deck, product demonstration video link, and writeup on innovation.",
    ],
  },
  {
    id: "customer-interview",
    title: "Customer interview sprint",
    description: "A seven-day script and tracker for validating your problem before writing more code.",
    type: "Template",
    category: "Starting up",
    stage: ["Idea", "MVP"],
    audience: "Idea-stage founders",
    action: "Use template",
    href: "/dashboard/build-log",
    impact: "Turns vague interest into repeatable customer evidence and problem clarity.",
    source: "StartupSync",
    featured: true,
    steps: [
      "Draft 5 open-ended questions targeting the problem space (no pitching!).",
      "Identify and reach out to 15 potential target users in your segment.",
      "Conduct interviews, taking detailed notes on user pain points and current workarounds.",
      "Synthesize insights into a Problem-Solution map and share in your build log.",
    ],
  },
  {
    id: "pitch-validator-teardown",
    title: "Pitch deck teardown room",
    description: "Use the validator to tighten your narrative, ask, traction slide, and investor-specific proof.",
    type: "Guide",
    category: "Funding",
    stage: ["MVP", "Launched", "Revenue", "Fundraising"],
    audience: "Fundraising teams",
    action: "Open validator",
    href: "/dashboard/pitch-validator",
    impact: "Improves investor readiness before warm intro requests.",
    source: "StartupSync AI",
    steps: [
      "Draft the Problem/Solution slide using direct customer quotes.",
      "Quantify your TAM/SAM/SOM using a bottom-up calculation method.",
      "Illustrate traction with a month-over-month active users or revenue growth chart.",
      "Verify your ask size and outline a clear 18-month use-of-funds roadmap.",
    ],
  },
  {
    id: "student-intern-pack",
    title: "Student founder internship pack",
    description: "A founder-direct hiring checklist with salary, equity, commitment, and role clarity prompts.",
    type: "Template",
    category: "Hiring",
    stage: ["MVP", "Launched", "Revenue", "Hiring"],
    audience: "Hiring founders",
    action: "Post a role",
    href: "/dashboard/jobs",
    impact: "Reduces unclear internships and increases qualified applications.",
    source: "StartupSync",
    steps: [
      "Define clear deliverables and ownership areas for the 8-12 week internship.",
      "Set transparent stipends, equity grants, and flexible working arrangements.",
      "Draft legal NDA and IP assignment agreement templates.",
      "Establish a weekly check-in rhythm and Friday demo milestones.",
    ],
  },
  {
    id: "aws-activate-perk",
    title: "AWS Activate cloud credits program",
    description: "Compare cloud credit programs, eligibility notes, and follow-up tasks before you apply.",
    type: "Perk",
    category: "Cloud",
    stage: ["MVP", "Launched", "Revenue"],
    audience: "Technical founders",
    action: "Apply for credits",
    href: "https://aws.amazon.com/activate/",
    impact: "Keeps infrastructure discounts tied to milestones and saves up to $100k.",
    source: "Partner perks",
    steps: [
      "Register your startup on the Startup India portal or secure an incubator partner ID.",
      "Apply for AWS Activate Portfolio via partner organization for up to $100k in credits.",
      "Configure budget alerts and AWS Cost Explorer to track cloud utilization.",
      "Schedule a free technical architecture review with an AWS Solutions Architect.",
    ],
  },
  {
    id: "grant-incubation-shortlist",
    title: "Grant and incubation shortlist",
    description: "Track hackathons, grants, college incubators, demo days, and office-hour deadlines in one queue.",
    type: "Opportunity",
    category: "Opportunities",
    stage: ["Idea", "MVP", "Launched", "Fundraising"],
    audience: "Campus and early teams",
    action: "Add to roadmap",
    href: "/dashboard/roadmap",
    impact: "Makes opportunities discoverable even when founders are not actively networking.",
    source: "Admin curated",
    featured: true,
    steps: [
      "Identify local college/state incubators with matching industry domains.",
      "Prepare a 2-minute elevator pitch video and high-quality founder bios.",
      "Check eligibility requirements for non-dilutive grant applications.",
      "Submit applications at least 5 days before deadlines to prevent system load issues.",
    ],
  },
  {
    id: "cap-table-calculator",
    title: "Cap table dilution calculator",
    description: "Model pre-money valuation, investment size, option pools, and co-founder dilution before raising.",
    type: "Template",
    category: "Funding",
    stage: ["Launched", "Revenue", "Fundraising"],
    audience: "Pre-seed teams",
    action: "Model dilution",
    href: "/dashboard/scout",
    impact: "Raises fit quality for investor discovery and prevents bad cap table splits.",
    source: "StartupSync",
    steps: [
      "List all current co-founders and initial share distribution percentages.",
      "Determine a target ESOP pool size (typically 10-15%) before the funding round.",
      "Model pre-money valuation, investment size, and post-money dilution splits.",
      "Calculate option pool dilution impact on existing co-founders.",
    ],
  },
  {
    id: "nidhi-prayas-grant",
    title: "NIDHI Prayas India grant scheme",
    description: "Access government grant opportunities for hardware prototyping and early MVP development.",
    type: "Scheme",
    category: "Legal",
    stage: ["Idea", "MVP"],
    audience: "Hardware and early founders",
    action: "Apply for grant",
    href: "https://www.nidhi-prayas.in/",
    impact: "Provides up to INR 10 Lakhs in non-dilutive funding to convert ideas into prototypes.",
    source: "DST Govt of India",
    steps: [
      "Verify that you are an Indian citizen with a physical prototype idea.",
      "Draft detailed product design specifications and a bill of materials.",
      "Apply through a certified NIDHI-TBI incubator center.",
      "Submit a proposal showing how the 10 Lakh grant will build the MVP.",
    ],
  },
  {
    id: "yc-app-checklist",
    title: "Y Combinator application checklist",
    description: "A detailed breakdown of how to frame your answers and record your video for YC.",
    type: "Template",
    category: "Funding",
    stage: ["Idea", "MVP", "Launched", "Revenue", "Fundraising"],
    audience: "Early stage teams",
    action: "Review checklist",
    href: "https://www.ycombinator.com/apply/",
    impact: "Maximizes application clarity, narrative strength, and review score.",
    source: "StartupSync",
    steps: [
      "Write a 1-sentence description that a 10-year old can understand.",
      "Describe your team's background and unique technical edge.",
      "Record a 1-minute demo video showing the product in action (no slides).",
      "Get feedback from YC alumni on draft answers before submitting.",
    ],
  },
  {
    id: "esop-allocation-guide",
    title: "ESOP pool allocation guide",
    description: "Understand vesting schedules, option pools, and legal drafts for early startup hires.",
    type: "Guide",
    category: "Hiring",
    stage: ["Launched", "Revenue", "Hiring"],
    audience: "Hiring founders",
    action: "Open guide",
    href: "/dashboard/jobs",
    impact: "Ensures legal compliance and structures incentive structures correctly.",
    source: "StartupSync",
    steps: [
      "Decide ESOP size (typically 10%) approved by the Board of Directors.",
      "Create vesting schedules (e.g. 4-year vesting with a 1-year cliff).",
      "Draft the ESOP Scheme document and award letters.",
      "Adopt a digital cap table platform to manage grants and exercises.",
    ],
  },
];

export const categoryIcons: Record<string, typeof BookOpenCheck> = {
  Cloud,
  Funding: Banknote,
  Hiring: BriefcaseBusiness,
  Legal: Scale,
  Mentorship: UsersRound,
  Opportunities: Megaphone,
  "Starting up": GraduationCap,
};

export const typeClass: Record<ResourceType, string> = {
  Guide: "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  Template: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  Opportunity: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Perk: "border-cyan-500/20 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  Scheme: "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

export const getInitialFocus = (goal?: string | null) => {
  if (!goal) return "Market Validation";
  const g = goal.toLowerCase();
  if (g.includes("fund") || g.includes("raise") || g.includes("capital") || g.includes("invest")) {
    return "Funding & Capital";
  }
  if (g.includes("hire") || g.includes("team") || g.includes("talent") || g.includes("recruit")) {
    return "Hiring Talent";
  }
  if (g.includes("legal") || g.includes("incorporat") || g.includes("setup")) {
    return "Legal & Setup";
  }
  if (g.includes("cloud") || g.includes("tech") || g.includes("code") || g.includes("architect")) {
    return "Cloud & Tech";
  }
  if (g.includes("mvp") || g.includes("build") || g.includes("product") || g.includes("validat")) {
    return "Market Validation";
  }
  return "Mentorship & Growth";
};

export const getInitialStage = (startupsList: StartupOption[]) => {
  if (!startupsList || startupsList.length === 0) return "MVP";
  const stage = startupsList[0]?.stage;
  if (!stage) return "MVP";
  const s = stage.toLowerCase();
  if (s === "idea") return "Idea";
  if (s === "mvp") return "MVP";
  if (s === "launched") return "Launched";
  if (s === "revenue") return "Revenue";
  if (s === "fundraising") return "Fundraising";
  if (s === "hiring") return "Hiring";
  return "MVP";
};

export function calculateDynamicFitScore(
  resource: FounderResource,
  role: string,
  stage: string,
  focus: string
) {
  let score = 30; // base score

  // 1. Stage matching
  const stageMatches = resource.stage.some(
    (s) => s.toLowerCase() === stage.toLowerCase()
  );
  if (stageMatches) {
    score += 30;
  }

  // 2. Role matching
  const audienceText = resource.audience.toLowerCase();
  const roleText = role.toLowerCase();
  if (
    roleText === "founder" &&
    (audienceText.includes("founder") || audienceText.includes("team") || audienceText.includes("technical"))
  ) {
    score += 20;
  } else if (
    roleText === "candidate" &&
    (audienceText.includes("builder") || audienceText.includes("campus") || audienceText.includes("student"))
  ) {
    score += 20;
  } else if (
    roleText === "investor" &&
    (audienceText.includes("investor") ||
      audienceText.includes("fundraising") ||
      audienceText.includes("outreach") ||
      audienceText.includes("pre-seed"))
  ) {
    score += 20;
  } else {
    score += 10;
  }

  // 3. Focus / Goal matching
  const categoryText = resource.category.toLowerCase();
  const focusText = focus.toLowerCase();

  if (focusText === "legal & setup" && categoryText === "legal") {
    score += 20;
  } else if (focusText === "funding & capital" && categoryText === "funding") {
    score += 20;
  } else if (focusText === "hiring talent" && categoryText === "hiring") {
    score += 20;
  } else if (focusText === "cloud & tech" && categoryText === "cloud") {
    score += 20;
  } else if (
    focusText === "mentorship & growth" &&
    (categoryText === "mentorship" || categoryText === "opportunities")
  ) {
    score += 20;
  } else if (focusText === "market validation" && categoryText === "starting up") {
    score += 20;
  }

  return Math.min(100, score);
}
