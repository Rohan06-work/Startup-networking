"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Compass, DollarSign, IndianRupee, Layers, Sparkles, Target, Users } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import {
  LANDING_PERSONAS,
  type CurrencyCode,
  type LandingPersonaId,
  type PersonaProfile,
  type SimulatorGoalId,
  type SimulatorRoleId,
  type SimulatorStageId,
  type SynergyRoleId,
} from "@/lib/services/LandingExperienceService";

export interface LandingSectionLink {
  id: string;
  label: string;
}

export const LANDING_SECTIONS: LandingSectionLink[] = [
  { id: "overview", label: "Overview" },
  { id: "match-engine", label: "Match Lab" },
  { id: "architecture", label: "Platform OS" },
  { id: "opportunities", label: "Roles & Bounties" },
  { id: "featured-launchpad", label: "Startups" },
  { id: "how-it-works", label: "How It Works" },
  { id: "features", label: "Feature Suite" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
];

export interface LiveCountsState {
  founders: number;
  startups: number;
  jobs: number;
  community: number;
}

interface LandingCoordinatorContextValue {
  persona: LandingPersonaId;
  personaProfile: PersonaProfile;
  selectPersona: (next: LandingPersonaId) => void;
  simulatorRole: SimulatorRoleId;
  setSimulatorRole: (role: SimulatorRoleId) => void;
  simulatorGoal: SimulatorGoalId;
  setSimulatorGoal: (goal: SimulatorGoalId) => void;
  simulatorStage: SimulatorStageId | "all";
  setSimulatorStage: (stage: SimulatorStageId | "all") => void;
  synergyYourRole: SynergyRoleId;
  setSynergyYourRole: (role: SynergyRoleId) => void;
  synergyPartnerRole: SynergyRoleId;
  setSynergyPartnerRole: (role: SynergyRoleId) => void;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  liveCounts: LiveCountsState;
  setLiveCounts: (counts: LiveCountsState) => void;
  activeSection: string;
  scrollToSection: (id: string) => void;
  labTab: "match" | "synergy";
  setLabTab: (tab: "match" | "synergy") => void;
  transferRoleToSynergy: (role: SimulatorRoleId) => void;
}

const LandingCoordinatorContext = createContext<LandingCoordinatorContextValue | null>(null);

const SIMULATOR_TO_SYNERGY: Record<SimulatorRoleId, { yours: SynergyRoleId; partner: SynergyRoleId }> = {
  tech: { yours: "dev", partner: "gtm" },
  ceo: { yours: "gtm", partner: "dev" },
  growth: { yours: "gtm", partner: "ai" },
  product: { yours: "design", partner: "dev" },
};

export function LandingCoordinatorProvider({
  children,
  initialCounts = { founders: 0, startups: 0, jobs: 0, community: 0 },
}: {
  children: React.ReactNode;
  initialCounts?: LiveCountsState;
}) {
  const [persona, setPersona] = useState<LandingPersonaId>("all");
  const [simulatorRole, setSimulatorRole] = useState<SimulatorRoleId>("tech");
  const [simulatorGoal, setSimulatorGoal] = useState<SimulatorGoalId>("Find Co-founder");
  const [simulatorStage, setSimulatorStage] = useState<SimulatorStageId | "all">("all");
  const [synergyYourRole, setSynergyYourRole] = useState<SynergyRoleId>("dev");
  const [synergyPartnerRole, setSynergyPartnerRole] = useState<SynergyRoleId>("gtm");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [liveCounts, setLiveCounts] = useState<LiveCountsState>(initialCounts);
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [labTab, setLabTab] = useState<"match" | "synergy">("match");

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
  }, []);

  const selectPersona = useCallback((next: LandingPersonaId) => {
    setPersona(next);
    const profile = LANDING_PERSONAS[next];
    setSimulatorRole(profile.defaultRole);
    setSimulatorGoal(profile.defaultGoal);
    const mapped = SIMULATOR_TO_SYNERGY[profile.defaultRole];
    setSynergyYourRole(mapped.yours);
    setSynergyPartnerRole(mapped.partner);
  }, []);

  const transferRoleToSynergy = useCallback(
    (role: SimulatorRoleId) => {
      const mapped = SIMULATOR_TO_SYNERGY[role];
      setSynergyYourRole(mapped.yours);
      setSynergyPartnerRole(mapped.partner);
      setLabTab("synergy");
      scrollToSection("match-engine");
    },
    [scrollToSection],
  );

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const elements = LANDING_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const value = useMemo<LandingCoordinatorContextValue>(
    () => ({
      persona,
      personaProfile: LANDING_PERSONAS[persona],
      selectPersona,
      simulatorRole,
      setSimulatorRole,
      simulatorGoal,
      setSimulatorGoal,
      simulatorStage,
      setSimulatorStage,
      synergyYourRole,
      setSynergyYourRole,
      synergyPartnerRole,
      setSynergyPartnerRole,
      currency,
      setCurrency,
      liveCounts,
      setLiveCounts,
      activeSection,
      scrollToSection,
      labTab,
      setLabTab,
      transferRoleToSynergy,
    }),
    [
      persona,
      selectPersona,
      simulatorRole,
      simulatorGoal,
      simulatorStage,
      synergyYourRole,
      synergyPartnerRole,
      currency,
      liveCounts,
      activeSection,
      scrollToSection,
      labTab,
      transferRoleToSynergy,
    ],
  );

  return (
    <LandingCoordinatorContext.Provider value={value}>
      {children}
    </LandingCoordinatorContext.Provider>
  );
}

