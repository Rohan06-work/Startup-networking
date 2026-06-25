"use client";

import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  BookOpenCheck,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Cloud,
  FileText,
  Filter,
  GraduationCap,
  Landmark,
  Megaphone,
  Scale,
  Search,
  Sparkles,
  Star,
  UsersRound,
  Heart,
  X,
  Check,
  ExternalLink,
  ListPlus,
  Rocket,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/helpers";
import { motion, AnimatePresence } from "framer-motion";
import { createRoadmapItem, getLiveOpportunities } from "@/lib/actions/growth.actions";
import type { Profile } from "@/types/app.types";

type ResourceType = "Guide" | "Template" | "Opportunity" | "Perk" | "Scheme";
type FounderStage = "Idea" | "MVP" | "Launched" | "Revenue" | "Fundraising" | "Hiring";

interface FounderResource {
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

interface StartupOption {
  id: string;
  name: string;
  stage?: string | null;
}

interface ResourcesClientProps {
  profile: Profile | null;
  startups: StartupOption[];
}

const filters: Array<"All" | ResourceType | "Live Opportunities"> = ["All", "Guide", "Template", "Opportunity", "Perk", "Scheme", "Live Opportunities"];

const resources: FounderResource[] = [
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
      "Prepare a pitch deck, product demonstration video link, and writeup on innovation."
    ]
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
      "Synthesize insights into a Problem-Solution map and share in your build log."
    ]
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
      "Verify your ask size and outline a clear 18-month use-of-funds roadmap."
    ]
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
      "Establish a weekly check-in rhythm and Friday demo milestones."
    ]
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
      "Schedule a free technical architecture review with an AWS Solutions Architect."
    ]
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
      "Submit applications at least 5 days before deadlines to prevent system load issues."
    ]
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
      "Calculate option pool dilution impact on existing co-founders."
    ]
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
      "Submit a proposal showing how the 10 Lakh grant will build the MVP."
    ]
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
      "Get feedback from YC alumni on draft answers before submitting."
    ]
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
      "Adopt a digital cap table platform to manage grants and exercises."
    ]
  }
];

const categoryIcons: Record<string, typeof BookOpenCheck> = {
  Cloud,
  Funding: Banknote,
  Hiring: BriefcaseBusiness,
  Legal: Scale,
  Mentorship: UsersRound,
  Opportunities: Megaphone,
  "Starting up": GraduationCap,
};

