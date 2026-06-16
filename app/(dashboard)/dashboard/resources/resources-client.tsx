"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/helpers";

type ResourceType = "Guide" | "Template" | "Opportunity" | "Perk" | "Scheme";
type FounderStage = "Idea" | "MVP" | "Launched" | "Revenue" | "Fundraising" | "Hiring";

interface FounderResource {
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
}

const filters: Array<"All" | ResourceType> = ["All", "Guide", "Template", "Opportunity", "Perk", "Scheme"];

const resources: FounderResource[] = [
  {
    title: "DPIIT Startup India readiness checklist",
    description: "Understand eligibility, documents, entity basics, and proof needed before applying for recognition.",
    type: "Scheme",
    category: "Legal",
    stage: ["MVP", "Launched", "Revenue", "Fundraising"],
    audience: "India-based founders",
    action: "Review checklist",
    href: "https://www.startupindia.gov.in/",
    impact: "Unlocks credibility signals and official startup benefits.",
    source: "Startup India",
    featured: true,
  },
  {
    title: "Customer interview sprint",
    description: "A seven-day script and tracker for validating your problem before writing more code.",
    type: "Template",
    category: "Starting up",
    stage: ["Idea", "MVP"],
    audience: "Idea-stage founders",
    action: "Use template",
    href: "/dashboard/build-log",
    impact: "Turns vague interest into repeatable customer evidence.",
    source: "StartupSync",
    featured: true,
  },
  {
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
  },
  {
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
  },
  {
    title: "AWS Activate-style cloud credits tracker",
    description: "Compare cloud credit programs, eligibility notes, and follow-up tasks before you apply.",
    type: "Perk",
    category: "Cloud",
    stage: ["MVP", "Launched", "Revenue"],
    audience: "Technical founders",
    action: "Plan perks",
    href: "/dashboard/roadmap",
    impact: "Keeps infrastructure discounts tied to milestones.",
    source: "Partner perks",
  },
  {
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
  },
  {
    title: "Investor-ready profile worksheet",
    description: "Collect traction, team, market, use of funds, demo links, and ask size before outreach.",
    type: "Template",
    category: "Funding",
    stage: ["Revenue", "Fundraising"],
    audience: "Pre-seed teams",
    action: "Open scout",
    href: "/dashboard/scout",
    impact: "Raises fit quality for investor discovery and warm intros.",
    source: "StartupSync",
  },
  {
    title: "Mentor hours preparation guide",
    description: "Turn a loose problem into a focused mentor brief with context, options tried, and desired outcome.",
    type: "Guide",
    category: "Mentorship",
    stage: ["Idea", "MVP", "Launched", "Revenue"],
    audience: "Coach-seeking founders",
    action: "Find matches",
    href: "/dashboard/matches",
    impact: "Makes mentor calls more specific and easier to accept.",
    source: "StartupSync",
  },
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

function getResourceScore(resource: FounderResource) {
  const typeWeight: Record<ResourceType, number> = {
    Opportunity: 24,
    Scheme: 22,
    Template: 18,
    Guide: 14,
    Perk: 12,
  };
  const stageWeight = resource.stage.includes("MVP") ? 14 : 8;
  const featuredWeight = resource.featured ? 16 : 0;
  return Math.min(98, 42 + typeWeight[resource.type] + stageWeight + featuredWeight);
}

export function ResourcesClient() {
  const [activeType, setActiveType] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");

  const filteredResources = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return resources
      .filter((resource) => activeType === "All" || resource.type === activeType)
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
      .sort((a, b) => getResourceScore(b) - getResourceScore(a));
  }, [activeType, query]);

  const featuredResource = resources.find((resource) => resource.featured && resource.type === "Opportunity") ?? resources[0];
  const typeCounts = filters.map((filter) => ({
    label: filter,
    count: filter === "All" ? resources.length : resources.filter((resource) => resource.type === filter).length,
  }));

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 text-left sm:px-6 lg:px-10 lg:py-8">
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

          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">Best next opportunity</p>
                <h2 className="mt-2 font-display text-xl font-black text-foreground">{featuredResource.title}</h2>
              </div>
              <Star className="h-5 w-5 shrink-0 fill-amber-500 text-amber-500" />
            </div>
            <p className="mt-2 text-sm font-medium leading-6 text-muted-foreground">{featuredResource.impact}</p>
            <Button asChild className="mt-4 h-10 rounded-xl">
              <Link href={featuredResource.href}>
                {featuredResource.action}
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Curated assets", value: resources.length, icon: FileText, tone: "text-blue-600 dark:text-blue-400" },
          { label: "India signals", value: "DPIIT", icon: Landmark, tone: "text-rose-600 dark:text-rose-400" },
          { label: "Founder stages", value: 6, icon: Building2, tone: "text-emerald-600 dark:text-emerald-400" },
          { label: "Opportunity loop", value: "Live", icon: CalendarDays, tone: "text-amber-600 dark:text-amber-400" },
        ].map((metric) => (
          <div key={metric.label} className="metric-tile">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{metric.label}</p>
              <metric.icon className={cn("h-4 w-4", metric.tone)} />
            </div>
            <p className="mt-2 text-2xl font-black text-foreground">{metric.value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <div className="rounded-2xl border border-border/80 bg-card/75 p-4 backdrop-blur-xl">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search grants, templates, hiring, DPIIT, cloud credits..."
                  className="pl-9"
                />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                {typeCounts.map((filter) => (
                  <button
                    key={filter.label}
                    onClick={() => setActiveType(filter.label)}
                    className={cn(
                      "inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border px-3 text-xs font-black uppercase tracking-wider",
                      activeType === filter.label
                        ? "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300"
                        : "border-border/80 bg-background/55 text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    )}
                  >
                    {filter.label}
                    <span className="rounded-full bg-background/70 px-1.5 py-0.5 text-[10px]">{filter.count}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            {filteredResources.map((resource) => {
              const Icon = categoryIcons[resource.category] ?? BookOpenCheck;
              const score = getResourceScore(resource);

              return (
                <article key={resource.title} className="group rounded-2xl border border-border/80 bg-card/80 p-5 backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-blue-500/25 hover:shadow-[0_22px_55px_-42px_rgba(37,99,235,0.35)]">
                  <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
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

                    <div className="min-w-[150px] rounded-2xl border border-border/70 bg-background/55 p-3">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Fit score</p>
                      <div className="mt-2 flex items-end gap-2">
                        <p className="font-display text-3xl font-black text-foreground">{score}%</p>
                        <Sparkles className="mb-1 h-4 w-4 text-amber-500" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
                    <div className="flex flex-wrap gap-2">
                      {resource.stage.map((stage) => (
                        <span key={stage} className="rounded-full border border-border/70 bg-background/55 px-2.5 py-1 text-xs font-bold text-muted-foreground">
                          {stage}
                        </span>
                      ))}
                    </div>
                    <Button asChild variant="outline" className="w-full justify-between md:w-auto">
                      <Link href={resource.href}>
                        {resource.action}
                        <ArrowUpRight className="ml-2 h-4 w-4" />
                      </Link>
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
                </article>
              );
            })}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border/80 bg-card/80 p-5 backdrop-blur-xl">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="font-display text-lg font-black text-foreground">What this adds</h2>
            </div>
            <div className="mt-4 space-y-3">
              {[
                "Official scheme guidance without pretending to replace government portals.",
                "Founder templates that connect directly to build logs, jobs, scout, and pitch tools.",
                "A first version of the future perks and opportunities marketplace.",
                "Stage-aware discovery so students and revenue-stage founders do not see the same queue.",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 rounded-xl border border-border/70 bg-background/50 p-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <p className="text-xs font-semibold leading-5 text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-5">
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-300">Professional next step</p>
            <h2 className="mt-2 font-display text-lg font-black text-foreground">Convert high-fit items into roadmap tasks.</h2>
            <p className="mt-2 text-sm font-medium leading-6 text-muted-foreground">
              This keeps resources tied to execution instead of becoming a static link dump.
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
    </div>
  );
}
