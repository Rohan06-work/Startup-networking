// Shared data and types for the pitch simulator (no "use server" — safe for client imports)

export interface ChatMessage {
  role: "vc" | "founder";
  content: string;
  agentId?: string;
  agentName?: string;
  agentAvatar?: string;
  agentRole?: string;
  sentiment?: "bullish" | "skeptical" | "bearish";
}

export interface SyndicateMember {
  id: string;
  name: string;
  role: string;
  focus: string;
  avatar: string;
  tone: string;
  bgClass: string;
}

export interface CompetitorCoordinate {
  name: string;
  x: number;
  y: number;
  description: string;
}

export const SYNDICATE_MEMBERS: SyndicateMember[] = [
  {
    id: "gp_elena",
    name: "Elena Rostova",
    role: "General Partner",
    focus: "PMF & Scaling",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
    tone: "Strategic, demanding, focuses on clear user acquisition channels and market size.",
    bgClass: "border-blue-500/25 bg-blue-500/10 text-blue-400"
  },
  {
    id: "finance_marcus",
    name: "Marcus Sterling",
    role: "Managing Director",
    focus: "Capital Efficiency",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80",
    tone: "Analytical, numbers-obsessed, tracks margins, runway, pricing model, and CAC/LTV.",
    bgClass: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
  },
  {
    id: "tech_evelyn",
    name: "Dr. Evelyn Thorne",
    role: "Technical Partner",
    focus: "Defensibility & Tech",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80",
    tone: "Academic, technically rigorous, questions database scaling, unique IP, and model dependencies.",
    bgClass: "border-purple-500/25 bg-purple-500/10 text-purple-400"
  },
  {
    id: "gtm_jared",
    name: "Jared Vance",
    role: "GTM Growth Partner",
    focus: "Distribution & Growth",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80",
    tone: "Energetic, sales-oriented, questions enterprise sales cycles, virality loops, and marketing.",
    bgClass: "border-pink-500/25 bg-pink-500/10 text-pink-400"
  },
  {
    id: "critic_silas",
    name: "Silas Vance",
    role: "Skeptical Investor",
    focus: "Risk & Blindspots",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
    tone: "Blunt, cynical, looks for fatal business model flaws, direct competitor threats, and execution traps.",
    bgClass: "border-amber-500/25 bg-amber-500/10 text-amber-400"
  }
];
