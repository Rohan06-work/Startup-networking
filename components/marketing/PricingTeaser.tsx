"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Zap, Crown, Building2, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/helpers";

const plans = [
  {
    name: "Builder",
    price: "Free",
    period: "forever",
    tagline: "Everything you need to get started",
    icon: Zap,
    color: "emerald",
    borderColor: "border-emerald-500/20",
    hoverBorderColor: "hover:border-emerald-500/40",
    iconBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
    shadowColor: "hover:shadow-[0_24px_50px_-30px_rgba(16,185,129,0.25)]",
    badgeBg: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    features: [
      "Founder profile & velocity logs",
      "Startup launchpad listing",
      "Browse all job postings",
      "Community forum access",
      "Basic ecosystem map",
      "5 warm intro requests/month",
    ],
    cta: "Start for free",
    href: "/signup",
    highlighted: false,
  },
  {
    name: "Operator",
    price: "$19",
    period: "/month",
    tagline: "For serious founders scaling fast",
    icon: Crown,
    color: "blue",
    borderColor: "border-blue-500/30",
    hoverBorderColor: "hover:border-blue-500/50",
    iconBg: "bg-blue-500/15 border-blue-500/30 text-blue-600 dark:text-blue-400",
    shadowColor: "shadow-[0_24px_60px_-20px_rgba(59,130,246,0.3)]",
    badgeBg: "bg-blue-600 text-white border-blue-600",
    features: [
      "Everything in Builder",
      "AI Synergy Engine — unlimited matches",
      "Priority investor discovery",
      "Advanced velocity analytics",
      "Unlimited warm intro requests",
      "Featured launchpad placement",
      "Weekly ecosystem digest feature",
    ],
    cta: "Start 14-day trial",
    href: "/signup?plan=operator",
    highlighted: true,
  },
  {
    name: "Studio",
    price: "$79",
    period: "/month",
    tagline: "For venture studios & accelerators",
    icon: Building2,
    color: "violet",
    borderColor: "border-violet-500/20",
    hoverBorderColor: "hover:border-violet-500/40",
    iconBg: "bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400",
    shadowColor: "hover:shadow-[0_24px_50px_-30px_rgba(139,92,246,0.25)]",
    badgeBg: "bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/20",
    features: [
      "Everything in Operator",
      "Up to 25 portfolio company profiles",
      "Custom portfolio dashboard",
      "Bulk talent pipeline tools",
      "White-label intro system",
      "Dedicated account manager",
      "Custom analytics exports",
    ],
    cta: "Talk to us",
    href: "/contact",
    highlighted: false,
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export function PricingTeaser() {
  return (
    <section className="relative py-24 overflow-hidden" aria-labelledby="pricing-heading">
      {/* Section ambient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-50/40 to-transparent dark:via-blue-950/15 pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-400/20 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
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
            No hidden fees. No enterprise lock-in. Cancel anytime.
            Early-access pricing locked for the first 500 members.
          </p>
        </div>

        {/* Pricing cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid gap-6 md:grid-cols-3 items-start"
        >
          {plans.map((plan) => {
            const Icon = plan.icon;
            return (
              <motion.div
                key={plan.name}
                variants={cardVariants}
                className={cn(
                  "relative rounded-[2.2rem] border p-8 transition-all duration-300 group",
                  plan.borderColor,
                  plan.hoverBorderColor,
                  plan.shadowColor,
                  plan.highlighted
                    ? "bg-card/95 ring-1 ring-blue-500/20 shadow-[0_24px_60px_-20px_rgba(59,130,246,0.3)]"
                    : "bg-card/75 hover:-translate-y-1"
                )}
              >
                {/* Most popular badge */}
                {plan.highlighted && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 text-xs font-black text-white shadow-lg shadow-blue-500/30">
                      <Crown className="h-3 w-3" />
                      Most Popular
                    </span>
                  </div>
                )}

                {/* Inner glow for highlighted card */}
                {plan.highlighted && (
                  <div className="absolute inset-0 rounded-[2.2rem] bg-gradient-to-br from-blue-500/[0.05] to-violet-500/[0.03] pointer-events-none" />
                )}

                <div className="relative z-10">
                  {/* Icon + name */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl border shadow-sm", plan.iconBg)}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-black text-foreground">{plan.name}</p>
                      <p className="text-xs text-muted-foreground font-medium">{plan.tagline}</p>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mb-8">
                    <span className="text-4xl font-black text-foreground">{plan.price}</span>
                    <span className="text-sm text-muted-foreground font-semibold ml-1">{plan.period}</span>
                  </div>

                  {/* CTA button */}
                  <Link href={plan.href} className="block mb-8">
                    <Button
                      variant={plan.highlighted ? "gradient" : "outline"}
                      className={cn(
                        "w-full rounded-xl font-bold group/btn",
                        plan.highlighted
                          ? "shadow-lg shadow-blue-500/20"
                          : "border-border/80"
                      )}
                    >
                      {plan.cta}
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                  </Link>

                  {/* Features */}
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <CheckCircle2 className={cn(
                          "h-4 w-4 mt-0.5 shrink-0",
                          plan.color === "emerald" && "text-emerald-500",
                          plan.color === "blue" && "text-blue-500",
                          plan.color === "violet" && "text-violet-500",
                        )} />
                        <span className="text-xs font-semibold text-muted-foreground leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom note */}
        <p className="mt-10 text-center text-xs text-muted-foreground font-semibold">
          All plans include a 14-day money-back guarantee. No credit card required for Builder plan.{" "}
          <Link href="/pricing" className="text-blue-600 dark:text-blue-400 hover:underline font-bold">
            See full feature comparison →
          </Link>
        </p>
      </div>
    </section>
  );
}
