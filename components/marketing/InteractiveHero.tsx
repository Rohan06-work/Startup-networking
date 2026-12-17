"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Layers,
  Orbit,
  Sparkles,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { Button } from "@/components/ui/button";
import { useLandingCoordinator } from "@/components/marketing/LandingCoordinator";
import type {
  LandingPersonaId,
  SimulatorRoleId,
} from "@/lib/services/LandingExperienceService";

interface InteractiveHeroProps {
  jobsCount: number;
  communityCount?: number;
  isAuthenticated?: boolean;
  statsChild: React.ReactNode;
}

const PERSONA_PILLS: {
  id: LandingPersonaId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "all", label: "All", icon: Compass },
  { id: "founder", label: "Founders", icon: Sparkles },
  { id: "builder", label: "Builders", icon: Layers },
  { id: "investor", label: "Investors", icon: Target },
];

const HERO_NODES: {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  badge: string;
  tags: string[];
  hint: string;
  roleId?: SimulatorRoleId;
  sectionId: string;
  accent: string;
}[] = [
  {
    id: 1,
    code: "OS",
    title: "Founder Console",
    subtitle: "Verified profile & velocity trail",
    badge: "Live",
    tags: ["Proof of Work", "Milestones"],
    hint: "Explore feature suite",
    sectionId: "features",
    accent: "text-blue-600 dark:text-blue-400 border-blue-500/35 bg-blue-500/10",
  },
  {
    id: 2,
    code: "AI",
    title: "Technical Co-Founder",
    subtitle: "Semantic stack & stage fit",
    badge: "Signal Fit",
    tags: ["Full-Stack", "AI Systems"],
    hint: "Open Match Lab",
    roleId: "tech",
    sectionId: "match-engine",
    accent: "text-indigo-600 dark:text-indigo-400 border-indigo-500/35 bg-indigo-500/10",
  },
  {
    id: 3,
    code: "WI",
    title: "Warm Introductions",
    subtitle: "Double opt-in investor & peer paths",
    badge: "Opt-In",
    tags: ["Seed", "Advisory"],
    hint: "Explore Ventures",
    roleId: "growth",
    sectionId: "featured-launchpad",
    accent: "text-violet-600 dark:text-violet-400 border-violet-500/35 bg-violet-500/10",
  },
  {
    id: 4,
    code: "EQ",
    title: "Roles & Bounties",
    subtitle: "Salary, equity bands & sprint payouts",
    badge: "Scoped",
    tags: ["Transparent", "4-Yr Sim"],
    hint: "Inspect Open Roles",
    sectionId: "opportunities",
    accent: "text-emerald-600 dark:text-emerald-400 border-emerald-500/35 bg-emerald-500/10",
  },
];

