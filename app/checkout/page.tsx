"use client";

import { useState, Suspense, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Zap, Rocket, Building, Check, ChevronLeft,
  CreditCard, Lock, ShieldCheck, ArrowRight,
  Star, Users, Sparkles, AlertCircle, Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { createStripeSession, upgradeBillingTier } from "@/lib/actions/payment.actions";

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const PLANS = {
  builder: {
    id: "builder", name: "Builder", price: 0, period: null,
    icon: Rocket,
    gradient: "from-slate-500 to-slate-600",
    accentBg: "bg-slate-100 dark:bg-slate-800/50",
    accentText: "text-slate-700 dark:text-slate-300",
    description: "Discover and connect — completely free.",
    features: ["Startup discovery feed", "Direct messaging", "Apply to jobs", "Profile verification", "Portfolio showcase"],
  },
  founder: {
    id: "founder", name: "Founder", price: 49, period: "/mo",
    icon: Zap,
    gradient: "from-blue-500 to-indigo-600",
    accentBg: "bg-blue-50 dark:bg-blue-950/40",
    accentText: "text-blue-700 dark:text-blue-300",
    description: "Launch your startup and hire your dream team.",
    features: ["1 Startup profile", "Unlimited job posts", "Candidate management", "Build-in-public tools", "Founder networking", "Analytics dashboard"],
  },
  recruiter: {
    id: "recruiter", name: "Recruiter", price: 199, period: "/mo",
    icon: Building,
    gradient: "from-violet-500 to-purple-600",
    accentBg: "bg-violet-50 dark:bg-violet-950/40",
    accentText: "text-violet-700 dark:text-violet-300",
    description: "Scale hiring for your growing team.",
    features: ["Everything in Founder", "AI candidate matching", "Priority job placement", "Team collaborations", "API access", "Custom branding"],
  },
} as const;

type PlanKey = keyof typeof PLANS;

const TESTIMONIALS = [
  { name: "Arjun M.", role: "Founder @ PayFlow", avatar: "AM", text: "Hired 3 engineers in 2 weeks." },
  { name: "Priya S.", role: "CTO @ NexaAI", avatar: "PS", text: "Best platform for startup networking." },
];

function CheckoutInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const planKey = (searchParams.get("plan") ?? "founder") as PlanKey;
  const plan = PLANS[planKey] ?? PLANS.founder;
  const Icon = plan.icon;
  const isFree = plan.price === 0;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "razorpay">("stripe");

  const successParam = searchParams.get("success");
  const planParam = searchParams.get("plan");

  useEffect(() => {
    if (successParam === "true" && planParam) {
      upgradeBillingTier(planParam).then((res) => {
        if (!res.error) {
          setDone(true);
        }
      });
      // Clear URL parameters quietly
      const newUrl = `${window.location.pathname}?plan=${planParam}`;
      window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, "", newUrl);
    }
  }, [successParam, planParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (isFree) {
      const res = await createStripeSession("builder");
      if (res.success && res.url) {
        window.location.href = res.url;
      } else {
        setError(res.error || "Failed to start free plan");
        setLoading(false);
      }
      return;
    }

    if (paymentMethod === "stripe") {
      const res = await createStripeSession(plan.id);
      if (res.success && res.url) {
        window.location.href = res.url;
      } else {
        setError(res.error || "Failed to create Stripe Checkout session");
        setLoading(false);
      }
    } else {
      const scriptLoaded = await loadRazorpayScript();
      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY;

      if (!scriptLoaded || !razorpayKey) {
        console.warn("Razorpay script not loaded or key missing, falling back to simulated Razorpay payment.");
        await new Promise(r => setTimeout(r, 1500));
        setLoading(false);
        setDone(true);
        return;
      }

      try {
        const options = {
          key: razorpayKey,
          amount: plan.price * 100,
          currency: "USD",
          name: "StartupSync",
          description: `${plan.name} Plan Subscription`,
          handler: function (response: any) {
            setLoading(false);
            setDone(true);
          },
          prefill: {
            name: name,
            email: email,
          },
          theme: {
            color: "#2563EB",
          },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } catch (err: any) {
        console.error("Razorpay initialization failed", err);
        setError(err.message || "Razorpay initialization failed. Please try Stripe.");
        setLoading(false);
      }
    }
  };

  if (done) {
    return (
      <div className="relative flex min-h-screen flex-col bg-background">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-green-50/60 via-background to-background dark:from-green-950/20" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[500px] w-[700px] rounded-full bg-green-400/10 blur-[140px]" />
        </div>
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-6 pt-20">
          <div className="text-center max-w-lg mx-auto">
            <div className="relative inline-flex mb-8">
              <div className="h-28 w-28 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-2xl shadow-green-500/30">
                <Check className="h-14 w-14 text-white" strokeWidth={3} />
              </div>
              <div className="absolute -right-2 -top-2 h-8 w-8 rounded-full bg-green-400 animate-ping opacity-40" />
            </div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-3">
              {isFree ? "You're in! 🎉" : "Order confirmed! 🚀"}
            </h1>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              {isFree
                ? "Your Builder account is live. Head to the dashboard to start exploring."
                : `Your ${plan.name} plan is being activated. Payment gateway will process your billing once connected.`}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dashboard">
                <Button className="h-13 px-8 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black shadow-xl shadow-blue-500/25">
                  Go to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button variant="outline" className="h-13 px-8 rounded-2xl border-border/80 dark:border-white/10 text-slate-800 dark:text-white">
                  View all plans
                </Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-background overflow-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-blue-50/70 via-indigo-50/20 to-transparent dark:from-indigo-950/25 dark:via-blue-950/10 dark:to-transparent" />
        <div className="absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-blue-400/10 blur-[140px] dark:bg-blue-500/10" />
        <div className="absolute top-40 -right-40 h-[500px] w-[500px] rounded-full bg-violet-400/10 blur-[140px] dark:bg-violet-500/8" />
      </div>

      <Navbar />

      <main className="flex-1 pt-28 pb-24 relative z-10">
        <div className="mx-auto max-w-6xl px-6">

          {/* Back */}
          <Link href="/pricing" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-slate-900 dark:hover:text-white transition-colors group mb-10">
            <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            Back to Pricing
          </Link>

          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-green-200/80 bg-green-50 dark:bg-green-950/40 dark:border-green-800/30 px-4 py-1.5 text-sm font-bold text-green-700 dark:text-green-400 mb-5 shadow-sm">
              <Lock className="h-4 w-4" />
              Secure Checkout · SSL Encrypted
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-3">
              {isFree ? "Start for free, instantly" : `Activate ${plan.name} plan`}
            </h1>
            <p className="text-muted-foreground text-lg">{plan.description}</p>
          </div>

          {/* Plan Switcher */}
          <div className="flex justify-center gap-3 mb-14 flex-wrap">
            {(Object.keys(PLANS) as PlanKey[]).map((key) => {
              const p = PLANS[key];
              const PIcon = p.icon;
              const active = key === planKey;
              return (
                <button
                  key={key}
                  onClick={() => router.push(`/checkout?plan=${key}`)}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all border ${
                    active
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-transparent shadow-lg shadow-blue-500/25"
                      : "border-border/80 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-blue-400/50 bg-card/60 dark:bg-white/5"
                  }`}
                >
                  <PIcon className="h-4 w-4" />
                  {p.name}
                  <span className={`text-xs font-black ${active ? "opacity-80" : "text-muted-foreground"}`}>
                    {p.price === 0 ? "Free" : `$${p.price}/mo`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Main Grid */}
          <div className="grid lg:grid-cols-5 gap-10 items-start">

            {/* ── Left: Form ───────────────────────────────────────────── */}
            <div className="lg:col-span-3 space-y-6">
              <form onSubmit={handleSubmit} className="rounded-[2rem] border border-border/80 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] backdrop-blur-xl p-8 space-y-8 shadow-xl">

                {/* Step 1 */}
                <div className="space-y-5">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-sm font-black flex items-center justify-center shadow-lg">1</span>
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">Your account details</h2>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700 dark:text-zinc-300">Full Name</label>
                      <Input
                        required
                        placeholder="Jane Doe"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="h-12 rounded-xl border-border/80 dark:border-white/10 bg-white/80 dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-muted-foreground focus-visible:ring-blue-500/50 focus-visible:border-blue-400"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700 dark:text-zinc-300">Email Address</label>
                      <Input
                        required
                        type="email"
                        placeholder="you@startup.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="h-12 rounded-xl border-border/80 dark:border-white/10 bg-white/80 dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-muted-foreground focus-visible:ring-blue-500/50 focus-visible:border-blue-400"
                      />
                    </div>
                  </div>
                </div>

                <div className="h-px bg-gradient-to-r from-transparent via-border dark:via-white/10 to-transparent" />

                {/* Step 2 */}
                <div className="space-y-5">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-sm font-black flex items-center justify-center shadow-lg">2</span>
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">
                      {isFree ? "Confirm Free Plan" : "Choose Payment Method"}
                    </h2>
                  </div>

                  {isFree ? (
                    <div className="rounded-2xl border-2 border-dashed border-border dark:border-white/10 bg-muted/20 dark:bg-white/[0.02] p-8 text-center space-y-4">
                      <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-950/40 flex items-center justify-center mx-auto text-green-600 dark:text-green-400">
                        <Check className="h-6 w-6" strokeWidth={3} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 dark:text-white text-sm">
                          No payment required
                        </p>
                        <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
                          Builder plan is 100% free. Confirm your details to gain instant dashboard access.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("stripe")}
                          className={`flex flex-col items-center justify-center p-5 rounded-2xl border-2 transition-all ${
                            paymentMethod === "stripe"
                              ? "border-blue-600 bg-blue-50/20 dark:bg-blue-950/20 text-slate-900 dark:text-white"
                              : "border-border/80 dark:border-white/10 text-muted-foreground hover:border-blue-500/50 bg-card"
                          }`}
                        >
                          <CreditCard className="h-6 w-6 mb-2 text-blue-500" />
                          <span className="font-bold text-sm">Stripe Checkout</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("razorpay")}
                          className={`flex flex-col items-center justify-center p-5 rounded-2xl border-2 transition-all ${
                            paymentMethod === "razorpay"
                              ? "border-blue-600 bg-blue-50/20 dark:bg-blue-950/20 text-slate-900 dark:text-white"
                              : "border-border/80 dark:border-white/10 text-muted-foreground hover:border-blue-500/50 bg-card"
                          }`}
                        >
                          <Zap className="h-6 w-6 mb-2 text-indigo-500" />
                          <span className="font-bold text-sm">Razorpay</span>
                        </button>
                      </div>

                      {paymentMethod === "stripe" ? (
                        <div className="rounded-2xl border-2 border-dashed border-border dark:border-white/10 bg-muted/20 dark:bg-white/[0.02] p-6 text-center space-y-3">
                          <p className="font-bold text-slate-800 dark:text-white text-sm">
                            Stripe Secure Checkout
                          </p>
                          <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                            Cards, Apple Pay, and Google Pay are supported. You will be redirected to Stripe's secure page.
                          </p>
                        </div>
                      ) : (
                        <div className="rounded-2xl border-2 border-dashed border-border dark:border-white/10 bg-muted/20 dark:bg-white/[0.02] p-6 text-center space-y-3">
                          <p className="font-bold text-slate-800 dark:text-white text-sm">
                            Razorpay Quick Checkout
                          </p>
                          <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                            UPI (GPay, PhonePe, Paytm), Netbanking, and Cards. Modal launches immediately on click.
                          </p>
                        </div>
                      )}

                      <div className="flex justify-center">
                        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/30 px-4 py-2">
                          <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                          <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 text-center">
                            Demo mode active — test cards / mock redirect will be used if keys are absent
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {error && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900/30 p-4 flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800 dark:text-red-300 font-semibold">
                      {error}
                    </p>
                  </div>
                )}

                {/* CTA */}
                <Button
                  type="submit"
                  disabled={loading || !name || !email}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-lg font-black shadow-2xl shadow-blue-500/30 disabled:opacity-50 transition-all"
                >
                  {loading ? (
                    <span className="flex items-center gap-3">
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Processing...
                    </span>
                  ) : isFree ? (
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5" />
                      Get Started Free
                      <ArrowRight className="h-5 w-5" />
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Lock className="h-5 w-5" />
                      Confirm &amp; Activate {plan.name}
                      <ArrowRight className="h-5 w-5" />
                    </span>
                  )}
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  By continuing you agree to our{" "}
                  <Link href="/terms" className="underline hover:text-slate-900 dark:hover:text-white">Terms</Link>
                  {" "}and{" "}
                  <Link href="/privacy" className="underline hover:text-slate-900 dark:hover:text-white">Privacy Policy</Link>.
                  {" "}14-day money-back guarantee.
                </p>
              </form>

              {/* Testimonials below form */}
              <div className="grid sm:grid-cols-2 gap-4">
                {TESTIMONIALS.map(t => (
                  <div key={t.name} className="rounded-2xl border border-border/60 dark:border-white/8 bg-card/50 dark:bg-white/[0.02] p-5">
                    <div className="flex gap-1 mb-3">
                      {[1,2,3,4,5].map(i => <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />)}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium mb-3">"{t.text}"</p>
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-black shrink-0">{t.avatar}</div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{t.name}</p>
                        <p className="text-xs text-muted-foreground">{t.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Right: Order Summary ───────────────────────────────── */}
            <div className="lg:col-span-2 sticky top-28 space-y-5">

              {/* Plan Summary Card */}
              <div className="rounded-[2rem] border border-border/80 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] backdrop-blur-xl p-7 shadow-xl overflow-hidden relative">
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${plan.gradient} opacity-5`} />

                <div className="relative z-10 space-y-6">
                  {/* Plan Icon + Name */}
                  <div className="flex items-center gap-4">
                    <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${plan.gradient} flex items-center justify-center text-white shadow-lg`}>
                      <Icon className="h-7 w-7" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Selected Plan</p>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white">{plan.name}</h3>
                    </div>
                  </div>

                  <div className="h-px bg-gradient-to-r from-transparent via-border dark:via-white/10 to-transparent" />

                  {/* Features */}
                  <ul className="space-y-3">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-center gap-3 text-sm">
                        <div className="h-5 w-5 rounded-full bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center shrink-0">
                          <Check className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                        </div>
                        <span className="text-slate-700 dark:text-slate-300 font-medium">{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="h-px bg-gradient-to-r from-transparent via-border dark:via-white/10 to-transparent" />

                  {/* Price breakdown */}
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <span>{plan.name} Plan</span>
                      <span>{isFree ? "Free" : `$${plan.price}${plan.period}`}</span>
                    </div>
                    {!isFree && (
                      <div className="flex justify-between text-muted-foreground">
                        <span>Tax / GST</span>
                        <span>At checkout</span>
                      </div>
                    )}
                    <div className="h-px bg-border dark:bg-white/8" />
                    <div className="flex justify-between items-center">
                      <span className="font-black text-slate-900 dark:text-white text-base">Total</span>
                      <span className="font-black text-xl text-slate-900 dark:text-white">
                        {isFree ? "$0 forever" : `$${plan.price}${plan.period}`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trust Signals */}
              <div className="rounded-2xl border border-green-200/60 dark:border-green-800/20 bg-green-50/60 dark:bg-green-950/20 p-5 space-y-3">
                {[
                  { icon: ShieldCheck, text: "14-day money-back guarantee" },
                  { icon: Lock, text: "256-bit SSL encrypted" },
                  { icon: Clock, text: "Cancel anytime, no questions" },
                  { icon: Users, text: "12,000+ founders trust us" },
                ].map(({ icon: TIcon, text }) => (
                  <div key={text} className="flex items-center gap-3 text-sm text-green-800 dark:text-green-300 font-medium">
                    <TIcon className="h-4 w-4 text-green-600 dark:text-green-400 shrink-0" />
                    {text}
                  </div>
                ))}
              </div>

              {/* Urgency nudge (only for paid) */}
              {!isFree && (
                <div className="rounded-2xl border border-orange-200/60 dark:border-orange-800/20 bg-orange-50/60 dark:bg-orange-950/20 p-4 flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-orange-800 dark:text-orange-300 font-semibold">
                    <span className="font-black">47 founders</span> upgraded to {plan.name} this week.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Bottom trust strip */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground">
            {[
              { icon: Lock, label: "SSL Secured" },
              { icon: ShieldCheck, label: "GDPR Compliant" },
              { icon: CreditCard, label: "Razorpay / Stripe" },
              { icon: Check, label: "No Hidden Fees" },
            ].map(({ icon: BIcon, label }) => (
              <div key={label} className="flex items-center gap-2">
                <BIcon className="h-4 w-4 text-blue-500" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm font-medium">Loading secure checkout...</p>
        </div>
      </div>
    }>
      <CheckoutInner />
    </Suspense>
  );
}
