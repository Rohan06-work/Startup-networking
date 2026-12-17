import React from "react";
import { Compass, Cpu, Target, Briefcase, Code, Users, Shield } from "lucide-react";

export interface FeatureItem {
  id: string;
  category: "ai" | "matching" | "talent" | "bounties" | "community" | "analytics";
  title: string;
  desc: string;
  fullDesc: string;
  icon: React.ElementType;
  badge: string;
  badgeStyle: string;
  accentHover: string;
  accentBg: string;
  accentText: string;
  highlights: string[];
  metrics: string;
  demoType: "synergy" | "pitch" | "bounty" | "intro" | "badge" | "generic";
}

export const CATEGORIES = [
  { id: "all", label: "All Capabilities", icon: Compass },
  { id: "ai", label: "AI & Intelligence", icon: Cpu },
  { id: "matching", label: "Founder Matchmaking", icon: Target },
  { id: "talent", label: "Hiring & Talent", icon: Briefcase },
  { id: "bounties", label: "Build & Bounties", icon: Code },
  { id: "community", label: "Community & Events", icon: Users },
  { id: "analytics", label: "Security & Analytics", icon: Shield },
];

export { FEATURES } from "./features-items.data";
export { INTEGRATIONS, COMPARISON_ROWS, FAQS } from "./features-faq.data";
