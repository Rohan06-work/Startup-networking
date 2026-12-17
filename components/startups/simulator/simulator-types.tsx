import { CheckCircle2, TrendingUp, AlertTriangle, ZapOff } from "lucide-react";

export const QUICK_REPLY_CHIPS: Record<string, string[]> = {
  pmf: [
    "We've spoken to 10+ customers...",
    "Our 30-day retention is 80%...",
    "Users previously used manual spreadsheets...",
    "Our onboarding activation rate is 65%...",
  ],
  finance: [
    "Our gross margin is 78% and approaching 85%...",
    "CAC is $340 with an 8-month payback period...",
    "Current MRR is $22K with 28% MoM growth...",
    "Our Net Revenue Retention (NRR) is 124%...",
  ],
  tech: [
    "Our proprietary data flywheel improves with every query...",
    "We own the core pipeline and maintain sub-15ms latency...",
    "Switching costs are high because we embed in their core ledger...",
    "Inference costs are only 6% of our subscription price...",
  ],
  gtm: [
    "Our primary outbound channel has a 14% demo booking rate...",
    "Sales cycle averages 28 days for mid-market deals...",
    "We use a product-led wedge with 22% self-serve expansion...",
    "Our internal champions are VP of Engineering personas...",
  ],
  risk: [
    "Incumbents are built horizontally; our workflow depth is 10x...",
    "We've stress-tested unit margins against a 50% API price hike...",
    "Regulatory review confirmed full SOC 2 & GDPR compliance...",
    "Co-founders have a 4-year vesting schedule with 1-year cliff...",
  ],
};

export const QUALITY_CONFIG = {
  excellent: {
    label: "Excellent",
    icon: CheckCircle2,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  },
  good: {
    label: "Good",
    icon: TrendingUp,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-500/10 border-blue-500/20",
  },
  weak: {
    label: "Weak",
    icon: AlertTriangle,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/20",
  },
  deflected: {
    label: "Deflected",
    icon: ZapOff,
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-500/10 border-rose-500/20",
  },
};

export function getLikelihoodLabel(score: number): { label: string; color: string } {
  if (score >= 75) return { label: "Strong Conviction", color: "text-emerald-500" };
  if (score >= 55) return { label: "Conditional Interest", color: "text-blue-500" };
  if (score >= 35) return { label: "Needs Harder Evidence", color: "text-amber-500" };
  return { label: "Significant Concerns", color: "text-rose-500" };
}

export function TypingDots() {
  return (
    <div className="flex items-center gap-1">
      <span className="h-1.5 w-1.5 bg-violet-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
      <span className="h-1.5 w-1.5 bg-violet-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
      <span className="h-1.5 w-1.5 bg-violet-500 rounded-full animate-bounce" />
    </div>
  );
}
