import type { Metadata } from "next";
import { Check, Zap, Rocket, Building, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Transparent pricing for builders, founders, and recruiting teams on StartupSync.",
  alternates: { canonical: "/pricing" },
};

const plans = [
  {
    name: "Builder",
    price: "$0",
    description: "For individuals looking to discover and connect with startups.",
    icon: Rocket,
    features: [
      "Discovery access",
      "Direct messaging",
      "Apply to jobs",
      "Profile verification",
      "Portfolio showcase",
    ],
    buttonText: "Start as Builder",
    highlight: false,
  },
  {
    name: "Founder",
    price: "$49",
    period: "/mo",
    description: "For founders building their first startup and hiring core team.",
    icon: Zap,
    features: [
      "1 Startup profile",
      "Unlimited job posts",
      "Candidate management",
      "Build in public tools",
      "Founder networking",
      "Analytics dashboard",
    ],
    buttonText: "Join as Founder",
    highlight: true,
  },
  {
    name: "Recruiter",
    price: "$199",
    period: "/mo",
    description: "For established startups and scaling teams.",
    icon: Building,
    features: [
      "Everything in Founder",
      "Advanced AI matching",
      "Priority job placement",
      "Team collaborations",
      "API access",
      "Custom branding",
    ],
    buttonText: "Scale your Team",
    highlight: false,
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight mb-6">
              Simple, transparent <span className="brand-gradient">pricing</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Choose the plan that's right for your stage. 
              No hidden fees, cancel anytime.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid lg:grid-cols-3 gap-8 mb-32">
            {plans.map((plan) => (
              <div 
                key={plan.name} 
                className={`relative p-8 rounded-[2.5rem] border transition-all duration-500 hover:-translate-y-2 ${plan.highlight ? 'bg-primary/5 border-primary shadow-2xl shadow-primary/10' : 'bg-card glass-dark'}`}
              >
                {plan.highlight && (
                  <div className="absolute top-0 right-10 -translate-y-1/2 bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-sm font-bold shadow-lg">
                    Most Popular
                  </div>
                )}
                
                <div className="mb-8">
                  <div className={`h-14 w-14 rounded-2xl flex items-center justify-center mb-6 ${plan.highlight ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>
                    <plan.icon className="h-7 w-7" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-6">{plan.description}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-bold">{plan.price}</span>
                    {plan.period && <span className="text-muted-foreground font-medium">{plan.period}</span>}
                  </div>
                </div>

                <div className="space-y-4 mb-10">
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-3">
                      <div className={`h-5 w-5 rounded-full flex items-center justify-center ${plan.highlight ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                        <Check className="h-3 w-3" />
                      </div>
                      <span className="text-sm font-medium">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button 
                  size="lg" 
                  className={`w-full h-14 rounded-2xl text-lg font-bold transition-all ${plan.highlight ? '' : 'bg-muted hover:bg-muted/80 text-foreground'}`}
                >
                  {plan.buttonText}
                </Button>
              </div>
            ))}
          </div>

          {/* FAQ Preview */}
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-12 text-center">Frequently Asked Questions</h2>
            <div className="grid md:grid-cols-2 gap-8">
              {[
                { q: "Can I change plans anytime?", a: "Yes, you can upgrade or downgrade your plan at any time from your settings." },
                { q: "Is there a free trial for Pro features?", a: "We offer a 14-day free trial on the Recruiter plan for scaling teams." },
                { q: "What counts as a job post?", a: "A job post is any active role you have listed on our platform." },
                { q: "Do you offer enterprise plans?", a: "Yes, for incubators and accelerators, please contact our sales team." }
              ].map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <h4 className="font-bold text-lg">{item.q}</h4>
                  <p className="text-muted-foreground">{item.a}</p>
                </div>
              ))}
            </div>
            <div className="mt-16 text-center">
              <Button variant="link" className="text-primary font-bold">View all FAQs</Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