export function InteractiveHero({
  jobsCount,
  communityCount = 0,
  isAuthenticated = false,
  statsChild,
}: InteractiveHeroProps) {
  const { persona, selectPersona, personaProfile, setSimulatorRole, scrollToSection } =
    useLandingCoordinator();
  const [selectedNode, setSelectedNode] = useState<number>(2);

  const handleNodeInspect = (node: (typeof HERO_NODES)[number]) => {
    setSelectedNode(node.id);
    if (node.roleId) {
      setSimulatorRole(node.roleId);
    }
  };

  const activeNode = HERO_NODES.find((n) => n.id === selectedNode) || HERO_NODES[1];

  const primaryHref = isAuthenticated ? "/dashboard" : personaProfile.primaryCtaHref;
  const primaryLabel = isAuthenticated ? "Open Dashboard" : personaProfile.primaryCtaLabel;
  const secondaryHref = isAuthenticated ? "/dashboard/feed" : personaProfile.secondaryCtaHref;
  const secondaryLabel = isAuthenticated ? "Explore Network Feed" : personaProfile.secondaryCtaLabel;

  return (
    <section
      id="overview"
      className="relative w-full overflow-hidden border-b border-border/60 bg-background pb-14 pt-24 lg:pb-20 lg:pt-28 text-left scroll-mt-20"
    >
      {/* Subtle architectural radial gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_420px_at_50%_-10%,rgba(37,99,235,0.08),transparent_70%)] dark:bg-[radial-gradient(900px_420px_at_50%_-10%,rgba(59,130,246,0.12),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Headline, Persona Lens & Actions */}
          <div className="space-y-6 lg:col-span-7">
            {/* Integrated Persona Lens Switcher */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Select ecosystem lens"
                className="inline-flex flex-wrap items-center gap-1 rounded-full border border-border/80 bg-card/80 p-1 backdrop-blur-md"
              >
                {PERSONA_PILLS.map((pill) => {
                  const Icon = pill.icon;
                  const active = persona === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => selectPersona(pill.id)}
                      aria-pressed={active}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                        active
                          ? "bg-foreground text-background shadow-xs"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {pill.label}
                    </button>
                  );
                })}
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {personaProfile.heroBadge}
              </span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl text-balance">
              Build with high-signal{" "}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 dark:from-blue-400 dark:via-indigo-400 dark:to-emerald-400 bg-clip-text text-transparent">
                founders &amp; builders.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {personaProfile.tagline}{" "}
              {jobsCount > 0
                ? `Explore ${jobsCount.toLocaleString()} open transparent roles and active ventures.`
                : "Verified co-founder matching, transparent equity bands, and warm intro pathways."}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="rounded-full px-7 font-semibold">
                <Link href={primaryHref}>
                  {primaryLabel}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-full px-7 font-semibold"
              >
                <Link href={secondaryHref}>{secondaryLabel}</Link>
              </Button>
            </div>

            {/* Social proof line */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center -space-x-2">
                {[
                  { letter: "S", bg: "bg-blue-600" },
                  { letter: "M", bg: "bg-emerald-600" },
                  { letter: "A", bg: "bg-indigo-600" },
                  { letter: "J", bg: "bg-zinc-700" },
                ].map((avatar) => (
                  <div
                    key={avatar.letter}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full border-2 border-background text-xs font-bold text-white",
                      avatar.bg,
                    )}
                  >
                    {avatar.letter}
                  </div>
                ))}
              </div>
              <span className="text-xs font-medium text-muted-foreground sm:text-sm">
                {communityCount > 0
                  ? `${communityCount.toLocaleString()}+ verified builders & founders shipping in public`
                  : "Verified founders, builders, and investors shipping in public"}
              </span>
            </div>
          </div>

          {/* Right Column: Clean Interactive Ecosystem Signal Matrix */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border/80 bg-card/90 p-5 shadow-soft backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <Orbit className="h-4 w-4 text-blue-500" />
                  <span className="text-xs font-semibold tracking-tight text-foreground">
                    Live Ecosystem Graph
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  Synced
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {HERO_NODES.map((node) => {
                  const isSelected = selectedNode === node.id;
                  return (
                    <motion.button
                      key={node.id}
                      type="button"
                      onClick={() => handleNodeInspect(node)}
                      whileTap={{ scale: 0.99 }}
                      className={cn(
                        "flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors",
                        isSelected
                          ? "border-blue-500/60 bg-blue-500/[0.06] dark:bg-blue-500/[0.08]"
                          : "border-border/70 bg-background/60 hover:border-border hover:bg-muted/40",
                      )}
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "flex h-7 w-7 items-center justify-center rounded-lg border text-[11px] font-bold",
                            node.accent,
                          )}
                        >
                          {node.code}
                        </span>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                          {node.badge}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-foreground">{node.title}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                          {node.subtitle}
                        </p>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {node.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-muted/80 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Coordinated Node Action Bar */}
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/70 px-3.5 py-2.5 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{activeNode.title}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{activeNode.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToSection(activeNode.sectionId)}
                  className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  {activeNode.hint} &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Live Telemetry Strip */}
        <div className="mt-10">{statsChild}</div>
      </div>
    </section>
  );
}
