"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Zap, Crown, Building2, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/helpers";
import { useOptionalLandingCoordinator } from "@/components/marketing/LandingCoordinator";

const plans = [
  {
    name: "Builder",
    planId: "builder",
    monthlyUsd: 0,
    annualUsd: 0,
    period: "forever",
    tagline: "Everything you need to get started",
    icon: Zap,
    color: "emerald",
    borderColor: "border-emerald-500/20",
    hoverBorderColor: "hover:border-emerald-500/40",
    iconBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
    shadowColor: "hover:shadow-[0_24px_50px_-30px_rgba(16,185,129,0.25)]",
    features: [
      "Startup & Builder discovery feed",
      "Proof-of-Work & velocity logs",
      "Apply to transparent equity roles",
      "Claim milestone bounties & earn XP",
      "Community channels access",
      "5 warm intro requests / month",
    ],
    cta: "Start for free",
    href: "/signup",
  },
  {
    name: "Founder",
    planId: "founder",
    monthlyUsd: 19,
    annualUsd: 15,
    period: "/mo",
    tagline: "For serious founders scaling fast",
    icon: Crown,
    color: "blue",
    borderColor: "border-blue-500/30",
    hoverBorderColor: "hover:border-blue-500/50",
    iconBg: "bg-blue-500/15 border-blue-500/30 text-blue-600 dark:text-blue-400",
    shadowColor: "shadow-[0_24px_60px_-20px_rgba(59,130,246,0.3)]",
    features: [
      "Everything in Builder",
      "Published Startup Profile + Runway Studio",
      "Unlimited Transparent Job Posts",
      "AI Pitch Coach & Synergy Matchmaker",
      "30-Day Co-Founder Trial Agreements",
      "Unlimited warm intro requests",
      "Account Visitor Analytics ('Who Viewed')",
    ],
    cta: "Start 14-day billing trial",
    href: "/signup?plan=founder",
  },
  {
    name: "Recruiter / Scale",
    planId: "recruiter",
    monthlyUsd: 79,
    annualUsd: 59,
    period: "/mo",
    tagline: "For venture studios & hiring teams",
    icon: Building2,
    color: "violet",
    borderColor: "border-violet-500/20",
    hoverBorderColor: "hover:border-violet-500/40",
    iconBg: "bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400",
    shadowColor: "hover:shadow-[0_24px_50px_-30px_rgba(139,92,246,0.25)]",
    features: [
      "Everything in Founder Tier",
      "AI Resume & Candidate Match Radar",
      "Multi-Seat Hiring Pipeline (5 seats)",
      "Priority Job Placement Boost",
      "Outreach Automation & Deal Memo Export",
      "Dedicated Talent Partner Support",
    ],
    cta: "Explore Scale Plan",
    href: "/pricing",
  },
] as const;

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export function PricingTeaser() {
  const coordinator = useOptionalLandingCoordinator();
  const [annual, setAnnual] = useState(true);
  const currency = coordinator?.currency ?? "USD";
  const setCurrency = coordinator?.setCurrency;
  const recommendedPlan = coordinator?.personaProfile.recommendedPlan ?? "Founder";

  const formatPlanPrice = (monthlyUsd: number, annualUsd: number) => {
    const activeUsd = annual ? annualUsd : monthlyUsd;
    if (activeUsd === 0) return "Free";
    if (currency === "INR") {
      return `₹${(activeUsd * 83).toLocaleString("en-IN")}`;
    }
    return `$${activeUsd}`;
  };

  return (
    <section
      id="pricing"
      className="relative py-24 overflow-hidden scroll-mt-24"
      aria-labelledby="pricing-heading"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-50/40 to-transparent dark:via-blue-950/15 pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-400/20 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3.5 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-widest">
            <Sparkles className="h-3.5 w-3.5" />
            Transparent Pricing
          </span>
          <h2
            id="pricing-heading"
            className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl leading-tight"
          >
            Start free. Scale when ready.
          </h2>
          <p className="mt-4 text-sm text-muted-foreground font-semibold max-w-xl mx-auto leading-relaxed">
            No hidden fees. No agency commissions. Switch billing cadence or currency anytime.
          </p>

          {/* Coordinated Billing + Currency Controls */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center rounded-full border border-border/80 bg-card/80 p-1 shadow-sm">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                aria-pressed={!annual}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-bold transition-colors",
                  !annual ? "bg-blue-600 text-white" : "text-muted-foreground hover:text-foreground",
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                aria-pressed={annual}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors",
                  annual ? "bg-blue-600 text-white" : "text-muted-foreground hover:text-foreground",
                )}
              >
                Annual
                <span className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-black",
                  annual ? "bg-white/20 text-white" : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                )}>
                  -20%
                </span>
              </button>
            </div>

            {setCurrency && (
              <div className="inline-flex items-center rounded-full border border-border/80 bg-card/80 p-1 shadow-sm">
                {(["USD", "INR"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    aria-pressed={currency === code}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
                      currency === code
                        ? "bg-slate-900 text-white dark:bg-white dark:text-zinc-950"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {code === "USD" ? "USD ($)" : "INR (₹)"}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid gap-6 md:grid-cols-3 items-start"
        >
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isRecommended = recommendedPlan === plan.name;
            return (
              <motion.div
                key={plan.name}
                variants={cardVariants}
                className={cn(
                  "relative rounded-[2.2rem] border p-8 transition-all duration-300 group",
                  plan.borderColor,
                  plan.hoverBorderColor,
                  plan.shadowColor,
                  isRecommended
                    ? "bg-card/95 ring-2 ring-blue-500/35 shadow-[0_24px_60px_-20px_rgba(59,130,246,0.3)]"
                    : "bg-card/75 hover:-translate-y-1",
                )}
              >
                {isRecommended && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 text-xs font-black text-white shadow-lg shadow-blue-500/30 whitespace-nowrap">
                      <Crown className="h-3 w-3" />
                      {coordinator?.persona && coordinator.persona !== "all"
                        ? `Best for ${coordinator.personaProfile.shortLabel}s`
                        : "Most Popular"}
                    </span>
                  </div>
                )}

                {isRecommended && (
                  <div className="absolute inset-0 rounded-[2.2rem] bg-gradient-to-br from-blue-500/[0.05] to-violet-500/[0.03] pointer-events-none" />
                )}

                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl border shadow-sm", plan.iconBg)}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-black text-foreground">{plan.name}</p>
                      <p className="text-xs text-muted-foreground font-medium">{plan.tagline}</p>
                    </div>
                  </div>

                  <div className="mb-8">
                    <span className="text-4xl font-black text-foreground">
                      {formatPlanPrice(plan.monthlyUsd, plan.annualUsd)}
                    </span>
                    <span className="text-sm text-muted-foreground font-semibold ml-1">{plan.period}</span>
                  </div>

                  <Link href={plan.href} className="block mb-8">
                    <Button
                      variant={isRecommended ? "gradient" : "outline"}
                      className={cn(
                        "w-full rounded-xl font-bold group/btn",
                        isRecommended ? "shadow-lg shadow-blue-500/20" : "border-border/80",
                      )}
                    >
                      {plan.cta}
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                  </Link>

                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <CheckCircle2
                          className={cn(
                            "h-4 w-4 mt-0.5 shrink-0",
                            plan.color === "emerald" && "text-emerald-500",
                            plan.color === "blue" && "text-blue-500",
                            plan.color === "violet" && "text-violet-500",
                          )}
                        />
                        <span className="text-xs font-semibold text-muted-foreground leading-relaxed">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        <p className="mt-10 text-center text-xs text-muted-foreground font-semibold">
          All paid plans include a 14-day money-back guarantee. No credit card required for Builder plan.{" "}
          <Link href="/pricing" className="text-blue-600 dark:text-blue-400 hover:underline font-bold">
            See full ROI calculator &amp; comparison &rarr;
          </Link>
        </p>
      </div>
    </section>
  );
}
