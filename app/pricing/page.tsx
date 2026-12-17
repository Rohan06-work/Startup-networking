"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check, Zap, Rocket, Building, ShieldCheck, Users,
  Star, TrendingUp, ArrowRight, Sparkles, Clock, X,
  Calculator, DollarSign, HelpCircle, ChevronDown, CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { companyContact } from "@/lib/site-contact";
import { cn } from "@/lib/utils/helpers";

// ─── Platform Guarantees (Zero synthetic claims) ─────────────────────────────
const STATS = [
  { value: "0%", label: "Recruiting Agency Cut", icon: Users },
  { value: "100%", label: "Salary & Equity Upfront", icon: TrendingUp },
  { value: "14-Day", label: "Money-Back Guarantee", icon: Star },
  { value: "1-Click", label: "Cancel or Switch Anytime", icon: Clock },
];

// ─── Plans data ───────────────────────────────────────────────────────────────
const PLANS = [
  {
    name: "Builder",
    planId: "builder",
    monthlyPrice: 0,
    annualPrice: 0,
    period: "forever free",
    description: "Explore the ecosystem, build proof-of-work, and connect with peers.",
    icon: Rocket,
    accentColor: "from-slate-500 to-slate-700",
    glowColor: "rgba(100,116,139,0.15)",
    badgeText: null,
    badgeBg: null,
    cardBg: "bg-white dark:bg-zinc-900 shadow-sm",
    cardBorder: "border-slate-200/80 dark:border-zinc-800",
    buttonStyle: "bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-white rounded-full font-bold",
    features: [
      { text: "Startup & Builder discovery feed", hot: false },
      { text: "Direct messaging (5/day limit)", hot: false },
      { text: "Apply to transparent jobs", hot: false },
      { text: "Profile verification & badges", hot: false },
      { text: "Proof-of-Work portfolio showcase", hot: false },
      { text: "Community channels access", hot: false },
    ],
    highlight: false,
    savings: null,
  },
  {
    name: "Founder",
    planId: "founder",
    monthlyPrice: 19,
    annualPrice: 15,
    period: "/mo",
    description: "Launch your startup, post open roles, and run 30-day cofounder trials.",
    icon: Zap,
    accentColor: "from-blue-600 to-indigo-600",
    glowColor: "rgba(37,99,235,0.2)",
    badgeText: "⚡ Most Popular",
    badgeBg: "bg-blue-600",
    cardBg: "bg-blue-50/50 dark:bg-blue-950/20 shadow-xl shadow-blue-500/10",
    cardBorder: "border-2 border-blue-600 dark:border-blue-500",
    buttonStyle: "bg-blue-600 hover:bg-blue-700 text-white rounded-full font-bold shadow-md shadow-blue-500/25 active:scale-95",
    features: [
      { text: "1 Published Startup Profile", hot: false },
      { text: "Unlimited Transparent Job Posts", hot: true },
      { text: "AI Job Description Auto-Fill Parser", hot: true },
      { text: "30-Day Cofounder Trial Agreements", hot: true },
      { text: "Candidate Sourcing & Review CRM", hot: false },
      { text: "Account Visitor Analytics ('Who Viewed')", hot: true },
      { text: "Unlimited Direct Messaging", hot: false },
      { text: "Priority Feed Placement", hot: false },
    ],
    highlight: true,
    savings: "Save $48/yr",
  },
  {
    name: "Recruiter / Scale",
    planId: "recruiter",
    monthlyPrice: 79,
    annualPrice: 59,
    period: "/mo",
    description: "Multi-seat sourcing engine for scaling venture-backed startups.",
    icon: Building,
    accentColor: "from-indigo-600 to-purple-600",
    glowColor: "rgba(99,102,241,0.2)",
    badgeText: "🏆 Growth & Enterprise",
    badgeBg: "bg-indigo-600",
    cardBg: "bg-white dark:bg-zinc-900 shadow-sm",
    cardBorder: "border-slate-200/80 dark:border-zinc-800",
    buttonStyle: "bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-bold shadow-md shadow-indigo-500/25 active:scale-95",
    features: [
      { text: "Everything in Founder Tier", hot: false },
      { text: "AI Resume & Candidate Match Radar", hot: true },
      { text: "Multi-Seat Hiring Pipeline (5 seats)", hot: true },
      { text: "Priority Job Placement Boost", hot: true },
      { text: "Outreach Automation & Email Export", hot: false },
      { text: "Dedicated Talent Partner Support", hot: false },
      { text: "Custom Branding & White-Labeling", hot: false },
    ],
    highlight: false,
    savings: "Save $240/yr",
  },
];