const typeClass: Record<ResourceType, string> = {
  Guide: "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  Template: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  Opportunity: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Perk: "border-cyan-500/20 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  Scheme: "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

const getInitialFocus = (goal?: string | null) => {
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

const getInitialStage = (startupsList: StartupOption[]) => {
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

function calculateDynamicFitScore(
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
  if (roleText === "founder" && (audienceText.includes("founder") || audienceText.includes("team") || audienceText.includes("technical"))) {
    score += 20;
  } else if (roleText === "candidate" && (audienceText.includes("builder") || audienceText.includes("campus") || audienceText.includes("student"))) {
    score += 20;
  } else if (roleText === "investor" && (audienceText.includes("investor") || audienceText.includes("fundraising") || audienceText.includes("outreach") || audienceText.includes("pre-seed"))) {
    score += 20;
  } else {
    // general matching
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
  } else if (focusText === "mentorship & growth" && (categoryText === "mentorship" || categoryText === "opportunities")) {
    score += 20;
  } else if (focusText === "market validation" && categoryText === "starting up") {
    score += 20;
  }

  return Math.min(100, score);
}

export function ResourcesClient({ profile, startups }: ResourcesClientProps) {
  const [activeType, setActiveType] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"fit" | "title" | "type">("fit");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [activeResource, setActiveResource] = useState<FounderResource | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  
  // Custom Fit Profiler settings
  const [profilerOpen, setProfilerOpen] = useState(false);
  const [roleFilter, setRoleFilter] = useState<string>(profile?.role || "founder");
  const [stageFilter, setStageFilter] = useState<string>(getInitialStage(startups));
  const [focusFilter, setFocusFilter] = useState<string>(getInitialFocus(profile?.onboarding_goal));

  // Local Checklist States
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  // Roadmap Integration Form States
  const [submittingRoadmap, setSubmittingRoadmap] = useState(false);
  const [roadmapSuccess, setRoadmapSuccess] = useState<string | null>(null);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);

  // Custom Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Live opportunities state
  const [liveData, setLiveData] = useState<{
    hackathons: Array<{ title: string; url: string; tagline: string; prize: string; date: string }>;
    hnStories: Array<{ title: string; url: string; points: number; author: string; comments: number; date: string }>;
  } | null>(null);
  const [loadingLive, setLoadingLive] = useState(false);

  useEffect(() => {
    if (activeType !== "Live Opportunities" || liveData) return;
    setLoadingLive(true);
    getLiveOpportunities()
      .then((res) => {
        if (res.data) setLiveData(res.data);
      })
      .catch((err) => console.error("Error loading live opportunities:", err))
      .finally(() => setLoadingLive(false));
  }, [activeType, liveData]);

  // Load Bookmarks on Mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("startupsync-bookmarked-resources");
      if (saved) {
        setBookmarkedIds(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load bookmarks", e);
    }
  }, []);

  // Sync Bookmarks to LocalStorage
  const toggleBookmark = (id: string) => {
    let updated: string[];
    if (bookmarkedIds.includes(id)) {
      updated = bookmarkedIds.filter((item) => item !== id);
      showToast("Removed from bookmarks");
    } else {
      updated = [...bookmarkedIds, id];
      showToast("Saved to bookmarks!");
    }
    setBookmarkedIds(updated);
    try {
      localStorage.setItem("startupsync-bookmarked-resources", JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save bookmarks", e);
    }
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleStepToggle = (stepKey: string) => {
    setCheckedSteps((prev) => ({
      ...prev,
      [stepKey]: !prev[stepKey],
    }));
  };

  // Handle Add to Roadmap
  const handleAddToRoadmap = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeResource) return;

    setSubmittingRoadmap(true);
    setRoadmapSuccess(null);
    setRoadmapError(null);

    const formData = new FormData(e.currentTarget);
    formData.set("title", `Milestone: ${activeResource.title}`);
    formData.set(
      "description",
      `Resource reference: ${activeResource.title}\nImpact: ${activeResource.impact}\nSteps:\n${activeResource.steps
        .map((step, idx) => `${idx + 1}. [ ] ${step}`)
        .join("\n")}`
    );
    formData.set("status", "planned");

    try {
      const res = await createRoadmapItem(formData);
      if (res.error) {
        setRoadmapError(res.error);
      } else {
        setRoadmapSuccess("Successfully added to your Startup Roadmap!");
        showToast("Added to Roadmap!");
        setTimeout(() => {
          setModalOpen(false);
          setActiveResource(null);
          setRoadmapSuccess(null);
        }, 1500);
      }
    } catch (err: any) {
      setRoadmapError(err.message || "Something went wrong.");
    } finally {
      setSubmittingRoadmap(false);
    }
  };

  const filteredResources = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return resources
      .map((r) => ({
        ...r,
        fitScore: calculateDynamicFitScore(r, roleFilter, stageFilter, focusFilter),
      }))
      .filter((resource) => activeType === "All" || resource.type === activeType)
      .filter((resource) => !showSavedOnly || bookmarkedIds.includes(resource.id))
      .filter((resource) => {
        if (!normalizedQuery) return true;
        const searchable = [
          resource.title,
          resource.description,
          resource.category,
          resource.audience,
          resource.stage.join(" "),
          resource.source,
        ]
          .join(" ")
          .toLowerCase();
        return searchable.includes(normalizedQuery);
      })
      .sort((a, b) => {
        if (sortBy === "fit") {
          return b.fitScore - a.fitScore;
        }
        if (sortBy === "title") {
          return a.title.localeCompare(b.title);
        }
        if (sortBy === "type") {
          return a.type.localeCompare(b.type);
        }
        return 0;
      });
  }, [activeType, query, sortBy, showSavedOnly, bookmarkedIds, roleFilter, stageFilter, focusFilter]);

  const featuredResource = useMemo(() => {
    return resources.find((resource) => resource.featured && resource.type === "Opportunity") ?? resources[0];
  }, []);

  const typeCounts = filters.map((filter) => ({
    label: filter,
    count: filter === "All" ? resources.length : resources.filter((resource) => resource.type === filter).length,
  }));

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 text-left sm:px-6 lg:px-10 lg:py-8 relative">
      
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl dark:bg-white dark:text-slate-900"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="mb-8 overflow-hidden rounded-[2rem] border border-border/80 bg-card/80 p-6 shadow-[0_22px_60px_-45px_rgba(15,23,42,0.38)] backdrop-blur-xl sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <span className="section-kicker">
              <BookOpenCheck className="h-3.5 w-3.5" />
              Founder resource desk
            </span>
            <h1 className="mt-4 font-display text-3xl font-black tracking-tight text-gradient sm:text-5xl">
              Resources, perks, and opportunities for serious builders.
            </h1>
            <p className="mt-3 max-w-2xl text-sm font-semibold leading-6 text-muted-foreground">
              Curated startup schemes, templates, founder playbooks, and opportunity queues matched to the stages your community actually works through.
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4">
              <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">Best next opportunity</p>
              <h2 className="mt-2 pr-6 font-display text-xl font-black text-foreground">{featuredResource.title}</h2>
            </div>
            <p className="mt-2 text-sm font-medium leading-6 text-muted-foreground">{featuredResource.impact}</p>
            <div className="mt-4 flex items-center gap-2">
              <Button asChild className="h-10 rounded-xl">
                <a href={featuredResource.href} target="_blank" rel="noopener noreferrer">
                  {featuredResource.action}
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button
                variant="outline"
                className="h-10 w-10 p-0 rounded-xl"
                onClick={() => {
                  setActiveResource(featuredResource);
                  setModalOpen(true);
                }}
              >
                <ListPlus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* METRIC TILES */}
      <section className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Curated assets", value: resources.length, icon: FileText, tone: "text-blue-600 dark:text-blue-400" },
          { label: "India signals", value: "DPIIT", icon: Landmark, tone: "text-rose-600 dark:text-rose-400" },
          { label: "Founder stages", value: 6, icon: Building2, tone: "text-emerald-600 dark:text-emerald-400" },
          { label: "Opportunity loop", value: "Live", icon: CalendarDays, tone: "text-amber-600 dark:text-amber-400" },
        ].map((metric) => (
          <div key={metric.label} className="metric-tile bg-card/75 border border-border/80 p-4 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{metric.label}</p>
              <metric.icon className={cn("h-4 w-4", metric.tone)} />
            </div>
            <p className="mt-2 text-2xl font-black text-foreground">{metric.value}</p>
          </div>
        ))}
      </section>

      {/* AI FIT PROFILER BAR */}
      <section className="mb-6">
        <div className="rounded-[1.5rem] border border-border/80 bg-card/75 p-5 backdrop-blur-xl shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-black text-foreground">Interactive AI Fit Profiler</h3>
                <p className="text-xs text-muted-foreground">
                  Current score based on: <span className="font-bold text-violet-600 dark:text-violet-400">{roleFilter}</span> | <span className="font-bold text-violet-600 dark:text-violet-400">{stageFilter}</span> stage | Focus: <span className="font-bold text-violet-600 dark:text-violet-400">{focusFilter}</span>
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => setProfilerOpen(!profilerOpen)}
              className="flex items-center gap-2 rounded-xl text-xs font-black uppercase tracking-wider"
            >
              <Filter className="h-4 w-4" />
              {profilerOpen ? "Hide Settings" : "Adjust Match Settings"}
            </Button>
          </div>

          <AnimatePresence>
            {profilerOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-5 grid gap-4 border-t border-border/60 pt-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Your Role</label>
                    <select
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value)}
                      className="w-full rounded-xl border border-border bg-background p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500"
                    >
                      <option value="founder">Founder (Startup Owner)</option>
                      <option value="candidate">Builder / Candidate (Job Seeker)</option>
                      <option value="investor">Investor (Pre-seed / Angel)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Startup Stage</label>
                    <select
                      value={stageFilter}
                      onChange={(e) => setStageFilter(e.target.value)}
                      className="w-full rounded-xl border border-border bg-background p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500"
                    >
                      <option value="Idea">Idea Stage</option>
                      <option value="MVP">MVP / Product Development</option>
                      <option value="Launched">Launched Publicly</option>
                      <option value="Revenue">Revenue & Scaling</option>
                      <option value="Fundraising">Fundraising Round</option>
                      <option value="Hiring">Hiring / Team Expansion</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Primary Focus</label>
                    <select
                      value={focusFilter}
                      onChange={(e) => setFocusFilter(e.target.value)}
                      className="w-full rounded-xl border border-border bg-background p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500"
                    >
                      <option value="Market Validation">Market Validation</option>
                      <option value="Legal & Setup">Legal & Setup</option>
                      <option value="Funding & Capital">Funding & Capital</option>
                      <option value="Hiring Talent">Hiring Talent</option>
                      <option value="Cloud & Tech">Cloud & Tech</option>
                      <option value="Mentorship & Growth">Mentorship & Growth</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* FILTER AND SEARCH BAR */}
      <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <div className="rounded-2xl border border-border/80 bg-card/75 p-4 backdrop-blur-xl shadow-sm">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search grants, templates, hiring, DPIIT, cloud credits..."
                  className="pl-9 rounded-xl"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-xl border border-border bg-background/55 p-1">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-transparent text-xs font-black uppercase tracking-wider text-muted-foreground focus:outline-none px-2 py-1.5"
                  >
                    <option value="fit">Sort by Fit Score</option>
                    <option value="title">Sort: A-Z</option>
                    <option value="type">Sort by Type</option>
                  </select>
                </div>

                <button
                  onClick={() => setShowSavedOnly(!showSavedOnly)}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-black uppercase tracking-wider transition-colors",
                    showSavedOnly
                      ? "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
                      : "border-border bg-background/55 text-muted-foreground hover:bg-muted/70"
                  )}
                >
                  <Heart className={cn("h-3.5 w-3.5", showSavedOnly && "fill-red-500 text-red-500")} />
                  Saved ({bookmarkedIds.length})
                </button>
              </div>
            </div>

            {/* Type Filter Tabs */}
            <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
              {typeCounts.map((filter) => (
                <button
                  key={filter.label}
                  onClick={() => setActiveType(filter.label)}
                  className={cn(
                    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[10px] font-black uppercase tracking-wider transition-all",
                    activeType === filter.label
                      ? "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300"
                      : "border-border/80 bg-background/55 text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  )}
                >
                  {filter.label}
                  <span className="rounded-full bg-background/80 border border-border/40 px-1.5 py-0.5 text-[9px]">{filter.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* RESOURCES GRID */}
          <motion.div layout className="grid gap-4">
            {activeType === "Live Opportunities" ? (
              loadingLive ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground font-semibold">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
                  <span>Querying active hackathons & startup trends...</span>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {/* Hackathons Column */}
                  <div className="rounded-2xl border border-border/80 bg-card/85 p-5 backdrop-blur-xl shadow-sm space-y-4">
                    <div className="flex items-center gap-2 border-b border-border pb-3">
                      <Rocket className="h-5 w-5 text-violet-500" />
                      <h3 className="font-display font-black text-slate-800 dark:text-zinc-100 uppercase tracking-wider text-xs">Active Global AI Hackathons</h3>
                    </div>
                    <div className="space-y-4 max-h-[600px] overflow-y-auto scrollbar-none pr-1">
                      {liveData?.hackathons.map((h, i) => (
                        <div key={i} className="group p-4 rounded-xl border border-border/70 hover:border-violet-500/30 bg-background/50 hover:bg-background/80 transition-all text-left">
                          <h4 className="font-bold text-slate-900 dark:text-zinc-100 group-hover:text-violet-500 transition-colors text-sm">{h.title}</h4>
                          <p className="text-xs text-muted-foreground mt-1 leading-relaxed font-semibold">{h.tagline}</p>
                          <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-border/40 text-[10px] uppercase font-black tracking-wider text-zinc-500">
                            <span className="text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">🏆 {h.prize}</span>
                            <span>📅 {h.date}</span>
                          </div>
                          <a href={h.url} target="_blank" rel="noreferrer" className="mt-3 flex items-center justify-center gap-1.5 w-full rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white py-1.5 text-xs font-bold hover:bg-zinc-800 dark:hover:bg-zinc-700 transition-all">
                            Register & Build <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hacker News Column */}
                  <div className="rounded-2xl border border-border/80 bg-card/85 p-5 backdrop-blur-xl shadow-sm space-y-4">
                    <div className="flex items-center gap-2 border-b border-border pb-3">
                      <UsersRound className="h-5 w-5 text-orange-500" />
                      <h3 className="font-display font-black text-slate-800 dark:text-zinc-100 uppercase tracking-wider text-xs">Trending Startup Discussions</h3>
                    </div>
                    <div className="space-y-4 max-h-[600px] overflow-y-auto scrollbar-none pr-1">
                      {liveData?.hnStories.map((s, i) => (
                        <div key={i} className="group p-4 rounded-xl border border-border/70 hover:border-orange-500/30 bg-background/50 hover:bg-background/80 transition-all text-left">
                          <a href={s.url} target="_blank" rel="noreferrer">
                            <h4 className="font-bold text-slate-900 dark:text-zinc-100 group-hover:text-orange-500 transition-colors text-sm leading-snug">{s.title}</h4>
                          </a>
                          <div className="flex items-center justify-between gap-2 mt-3 text-[10px] font-black uppercase tracking-wider text-zinc-500">
                            <span className="flex items-center gap-1">🧡 {s.points} points</span>
                            <span className="flex items-center gap-1">💬 {s.comments} comments</span>
                          </div>
                          <div className="text-[9px] text-zinc-550 mt-2 font-bold flex items-center justify-between">
                            <span>By @{s.author}</span>
                            <span>{new Date(s.date).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )
            ) : (
              <AnimatePresence mode="popLayout">
                {filteredResources.map((resource) => {
                  const Icon = categoryIcons[resource.category] ?? BookOpenCheck;
                  const score = resource.fitScore;
                  const isSaved = bookmarkedIds.includes(resource.id);

                  return (
                    <motion.article
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      key={resource.id}
                      className={cn(
                        "group rounded-2xl border bg-card/80 p-5 backdrop-blur-xl transition-all shadow-sm relative overflow-hidden",
                        score >= 90
                          ? "border-violet-500/30 shadow-[0_0_20px_-10px_rgba(139,92,246,0.3)] hover:border-violet-500/60"
                          : "border-border/80 hover:border-blue-500/25 hover:shadow-[0_22px_55px_-42px_rgba(37,99,235,0.35)]"
                      )}
                    >
                      {score >= 90 && (
                        <div className="absolute top-0 right-12 z-0">
                          <div className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-xl flex items-center gap-1 shadow-sm">
                            <Sparkles className="h-2.5 w-2.5 fill-white text-white" />
                            Perfect Match
                          </div>
                        </div>
                      )}

                      <div className="absolute top-4 right-4 z-10">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(resource.id);
                          }}
                          className="p-2 rounded-full border border-border/85 bg-background/80 text-muted-foreground hover:text-red-500 transition-colors shadow-sm"
                          aria-label={isSaved ? "Remove bookmark" : "Add bookmark"}
                        >
                          <Heart className={cn("h-4 w-4 transition-transform group-hover:scale-110", isSaved && "fill-red-500 text-red-500")} />
                        </button>
                      </div>

                      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between pr-8">
                        <div className="flex gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-500/15 bg-blue-500/10 text-blue-600 dark:text-blue-300">
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-widest", typeClass[resource.type])}>
                                {resource.type}
                              </span>
                              <span className="rounded-full border border-border/70 bg-background/60 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                {resource.category}
                              </span>
                            </div>
                            <h2 className="mt-3 font-display text-xl font-black tracking-tight text-foreground">{resource.title}</h2>
                            <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-muted-foreground">{resource.description}</p>
                          </div>
                        </div>

                        <div className={cn(
                          "min-w-[140px] rounded-2xl border p-3 flex flex-col justify-center",
                          score >= 90 ? "border-violet-500/20 bg-violet-500/[0.04]" : "border-border/70 bg-background/55"
                        )}>
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">AI Fit Score</p>
                          <div className="mt-2 flex items-end gap-1.5">
                            <p className={cn(
                              "font-display text-3xl font-black",
                              score >= 90 ? "text-violet-600 dark:text-violet-400" : "text-foreground"
                            )}>{score}%</p>
                            <Sparkles className={cn("mb-1.5 h-4 w-4", score >= 90 ? "text-violet-500" : "text-amber-500")} />
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
                        <div className="flex flex-wrap gap-2">
                          {resource.stage.map((stg) => (
                            <span key={stg} className="rounded-full border border-border/70 bg-background/55 px-2.5 py-1 text-xs font-bold text-muted-foreground">
                              {stg}
                            </span>
                          ))}
                        </div>
                        <Button
                          onClick={() => {
                            setActiveResource(resource);
                            setModalOpen(true);
                          }}
                          variant="outline"
                          className="w-full justify-between md:w-auto hover:border-violet-500 hover:text-violet-600"
                        >
                          Explore & Action
                          <ArrowUpRight className="ml-2 h-4 w-4" />
                        </Button>
                      </div>

                      <div className="mt-4 grid gap-3 border-t border-border/70 pt-4 md:grid-cols-3">
                        {[
                          { label: "Audience", value: resource.audience, icon: UsersRound },
                          { label: "Impact", value: resource.impact, icon: CheckCircle2 },
                          { label: "Source", value: resource.source, icon: BadgeCheck },
                        ].map((item) => (
                          <div key={item.label} className="flex items-start gap-2">
                            <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                            <div>
                              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{item.label}</p>
                              <p className="mt-1 text-xs font-semibold leading-5 text-foreground">{item.value}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            )}

            {activeType !== "Live Opportunities" && filteredResources.length === 0 && (
              <div className="text-center py-12 rounded-2xl border border-dashed border-border/90 bg-card/40 p-8">
                <BookOpenCheck className="h-10 w-10 text-muted-foreground mx-auto" />
                <h3 className="mt-4 text-base font-black text-foreground">No resources found</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
                  Try clearing your search query, adjusting your stage filters, or toggling Saved filters.
                </p>
              </div>
            )}
          </motion.div>
        </div>

        {/* SIDE BAR ASSISTANT */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-border/80 bg-card/80 p-5 backdrop-blur-xl shadow-sm">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="font-display text-lg font-black text-foreground">What this adds</h2>
            </div>
            <div className="mt-4 space-y-3">
              {[
                "Calculate dynamically updated fit scores using the AI Fit Profiler.",
                "Saves bookmarks in browser local storage for persistent quick access.",
                "Integrates with your startup roadmap by adding execution steps to database tasks.",
                "Check off steps directly inside the resource checklist to track execution."
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 rounded-xl border border-border/70 bg-background/55 p-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <p className="text-xs font-semibold leading-5 text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-5">
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700 dark:text-amber-300">Quick roadmap access</p>
            <h2 className="mt-2 font-display text-lg font-black text-foreground">Track milestones.</h2>
            <p className="mt-2 text-sm font-medium leading-6 text-muted-foreground">
              Review, prioritize, and update items inside your execution queue.
            </p>
            <Button asChild variant="outline" className="mt-4 w-full justify-between">
              <Link href="/dashboard/roadmap">
                Open roadmap
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </aside>
      </section>

      {/* DETAILED ACTION MODAL */}
      <AnimatePresence>
        {modalOpen && activeResource && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-card border border-border rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 relative shadow-2xl animate-rise-in text-left"
            >
              {/* Modal Close Button */}
              <button
                onClick={() => {
                  setModalOpen(false);
                  setActiveResource(null);
                  setRoadmapSuccess(null);
                  setRoadmapError(null);
                }}
                className="absolute top-4 right-4 p-2 rounded-full border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Resource Title & Tags */}
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-widest", typeClass[activeResource.type])}>
                  {activeResource.type}
                </span>
                <span className="rounded-full border border-border/70 bg-background/60 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  {activeResource.category}
                </span>
              </div>
              <h2 className="mt-4 font-display text-2xl font-black text-foreground">{activeResource.title}</h2>
              <p className="mt-2 text-sm font-semibold text-muted-foreground">{activeResource.description}</p>

              {/* Metadata Stats */}
              <div className="mt-4 grid grid-cols-2 gap-3 border-y border-border/70 py-4 text-xs">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Impact</p>
                  <p className="mt-1 font-bold text-foreground">{activeResource.impact}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Best fit stages</p>
                  <p className="mt-1 font-bold text-foreground">{activeResource.stage.join(", ")}</p>
                </div>
              </div>

              {/* Action Checklist */}
              <div className="mt-6 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Recommended Execution Plan
                </h3>
                <div className="space-y-2">
                  {activeResource.steps.map((step, idx) => {
                    const stepKey = `${activeResource.id}-step-${idx}`;
                    const isChecked = checkedSteps[stepKey] || false;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleStepToggle(stepKey)}
                        className={cn(
                          "w-full flex items-start gap-3 rounded-xl border p-3 text-left transition-all",
                          isChecked
                            ? "border-emerald-500/20 bg-emerald-500/[0.03] text-muted-foreground"
                            : "border-border hover:bg-muted/40 text-foreground"
                        )}
                      >
                        <div className={cn(
                          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                          isChecked
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "border-border bg-background"
                        )}>
                          {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                        </div>
                        <div className="text-xs font-semibold leading-relaxed">
                          <span className={cn(isChecked && "line-through")}>{step}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ROADMAP INTEGRATION FORM */}
              <div className="mt-6 border-t border-border/70 pt-6">
                <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                  <ListPlus className="h-4 w-4 text-blue-500" />
                  Sync to Startup Roadmap
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Transform this resource into an active milestone task.
                </p>

                {startups.length > 0 ? (
                  <form onSubmit={handleAddToRoadmap} className="mt-4 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="space-y-1.5 block">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block">Startup</span>
                        <select
                          name="startup_id"
                          className="w-full rounded-xl border border-border bg-background p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                          defaultValue={startups[0]?.id || ""}
                        >
                          {startups.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-1.5 block">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block">Target Date</span>
                        <input
                          name="target_date"
                          type="date"
                          className="w-full rounded-xl border border-border bg-background p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </label>
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-2">
                      <Button
                        type="submit"
                        disabled={submittingRoadmap}
                        className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider h-10 px-4"
                      >
                        {submittingRoadmap ? "Adding task..." : "Add to Roadmap"}
                      </Button>

                      {activeResource.href.startsWith("http") ? (
                        <Button asChild variant="outline" className="rounded-xl text-xs font-black uppercase tracking-wider h-10">
                          <a href={activeResource.href} target="_blank" rel="noopener noreferrer">
                            Visit External Site
                            <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                          </a>
                        </Button>
                      ) : (
                        <Button asChild variant="outline" className="rounded-xl text-xs font-black uppercase tracking-wider h-10">
                          <Link href={activeResource.href}>
                            Open App Feature
                            <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      )}
                    </div>

                    {/* Success/Error Alerts */}
                    {roadmapSuccess && (
                      <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs font-bold text-emerald-600 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        {roadmapSuccess}
                      </div>
                    )}
                    {roadmapError && (
                      <div className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs font-bold text-red-500">
                        {roadmapError}
                      </div>
                    )}
                  </form>
                ) : (
                  <div className="mt-4 rounded-xl border border-border/80 bg-muted/40 p-4 text-center">
                    <p className="text-xs text-muted-foreground font-semibold">
                      No registered startups found under your profile. Create a startup profile first to add this resource to your roadmap.
                    </p>
                    <Button asChild className="mt-3 rounded-xl text-xs font-bold" variant="outline">
                      <Link href="/dashboard/startups/new">Create Startup Profile</Link>
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
