"use client";

import { useState } from "react";
// Metadata is exported from app/pricing/layout.tsx
import Link from "next/link";
import {
  Check, Zap, Rocket, Building, ShieldCheck, Users,
  Star, TrendingUp, ArrowRight, Sparkles, Clock, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

// ─── Social proof ticker ──────────────────────────────────────────────────────
const SOCIAL_PROOF = [
  { name: "Arjun M.", role: "Founder @ PayFlow", avatar: "AM", text: "Went from 0 to 3 hires in 2 weeks." },
  { name: "Priya S.", role: "CTO @ NexaAI", avatar: "PS", text: "Best networking platform for builders." },
  { name: "Rahul K.", role: "Recruiter @ ScaleUp", avatar: "RK", text: "Found our entire engineering team here." },
];

// ─── Plans data ───────────────────────────────────────────────────────────────
const PLANS = [
  {
    name: "Builder",
    planId: "builder",
    monthlyPrice: 0,
    annualPrice: 0,
    period: "forever free",
    description: "Explore the ecosystem. No credit card needed.",
    icon: Rocket,
    accentColor: "from-slate-500 to-slate-600",
    glowColor: "rgba(100,116,139,0.15)",
    badgeText: null,
    badgeBg: null,
    cardBg: "bg-card/60 dark:bg-white/[0.02]",
    cardBorder: "border-border/70 dark:border-white/8",
    buttonStyle: "bg-slate-800 hover:bg-slate-700 dark:bg-white/10 dark:hover:bg-white/20 text-white border-0",
    features: [
      { text: "Startup discovery feed", hot: false },
      { text: "Direct messaging (5/day)", hot: false },
      { text: "Apply to any job", hot: false },
      { text: "Profile verification badge", hot: false },
      { text: "Portfolio showcase", hot: false },
    ],
    highlight: false,
    savings: null,
  },
  {
    name: "Founder",
    planId: "founder",
    monthlyPrice: 49,
    annualPrice: 39,
    period: "/mo",
    description: "Launch your startup and build your dream team.",
    icon: Zap,
    accentColor: "from-blue-500 to-indigo-600",
    glowColor: "rgba(99,102,241,0.3)",
    badgeText: "⚡ Most Popular",
    badgeBg: "bg-gradient-to-r from-blue-600 to-indigo-600",
    cardBg: "bg-gradient-to-br from-blue-600/10 via-indigo-600/5 to-transparent dark:from-blue-500/15 dark:via-indigo-500/8",
    cardBorder: "border-blue-500/40 dark:border-blue-400/30",
    buttonStyle: "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-xl shadow-blue-500/30",
    features: [
      { text: "1 Startup profile (public)", hot: false },
      { text: "Unlimited job posts", hot: true },
      { text: "Candidate management CRM", hot: false },
      { text: "Build-in-public tools", hot: true },
      { text: "Founder networking hub", hot: false },
      { text: "Analytics dashboard", hot: false },
    ],
    highlight: true,
    savings: "Save $120/yr",
  },
  {
    name: "Recruiter",
    planId: "recruiter",
    monthlyPrice: 199,
    annualPrice: 159,
    period: "/mo",
    description: "Scale hiring for established startups.",
    icon: Building,
    accentColor: "from-violet-500 to-purple-600",
    glowColor: "rgba(139,92,246,0.2)",
    badgeText: "🏆 Enterprise",
    badgeBg: "bg-gradient-to-r from-violet-600 to-purple-600",
    cardBg: "bg-card/60 dark:bg-white/[0.02]",
    cardBorder: "border-violet-500/30 dark:border-violet-400/20",
    buttonStyle: "bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-xl shadow-violet-500/25",
    features: [
      { text: "Everything in Founder", hot: false },
      { text: "Advanced AI candidate matching", hot: true },
      { text: "Priority job placement boost", hot: true },
      { text: "Multi-seat team collaborations", hot: false },
      { text: "Full API access", hot: false },
      { text: "Custom branding & white-label", hot: false },
    ],
    highlight: false,
    savings: "Save $480/yr",
  },
];

// ─── Stats bar ────────────────────────────────────────────────────────────────
const STATS = [
  { value: "12,000+", label: "Founders & Builders", icon: Users },
  { value: "3,400+", label: "Jobs Posted", icon: TrendingUp },
  { value: "4.9 / 5", label: "Avg. Rating", icon: Star },
  { value: "48 hrs", label: "Avg. Time to First Match", icon: Clock },
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="relative flex min-h-screen flex-col bg-background overflow-hidden">

      {/* ── Ambient background ──────────────────────────────────────────── */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 left-0 right-0 h-[700px] bg-gradient-to-b from-indigo-50/80 via-blue-50/30 to-transparent dark:from-indigo-950/30 dark:via-blue-950/10 dark:to-transparent" />
        <div className="absolute -top-40 -left-40 h-[700px] w-[700px] rounded-full bg-blue-400/10 blur-[140px] dark:bg-blue-500/10" />
        <div className="absolute top-60 -right-40 h-[600px] w-[600px] rounded-full bg-violet-400/10 blur-[140px] dark:bg-violet-500/8" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[400px] w-[900px] rounded-full bg-indigo-400/5 blur-[120px]" />
      </div>

      <Navbar />

      <main className="flex-1 pt-28 pb-24 relative z-10">
        <div className="mx-auto max-w-7xl px-6">

          {/* ── Header ───────────────────────────────────────────────────── */}
          <div className="text-center max-w-4xl mx-auto mb-8">
            {/* Kicker */}
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/60 dark:to-indigo-950/60 dark:border-blue-800/30 px-4 py-1.5 text-sm font-bold text-blue-700 dark:text-blue-300 mb-6 shadow-sm">
              <ShieldCheck className="h-4 w-4" />
              No contracts · Cancel anytime · 14-day money back
            </div>

            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-[1.05]">
              <span className="text-slate-900 dark:text-white">Invest in your </span>
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                startup journey
              </span>
            </h1>

            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-10">
              Join <span className="font-bold text-slate-800 dark:text-white">12,000+ founders and builders</span> who use StartupSync to hire faster, network smarter, and grow with confidence.
            </p>

            {/* ── Annual toggle ──────────────────────────────────────────── */}
            <div className="inline-flex items-center gap-4 rounded-2xl border border-border/80 dark:border-white/10 bg-card/80 dark:bg-white/5 backdrop-blur-sm p-1.5 shadow-sm">
              <button
                onClick={() => setAnnual(false)}
                className={`rounded-xl px-6 py-2.5 text-sm font-bold transition-all ${
                  !annual
                    ? "bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm"
                    : "text-muted-foreground hover:text-slate-700 dark:hover:text-white"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setAnnual(true)}
                className={`rounded-xl px-6 py-2.5 text-sm font-bold transition-all flex items-center gap-2 ${
                  annual
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25"
                    : "text-muted-foreground hover:text-slate-700 dark:hover:text-white"
                }`}
              >
                Annual
                <span className={`rounded-full px-2 py-0.5 text-xs font-black ${
                  annual ? "bg-white/20 text-white" : "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400"
                }`}>
                  Save 20%
                </span>
              </button>
            </div>
          </div>

          {/* ── Stats Bar ─────────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-16">
            {STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} className="flex flex-col items-center gap-1.5 rounded-2xl border border-border/60 dark:border-white/8 bg-card/50 dark:bg-white/[0.03] px-4 py-4 text-center backdrop-blur-sm">
                <Icon className="h-5 w-5 text-blue-500 dark:text-blue-400 mb-1" />
                <span className="text-2xl font-black text-slate-900 dark:text-white">{value}</span>
                <span className="text-xs text-muted-foreground font-medium">{label}</span>
              </div>
            ))}
          </div>

          {/* ── Pricing Cards ─────────────────────────────────────────────── */}
          <div className="grid lg:grid-cols-3 gap-6 mb-20 items-start">
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              const price = annual ? plan.annualPrice : plan.monthlyPrice;
              const isFree = price === 0;

              return (
                <div key={plan.name} className={`relative ${plan.highlight ? "mt-0 lg:-mt-4" : ""}`}>
                  {/* Badge */}
                  {plan.badgeText && (
                    <div className="absolute -top-5 inset-x-0 flex justify-center z-20">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-5 py-1.5 text-sm font-black text-white shadow-xl ring-2 ring-white/20 ${plan.badgeBg}`}>
                        {plan.badgeText}
                      </span>
                    </div>
                  )}

                  <div
                    className={`relative rounded-[2rem] border overflow-hidden transition-all duration-500 group ${plan.cardBg} ${plan.cardBorder} ${
                      plan.highlight
                        ? "shadow-2xl shadow-blue-500/20 hover:-translate-y-3"
                        : "hover:-translate-y-2 hover:shadow-xl"
                    } ${plan.badgeText ? "pt-10 pb-8 px-8" : "p-8"}`}
                    style={{ boxShadow: plan.highlight ? `0 32px 80px -20px ${plan.glowColor}` : undefined }}
                  >
                    {/* Highlight shimmer */}
                    {plan.highlight && (
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-blue-500/10 via-indigo-500/5 to-transparent" />
                    )}
                    {/* Hover glow */}
                    <div
                      className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{ background: `radial-gradient(circle at 50% 0%, ${plan.glowColor}, transparent 70%)` }}
                    />

                    {/* Icon + Name */}
                    <div className="relative z-10 mb-7">
                      <div className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${plan.accentColor} text-white shadow-lg mb-5`}>
                        <Icon className="h-7 w-7" />
                      </div>
                      <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-1">{plan.name}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{plan.description}</p>
                    </div>

                    {/* Price */}
                    <div className="relative z-10 mb-7">
                      <div className="flex items-end gap-2">
                        <span className="text-6xl font-black leading-none text-slate-900 dark:text-white">
                          {isFree ? "Free" : `$${price}`}
                        </span>
                        {!isFree && (
                          <div className="pb-2">
                            <div className="text-muted-foreground text-sm font-medium">{plan.period}</div>
                            {annual && plan.monthlyPrice > 0 && (
                              <div className="text-xs text-muted-foreground line-through">${plan.monthlyPrice}/mo</div>
                            )}
                          </div>
                        )}
                      </div>
                      {annual && plan.savings && (
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-green-100 dark:bg-green-900/30 px-3 py-1 text-xs font-bold text-green-700 dark:text-green-400">
                          <Sparkles className="h-3 w-3" />
                          {plan.savings} with annual billing
                        </div>
                      )}
                    </div>

                    {/* Divider */}
                    <div className="relative z-10 h-px bg-gradient-to-r from-transparent via-border dark:via-white/10 to-transparent mb-7" />

                    {/* Features */}
                    <ul className="relative z-10 space-y-3.5 mb-8">
                      {plan.features.map((f) => (
                        <li key={f.text} className="flex items-center gap-3">
                          <div className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 ${
                            plan.highlight
                              ? "bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400"
                              : "bg-muted dark:bg-white/8 text-muted-foreground"
                          }`}>
                            <Check className="h-3 w-3" />
                          </div>
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            {f.text}
                          </span>
                          {f.hot && (
                            <span className="ml-auto rounded-full bg-orange-100 dark:bg-orange-900/30 px-2 py-0.5 text-[10px] font-black text-orange-600 dark:text-orange-400 uppercase tracking-wide shrink-0">
                              Hot
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>

                    {/* CTA */}
                    <Link href={`/checkout?plan=${plan.planId}`} className="relative z-10 block">
                      <Button className={`w-full h-14 rounded-2xl text-base font-black transition-all duration-300 group/btn ${plan.buttonStyle}`}>
                        <span className="flex items-center justify-center gap-2">
                          {isFree ? "Get started free" : `Get ${plan.name} →`}
                          <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                        </span>
                      </Button>
                    </Link>

                    {!isFree && (
                      <p className="relative z-10 text-center text-xs text-muted-foreground mt-3">
                        14-day free trial · No credit card required
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Social Proof ───────────────────────────────────────────────── */}
          <div className="mb-24">
            <p className="text-center text-sm font-bold text-muted-foreground uppercase tracking-widest mb-8">
              Loved by founders & builders worldwide
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              {SOCIAL_PROOF.map((t) => (
                <div key={t.name} className="rounded-2xl border border-border/60 dark:border-white/8 bg-card/50 dark:bg-white/[0.02] p-6 backdrop-blur-sm hover:border-blue-500/30 transition-colors">
                  <div className="flex items-center gap-2 mb-3">
                    {[1,2,3,4,5].map(i => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />)}
                  </div>
                  <p className="text-slate-800 dark:text-slate-200 font-medium mb-4 leading-relaxed">"{t.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-black">
                      {t.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Feature Comparison Matrix ───────────────────────────────────── */}
          <div className="mb-24">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4">Detailed Comparison</h2>
              <p className="text-muted-foreground">See exactly what's included in each tier.</p>
            </div>
            <div className="saas-card overflow-hidden">
              <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Feature Comparison Matrix">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border/50 bg-muted/20">
                      <th className="p-6 font-display font-bold text-muted-foreground uppercase tracking-widest text-xs w-2/5">Feature</th>
                      <th className="p-6 font-bold text-center w-1/5">Builder</th>
                      <th className="p-6 font-bold text-center w-1/5 text-blue-600 dark:text-blue-400">Founder</th>
                      <th className="p-6 font-bold text-center w-1/5">Recruiter</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {[
                      { name: "Startup Discovery", builder: <Check className="h-5 w-5 mx-auto text-emerald-500" />, founder: <Check className="h-5 w-5 mx-auto text-emerald-500" />, recruiter: <Check className="h-5 w-5 mx-auto text-emerald-500" /> },
                      { name: "Direct Messaging", builder: <span className="text-sm font-semibold text-muted-foreground">5/day</span>, founder: <span className="text-sm font-bold text-blue-600 dark:text-blue-400">Unlimited</span>, recruiter: <span className="text-sm font-bold text-violet-600 dark:text-violet-400">Unlimited</span> },
                      { name: "Job Applications", builder: <Check className="h-5 w-5 mx-auto text-emerald-500" />, founder: <Check className="h-5 w-5 mx-auto text-emerald-500" />, recruiter: <Check className="h-5 w-5 mx-auto text-emerald-500" /> },
                      { name: "AI Candidate Matching", builder: <X className="h-5 w-5 mx-auto text-muted-foreground/30" />, founder: <Check className="h-5 w-5 mx-auto text-emerald-500" />, recruiter: <Check className="h-5 w-5 mx-auto text-emerald-500" /> },
                      { name: "Analytics Dashboard", builder: <X className="h-5 w-5 mx-auto text-muted-foreground/30" />, founder: <Check className="h-5 w-5 mx-auto text-emerald-500" />, recruiter: <Check className="h-5 w-5 mx-auto text-emerald-500" /> },
                      { name: "Priority Placement", builder: <X className="h-5 w-5 mx-auto text-muted-foreground/30" />, founder: <X className="h-5 w-5 mx-auto text-muted-foreground/30" />, recruiter: <Check className="h-5 w-5 mx-auto text-emerald-500" /> },
                      { name: "API Access", builder: <X className="h-5 w-5 mx-auto text-muted-foreground/30" />, founder: <X className="h-5 w-5 mx-auto text-muted-foreground/30" />, recruiter: <Check className="h-5 w-5 mx-auto text-emerald-500" /> },
                      { name: "Custom Branding", builder: <X className="h-5 w-5 mx-auto text-muted-foreground/30" />, founder: <X className="h-5 w-5 mx-auto text-muted-foreground/30" />, recruiter: <Check className="h-5 w-5 mx-auto text-emerald-500" /> },
                      { name: "Dedicated Support", builder: <X className="h-5 w-5 mx-auto text-muted-foreground/30" />, founder: <X className="h-5 w-5 mx-auto text-muted-foreground/30" />, recruiter: <Check className="h-5 w-5 mx-auto text-emerald-500" /> },
                    ].map((row, i) => (
                      <tr key={i} className="hover:bg-muted/10 transition-colors">
                        <td className="p-6 font-medium text-sm">{row.name}</td>
                        <td className="p-6 text-center">{row.builder}</td>
                        <td className="p-6 text-center bg-blue-500/5">{row.founder}</td>
                        <td className="p-6 text-center">{row.recruiter}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* ── Guarantee Banner ──────────────────────────────────────────── */}
          <div className="mb-24 rounded-[2rem] bg-gradient-to-r from-green-50 via-emerald-50 to-teal-50 dark:from-green-950/30 dark:via-emerald-950/20 dark:to-teal-950/20 border border-green-200/60 dark:border-green-800/30 p-10 text-center">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/40 mb-5">
              <ShieldCheck className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
              14-Day Money-Back Guarantee
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Not satisfied within the first 14 days? We'll refund 100% of your payment — no questions asked. We're that confident.
            </p>
          </div>

          {/* ── FAQ ───────────────────────────────────────────────────────── */}
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-black text-center text-slate-900 dark:text-white mb-12">
              Frequently Asked Questions
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {[
                { q: "Can I change plans anytime?", a: "Yes. Upgrade or downgrade at any time from your settings with instant proration." },
                { q: "Is there a free trial on paid plans?", a: "Yes — 14-day full-access trial on both Founder and Recruiter plans. No credit card needed." },
                { q: "What payment methods do you accept?", a: "We'll support cards, UPI, and net banking via Razorpay/Stripe once the gateway is live." },
                { q: "Do you offer startup accelerator plans?", a: "Yes! For incubators and YC/Antler-backed cohorts, contact us for custom pricing." },
                { q: "What happens when my trial ends?", a: "Your account automatically converts to the free Builder plan. No charges unless you explicitly upgrade." },
                { q: "Can I get a demo before subscribing?", a: "Absolutely! Book a 15-minute walkthrough with our team. Email founders@startupsync.app." },
                { q: "Do you support team billing?", a: "Yes — Recruiter plans include multi-seat billing. Each additional seat is discounted 25%." },
                { q: "Is my data portable?", a: "Yes. You can export all your data (profile, connections, applications) anytime from Dashboard Settings." },
              ].map((item, idx) => (
                <div key={idx} className="rounded-2xl border border-border/60 dark:border-white/8 bg-card/50 dark:bg-white/[0.02] p-6 backdrop-blur-sm hover:border-blue-500/20 transition-colors group">
                  <h4 className="font-black text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{item.q}</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.a}</p>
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