export function useLandingCoordinator() {
  const ctx = useContext(LandingCoordinatorContext);
  if (!ctx) {
    throw new Error("useLandingCoordinator must be used within LandingCoordinatorProvider");
  }
  return ctx;
}

export function useOptionalLandingCoordinator() {
  return useContext(LandingCoordinatorContext);
}

const PERSONA_BUTTONS: { id: LandingPersonaId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "all", label: "All", icon: Compass },
  { id: "founder", label: "Founders", icon: Sparkles },
  { id: "builder", label: "Builders", icon: Layers },
  { id: "investor", label: "Investors", icon: Target },
];

export function LandingSectionNav() {
  const {
    persona,
    selectPersona,
    currency,
    setCurrency,
    activeSection,
    scrollToSection,
  } = useLandingCoordinator();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 340);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={cn(
        "sticky top-[62px] z-40 transition-all duration-300",
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-95 translate-y-0",
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-2">
        <nav
          aria-label="Landing page coordination bar"
          className="flex items-center justify-between gap-2 rounded-2xl border border-border/80 bg-background/85 px-3 py-2 shadow-lg backdrop-blur-xl overflow-x-auto hide-scrollbar"
        >
          {/* Persona Lens Switcher */}
          <div className="flex items-center gap-1 overflow-x-auto" role="group" aria-label="Select ecosystem lens">
            <span className="hidden sm:inline-flex items-center gap-1 px-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              <Users className="h-3 w-3 text-blue-500" /> Lens
            </span>
            {PERSONA_BUTTONS.map((btn) => {
              const Icon = btn.icon;
              const isActive = persona === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => selectPersona(btn.id)}
                  aria-pressed={isActive}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition-all whitespace-nowrap",
                    isActive
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-500/20"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {btn.label}
                </button>
              );
            })}
          </div>

          {/* Section Quick-Jump Rail */}
          <div className="hidden xl:flex items-center gap-0.5">
            {LANDING_SECTIONS.map((sec) => {
              const active = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap",
                    active
                      ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60",
                  )}
                >
                  {sec.label}
                </button>
              );
            })}
          </div>

          {/* Global Currency Toggle */}
          <div
            className="inline-flex items-center rounded-xl border border-border/70 bg-muted/40 p-0.5"
            role="group"
            aria-label="Compensation currency display"
          >
            {(["USD", "INR"] as const).map((code) => {
              const active = currency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-black transition-all",
                    active
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {code === "USD" ? <DollarSign className="h-2.5 w-2.5" /> : <IndianRupee className="h-2.5 w-2.5" />}
                  {code}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