// ─── Pricing Tiers ────────────────────────────────────────────────────────────

export default function PricingPage() {
  const [annual, setAnnual] = useState(true);
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");
  const [hiresPlanned, setHiresPlanned] = useState(2);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const fxRate = currency === "INR" ? 83 : 1;
  const currencySymbol = currency === "INR" ? "₹" : "$";

  // Calculate traditional agency cost vs StartupSync
  const agencyCostPerHire = 12000 * fxRate;
  const totalAgencyCost = hiresPlanned * agencyCostPerHire;
  const startupSyncCost = (annual ? 15 * 12 : 19 * 12) * fxRate;
  const netSavings = Math.max(0, totalAgencyCost - startupSyncCost);

  return (
    <div className="relative flex min-h-screen flex-col bg-slate-50/50 dark:bg-zinc-950 text-slate-900 dark:text-white overflow-hidden font-sans">
      <Navbar />

      <main className="flex-1 pt-28 pb-24 relative z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* ── Header ───────────────────────────────────────────────────── */}
          <div className="text-center max-w-4xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-black text-blue-700 dark:text-blue-400 mb-6 shadow-sm">
              <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              14-Day Money-Back Guarantee · No Contracts · Cancel Anytime
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight mb-6 leading-[1.08] text-slate-900 dark:text-white">
              <span>Simple, transparent pricing for </span>
              <span className="text-blue-600 dark:text-blue-500">
                ambitious builders
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 dark:text-zinc-400 leading-relaxed max-w-2xl mx-auto mb-10 font-semibold">
              Built for <span className="font-bold text-slate-900 dark:text-white">founders, builders, and hiring teams</span> matching technical talent, launching ventures, and hiring without agency overhead.
            </p>

            {/* ── Controls Row: Currency + Annual Toggle ─────────────────────── */}
            <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
              {/* Annual toggle */}
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1.5 shadow-sm">
                <button
                  type="button"
                  onClick={() => setAnnual(false)}
                  className={cn(
                    "rounded-full px-5 py-2 text-xs font-bold transition-all",
                    !annual
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
                      : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-foreground"
                  )}
                >
                  Monthly Billing
                </button>
                <button
                  type="button"
                  onClick={() => setAnnual(true)}
                  className={cn(
                    "rounded-full px-5 py-2 text-xs font-bold transition-all flex items-center gap-2",
                    annual
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
                      : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-foreground"
                  )}
                >
                  Annual Billing
                  <span className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-black",
                    annual ? "bg-white/20 text-white" : "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                  )}>
                    20% OFF
                  </span>
                </button>
              </div>

              {/* Currency Selector */}
              <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1.5 shadow-sm">
                <button
                  type="button"
                  onClick={() => setCurrency("USD")}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-bold transition-all",
                    currency === "USD" ? "bg-muted/60 dark:bg-slate-900 text-foreground dark:bg-white dark:text-slate-900" : "text-slate-600 dark:text-zinc-400"
                  )}
                >
                  USD ($)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency("INR")}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-bold transition-all",
                    currency === "INR" ? "bg-muted/60 dark:bg-slate-900 text-foreground dark:bg-white dark:text-slate-900" : "text-slate-600 dark:text-zinc-400"
                  )}
                >
                  INR (₹)
                </button>
              </div>
            </div>
          </div>

          {/* ── Stats Bar ─────────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 max-w-4xl mx-auto mb-16">
            {STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} className="flex flex-col items-center gap-1 rounded-2xl border border-slate-200/50 dark:border-white/10 bg-white dark:bg-card/40 px-4 py-4 text-center backdrop-blur-xl shadow-sm">
                <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400 mb-1" />
                <span className="text-2xl font-black text-slate-900 dark:text-white">{value}</span>
                <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium">{label}</span>
              </div>
            ))}
          </div>

          {/* ── Pricing Cards Grid ────────────────────────────────────────── */}
          <div className="grid lg:grid-cols-3 gap-6 mb-20 items-stretch">
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              const basePrice = annual ? plan.annualPrice : plan.monthlyPrice;
              const convertedPrice = Math.round(basePrice * fxRate);
              const isFree = basePrice === 0;

              return (
                <div key={plan.name} className={`flex flex-col relative ${plan.highlight ? "lg:-mt-4 lg:mb-[-16px]" : ""}`}>
                  {/* Badge */}
                  {plan.badgeText && (
                    <div className="absolute -top-4 inset-x-0 flex justify-center z-20">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-5 py-1.5 text-xs font-black text-white shadow-xl ring-2 ring-white/20 ${plan.badgeBg}`}>
                        {plan.badgeText}
                      </span>
                    </div>
                  )}

                  <div
                    className={cn(
                      "relative rounded-[2.5rem] border p-8 flex flex-col justify-between flex-1 transition-all duration-500 group overflow-hidden",
                      plan.cardBg,
                      plan.cardBorder,
                      plan.highlight ? "shadow-2xl shadow-blue-500/20" : "hover:border-slate-300 dark:hover:border-zinc-700"
                    )}
                  >
                    {/* Ambient Glow */}
                    <div
                      className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{ background: `radial-gradient(circle at 50% 0%, ${plan.glowColor}, transparent 70%)` }}
                    />

                    <div>
                      {/* Icon + Name */}
                      <div className="relative z-10 mb-6">
                        <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${plan.accentColor} text-white shadow-md mb-4`}>
                          <Icon className="h-6 w-6" />
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-1">{plan.name}</h3>
                        <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed font-medium">{plan.description}</p>
                      </div>

                      {/* Price */}
                      <div className="relative z-10 mb-6">
                        <div className="flex items-end gap-2">
                          <span className="text-5xl font-black leading-none text-slate-900 dark:text-white">
                            {isFree ? "Free" : `${currencySymbol}${convertedPrice.toLocaleString()}`}
                          </span>
                          {!isFree && (
                            <div className="pb-1">
                              <div className="text-slate-500 dark:text-zinc-400 text-xs font-bold">{plan.period}</div>
                              {annual && (
                                <div className="text-[10px] text-muted-foreground dark:text-zinc-500 line-through">
                                  {currencySymbol}{Math.round(plan.monthlyPrice * fxRate)}/mo
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        {annual && plan.savings && (
                          <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <Sparkles className="h-3 w-3" />
                            {plan.savings} with annual billing
                          </div>
                        )}
                      </div>

                      {/* Divider */}
                      <div className="relative z-10 h-px bg-slate-200/80 dark:bg-zinc-800 mb-6" />

                      {/* Features */}
                      <ul className="relative z-10 space-y-3 mb-8">
                        {plan.features.map((f) => (
                          <li key={f.text} className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-zinc-300 font-semibold">
                            <div className={cn(
                              "h-4 w-4 rounded-full flex items-center justify-center shrink-0",
                              plan.highlight ? "bg-blue-500/20 text-blue-600 dark:text-blue-400" : "bg-slate-200/80 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                            )}>
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            </div>
                            <span className="flex-1">{f.text}</span>
                            {f.hot && (
                              <span className="rounded-full bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 text-[9px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-wide shrink-0">
                                HOT
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* CTA Button */}
                    <div className="relative z-10">
                      <Link href={`/checkout?plan=${plan.planId}&interval=${annual ? "annual" : "monthly"}`} className="block">
                        <Button className={cn("w-full h-12 rounded-2xl text-sm font-black transition-all group/btn", plan.buttonStyle)}>
                          <span className="flex items-center justify-center gap-2">
                            {isFree ? "Get Started Free" : `Subscribe to ${plan.name}`}
                            <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                          </span>
                        </Button>
                      </Link>

                      {!isFree && (
                        <p className="text-center text-[10px] text-zinc-500 mt-2.5 font-medium">
                          14-day free billing trial · 14-day money-back guarantee · Cancel anytime
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Interactive ROI Calculator ─────────────────────────────────── */}
          <div className="mb-20 rounded-[2.5rem] border border-indigo-500/30 bg-gradient-to-br from-indigo-50/40 via-white/60 to-purple-50/30 dark:from-indigo-950/40 dark:via-zinc-900/60 dark:to-purple-950/30 p-8 sm:p-10 backdrop-blur-2xl relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />

            <div className="grid lg:grid-cols-12 gap-8 items-center relative z-10 text-left">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-extrabold uppercase tracking-wider">
                  <Calculator className="h-3.5 w-3.5" /> ROI Calculator
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                  Estimate Your Hiring & Matching Cost Savings
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed font-semibold">
                  Traditional headhunters charge 15-20% of annual salary (~$12,000 per hire). See how much StartupSync saves your startup each year.
                </p>

                <div className="pt-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-2">
                    How many team hires / cofounders do you plan to make this year? ({hiresPlanned} hires)
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={hiresPlanned}
                    onChange={(e) => setHiresPlanned(Number(e.target.value))}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-bold text-slate-500 dark:text-zinc-500 mt-1">
                    <span>1 Hire</span>
                    <span>5 Hires</span>
                    <span>10 Hires</span>
                  </div>
                </div>
              </div>

              {/* Result card */}
              <div className="lg:col-span-5 rounded-2xl border border-indigo-500/30 bg-white/80 dark:bg-background/80 p-6 text-center shadow-xl space-y-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-zinc-400">Estimated Annual Net Savings</p>
                <div className="text-4xl sm:text-5xl font-black text-emerald-600 dark:text-emerald-400">
                  {currencySymbol}{netSavings.toLocaleString()}
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400 font-semibold leading-normal">
                  Traditional Agency: <span className="line-through text-red-500 dark:text-red-400 font-bold">{currencySymbol}{totalAgencyCost.toLocaleString()}</span>
                  <br />
                  StartupSync Plan: <span className="text-emerald-600 dark:text-emerald-400 font-bold">{currencySymbol}{startupSyncCost.toLocaleString()}</span>
                </p>
                <Link href="/checkout?plan=founder" className="block pt-2">
                  <Button className="w-full h-11 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs shadow-md">
                    Start Saving Now &rarr;
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* ── Feature Comparison Matrix ───────────────────────────────────── */}
          <div className="mb-20">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Detailed Feature Matrix</h2>
              <p className="text-xs text-slate-600 dark:text-zinc-400 font-semibold">Compare exact features across all membership tiers.</p>
            </div>

            <div className="rounded-[2.5rem] border border-slate-200 dark:border-white/10 bg-white/40 dark:bg-card/40 backdrop-blur-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Feature Comparison Matrix">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-background/80">
                      <th className="p-5 font-bold text-xs text-slate-500 dark:text-zinc-400 uppercase tracking-widest w-2/5">Feature / Capability</th>
                      <th className="p-5 font-black text-center w-1/5 text-xs text-slate-700 dark:text-zinc-300">Builder</th>
                      <th className="p-5 font-black text-center w-1/5 text-xs text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/5">Founder</th>
                      <th className="p-5 font-black text-center w-1/5 text-xs text-purple-600 dark:text-purple-400">Recruiter</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-xs">
                    {[
                      { name: "Startup & Builder Discovery", builder: "Full Access", founder: "Full Access", recruiter: "Full Access" },
                      { name: "Direct Messaging", builder: "5 DMs / day", founder: "Unlimited", recruiter: "Unlimited" },
                      { name: "Transparent Job Applications", builder: <Check className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" />, founder: <Check className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" />, recruiter: <Check className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" /> },
                      { name: "Publish Startup Profiles", builder: <X className="h-4 w-4 mx-auto text-zinc-600" />, founder: "1 Startup", recruiter: "Unlimited Startups" },
                      { name: "Publish Transparent Job Listings", builder: <X className="h-4 w-4 mx-auto text-zinc-600" />, founder: "Unlimited Jobs", recruiter: "Unlimited Jobs" },
                      { name: "AI Job Description Auto-Fill Parser", builder: <X className="h-4 w-4 mx-auto text-zinc-600" />, founder: <Check className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" />, recruiter: <Check className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" /> },
                      { name: "30-Day Cofounder Trial Agreements", builder: <X className="h-4 w-4 mx-auto text-zinc-600" />, founder: <Check className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" />, recruiter: <Check className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" /> },
                      { name: "Account Visitor Analytics ('Who Viewed')", builder: <X className="h-4 w-4 mx-auto text-zinc-600" />, founder: <Check className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" />, recruiter: <Check className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" /> },
                      { name: "AI Resume & Candidate Match Radar", builder: <X className="h-4 w-4 mx-auto text-zinc-600" />, founder: <X className="h-4 w-4 mx-auto text-zinc-600" />, recruiter: <Check className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" /> },
                      { name: "Multi-Seat Team Sourcing (5 seats)", builder: <X className="h-4 w-4 mx-auto text-zinc-600" />, founder: <X className="h-4 w-4 mx-auto text-zinc-600" />, recruiter: <Check className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" /> },
                      { name: "Priority Job Placement Boost", builder: <X className="h-4 w-4 mx-auto text-zinc-600" />, founder: <X className="h-4 w-4 mx-auto text-zinc-600" />, recruiter: <Check className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" /> },
                    ].map((row, i) => (
                      <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                        <td className="p-5 font-bold text-slate-800 dark:text-zinc-200">{row.name}</td>
                        <td className="p-5 text-center font-semibold text-slate-500 dark:text-zinc-400">{row.builder}</td>
                        <td className="p-5 text-center font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50/50 dark:bg-indigo-500/[0.02]">{row.founder}</td>
                        <td className="p-5 text-center font-bold text-purple-700 dark:text-purple-300">{row.recruiter}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* ── High-Trust Platform Guarantees ─────────────────────── */}
          <div className="mb-20 rounded-3xl border border-slate-200/80 dark:border-zinc-800 bg-card p-8 sm:p-10 shadow-sm text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-4 border border-emerald-200/50">
              <ShieldCheck className="h-4 w-4" />
              Transparent & Risk-Free
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              14-Day Full Satisfaction Guarantee
            </h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
              If StartupSync doesn't help you discover qualified co-founders or source top-tier engineering talent within 14 days, contact our team for an immediate 100% refund. No friction.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-bold text-slate-700 dark:text-zinc-300">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>Cancel anytime in 1 click</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>Instant automated proration</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>Direct email support</span>
              </div>
            </div>
          </div>

          {/* ── FAQ Section ─────────────────────────────────────────────────── */}
          <div className="max-w-4xl mx-auto mb-16 text-left">
            <h2 className="text-3xl font-black text-center text-slate-900 dark:text-white mb-8">
              Frequently Asked Questions
            </h2>

            <div className="space-y-3">
              {[
                { q: "Can I change or cancel my plan anytime?", a: "Yes! You can upgrade, downgrade, or cancel your subscription anytime from your Account Settings with instant proration." },
                { q: "How does the 14-day money-back guarantee work?", a: "If you're not satisfied within 14 days of subscribing, simply email support and we will issue a 100% full refund immediately." },
                { q: "What is the AI Job Description Auto-Fill Parser?", a: "It's an integrated AI assistant that reads raw job specs or notes and populates your role title, salary/equity ranges, tech stack, and responsibilities automatically." },
                { q: "What is the 30-Day Cofounder Trial Agreement?", a: "It's a structured contract generator that allows prospective cofounders to establish a 30-day milestone trial before committing equity." },
                { q: "Do you offer custom plans for incubator & accelerator cohorts?", a: `Yes! For YC, Antler, and university incubators, we offer batch discounts. Reach out to ${companyContact.email}.` },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-card/40 backdrop-blur-xl overflow-hidden transition-all shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-5 text-left font-bold text-sm text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={cn("h-4 w-4 text-slate-500 dark:text-zinc-400 transition-transform duration-200", openFaq === idx && "rotate-180")} />
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 pb-5 text-xs text-slate-600 dark:text-zinc-400 leading-relaxed font-medium border-t border-slate-200 dark:border-white/5 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
      <Footer />
    </div>
  );
}
