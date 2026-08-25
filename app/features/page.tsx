import type { Metadata } from "next";
import Link from "next/link";
import { 
  Rocket, Briefcase, Users, MessageSquare, Globe, Shield, 
  Zap, TrendingUp, BarChart, ArrowRight,
  Target, Cpu, Layers, Sparkles, Star, Check, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

export const metadata: Metadata = {
  title: "Features | StartupSync",
  description:
    "Explore StartupSync features for founder networking, startup hiring, direct messaging, and growth analytics.",
  alternates: { canonical: "/features" },
};

const featureGroups = [
  {
    title: "For Founders",
    description: "Everything you need to build your startup's identity and attract talent.",
    features: [
      { icon: Rocket, title: "Startup Profile", desc: "A premium home for your startup's vision, tech stack, and progress." },
      { icon: Briefcase, title: "Hiring Pipeline", desc: "Post jobs with equity and salary transparency to attract top builders." },
      { icon: Users, title: "Team Management", desc: "Showcase your core team and their contributions to the ecosystem." },
      { icon: TrendingUp, title: "Build in Public", desc: "Share milestones and updates to build momentum and trust." },
    ]
  },
  {
    title: "For Builders",
    description: "Discover roles that matter and connect directly with the people building them.",
    features: [
      { icon: Target, title: "Job Discovery", desc: "Intelligent matching for roles based on your skills and interests." },
      { icon: MessageSquare, title: "Direct Access", desc: "Message founders directly—no middlemen or complex application forms." },
      { icon: Star, title: "Portfolio Showcase", desc: "Display your work and achievements in a startup-first format." },
      { icon: Globe, title: "Remote-First", desc: "Find opportunities regardless of where you are in the world." },
    ]
  },
  {
    title: "Advanced Features",
    description: "Powerful tools to give you an edge in the startup ecosystem.",
    features: [
      { icon: Cpu, title: "AI Matching", desc: "Our Synergy Engine connects the right people to the right problems." },
      { icon: BarChart, title: "Growth Analytics", desc: "Track your profile visibility and engagement over time." },
      { icon: Shield, title: "Verified Network", desc: "Integrated trust signals from GitHub, LinkedIn, and more." },
      { icon: Layers, title: "Integrations", desc: "Sync with Slack, Discord, and GitHub to automate your workflow." },
    ]
  }
];

const integrations = ["Slack", "Discord", "GitHub", "Notion", "Linear", "Zoom"];
const MARQUEE_REPEAT = 8;

export default function FeaturesPage() {
  const integrationsLoop = Array.from({ length: MARQUEE_REPEAT }).flatMap((_, batch) =>
    integrations.map((name) => ({ key: `${name}-${batch}`, name }))
  );

  return (
    <div className="page-shell relative flex min-h-screen flex-col bg-background overflow-hidden">
      {/* Ambient background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] h-[600px] w-[600px] rounded-full bg-blue-500/10 blur-[130px] animate-float-orb-1 animate-pulse-glow" />
        <div className="absolute top-[25%] right-[-10%] h-[550px] w-[550px] rounded-full bg-emerald-500/8 blur-[120px] animate-float-orb-2 animate-pulse-glow" />
        <div className="absolute bottom-[10%] left-[15%] h-[500px] w-[500px] rounded-full bg-amber-500/8 blur-[110px] animate-float-orb-1 animate-pulse-glow" />
        
        <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.18)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.18)_1px,transparent_1px)] bg-[size:36px_36px]" />
        <div className="absolute inset-x-0 top-0 h-[520px] bg-[linear-gradient(180deg,hsl(var(--primary)/0.12),transparent_72%)]" />
      </div>

      <Navbar />

      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-7xl px-6">
          
          {/* Hero */}
          <div className="text-center max-w-3xl mx-auto mb-20">
            <span className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-400">
              <Sparkles className="h-3.5 w-3.5" /> Capabilities Suite
            </span>
            <h1 className="font-display text-gradient text-5xl md:text-7xl font-black tracking-tight leading-[1.05] mb-6">
              Built for the <span className="bg-gradient-to-r from-blue-600 via-emerald-600 to-indigo-500 bg-clip-text text-transparent">builders.</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              We've re-imagined startup networking from the ground up. 
              No noise, no fluff—just meaningful connections and growth.
            </p>
          </div>

          {/* Groups */}
          <div className="space-y-24">
            {featureGroups.map((group) => (
              <section key={group.title} className="relative">
                <div className="mb-12 text-left">
                  <h2 className="text-2xl font-black text-foreground tracking-tight font-display">{group.title}</h2>
                  <p className="text-sm text-muted-foreground font-semibold mt-1">{group.description}</p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {group.features.map((feature) => (
                    <div key={feature.title} className="saas-card saas-card-hover group p-7 text-left">
                      <div className="absolute -right-6 -bottom-6 h-20 w-20 rounded-full bg-blue-500/5 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 shadow-sm transition-all duration-300 group-hover:scale-105 relative z-10">
                        <feature.icon className="h-5.5 w-5.5 transition-transform duration-300 group-hover:rotate-6" />
                      </div>
                      <h3 className="text-lg font-bold text-foreground relative z-10 mb-2">{feature.title}</h3>
                      <p className="text-xs text-muted-foreground font-semibold leading-relaxed relative z-10">{feature.desc}</p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Integration Preview */}
          <section className="mt-32 p-10 rounded-[2.2rem] border border-blue-500/20 bg-blue-500/[0.02] dark:bg-blue-950/[0.04] relative overflow-hidden text-center backdrop-blur-md shadow-[0_12px_45px_-30px_rgba(37,99,235,0.12)]">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-primary/5 blur-3xl -z-10" />
            <div className="accent-orb h-40 w-40 bg-cyan-500/10 left-[8%] top-[12%] animate-float-soft" />
            <div className="accent-orb h-44 w-44 bg-emerald-500/8 right-[10%] bottom-[8%] animate-float-soft" />
            
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 dark:border-indigo-900/40 dark:bg-indigo-950/40 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest font-display">
              Workflow Synergy
            </span>
            <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-4xl mb-4">Works where you work</h2>
            <p className="mx-auto mb-10 max-w-2xl text-xs text-muted-foreground font-semibold leading-relaxed">
              StartupSync fits right into the tools your team already uses.
            </p>
            <div className="mb-12 space-y-4">
              <div className="integration-marquee">
                <div className="integration-track integration-track-left">
                  {integrationsLoop.map((name) => (
                    <span key={`left-${name.key}`} className="integration-pill">
                      {name.name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="integration-marquee">
                <div className="integration-track integration-track-right">
                  {integrationsLoop.map((name) => (
                    <span key={`right-${name.key}`} className="integration-pill integration-pill-soft">
                      {name.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <button className="btn-shine-effect h-12 rounded-xl border border-border/80 bg-card/65 px-8 text-xs font-bold text-foreground shadow-sm backdrop-blur-md hover:bg-muted/50 transition-all">
              Explore Integrations
            </button>
          </section>

          {/* Comparison Table */}
          <section className="mt-32">
            <div className="text-center mb-14">
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-widest font-display">
                Plans
              </span>
              <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl mb-4">Compare Features</h2>
              <p className="text-sm text-muted-foreground font-semibold">
                Find the right tools for your stage.
              </p>
            </div>
            <div className="saas-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border/50 bg-muted/20">
                      <th className="p-6 font-display font-bold text-muted-foreground uppercase tracking-widest text-xs w-1/3">Feature</th>
                      <th className="p-6 font-bold text-center w-1/5">Builder (Free)</th>
                      <th className="p-6 font-bold text-center w-1/5 text-blue-600 dark:text-blue-400">Founder ($49)</th>
                      <th className="p-6 font-bold text-center w-1/5">Recruiter ($199)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {[
                      { name: "Startup Discovery", builder: true, founder: true, recruiter: true },
                      { name: "Direct Messaging", builder: true, founder: true, recruiter: true },
                      { name: "Job Posts", builder: false, founder: true, recruiter: true },
                      { name: "AI Matching", builder: false, founder: true, recruiter: true },
                      { name: "Analytics Dashboard", builder: false, founder: true, recruiter: true },
                      { name: "Priority Placement", builder: false, founder: false, recruiter: true },
                      { name: "API Access", builder: false, founder: false, recruiter: true },
                      { name: "Custom Branding", builder: false, founder: false, recruiter: true },
                    ].map((row, i) => (
                      <tr key={i} className="hover:bg-muted/10 transition-colors">
                        <td className="p-6 font-medium text-sm">{row.name}</td>
                        <td className="p-6 text-center">
                          {row.builder ? <Check className="h-5 w-5 mx-auto text-emerald-500" /> : <X className="h-5 w-5 mx-auto text-muted-foreground/30" />}
                        </td>
                        <td className="p-6 text-center bg-blue-500/5">
                          {row.founder ? <Check className="h-5 w-5 mx-auto text-emerald-500" /> : <X className="h-5 w-5 mx-auto text-muted-foreground/30" />}
                        </td>
                        <td className="p-6 text-center">
                          {row.recruiter ? <Check className="h-5 w-5 mx-auto text-emerald-500" /> : <X className="h-5 w-5 mx-auto text-muted-foreground/30" />}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Final CTA */}
          <section className="mt-32 text-center max-w-4xl mx-auto rounded-[2.5rem] bg-gradient-to-r from-blue-950/10 to-indigo-950/10 border border-border/60 p-12 backdrop-blur-md relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-blue-500/5 blur-[90px] rounded-full pointer-events-none" />
            <h2 className="font-display text-gradient text-4xl font-black tracking-tight sm:text-5xl mb-8">Ready to experience it?</h2>
            <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
              <Link href="/signup">
                <button className="btn-shine-effect h-14 rounded-2xl bg-blue-600 px-8 text-sm font-bold text-white shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all">
                  Create Free Account
                </button>
              </Link>
              <Link href="/pricing">
                <button className="btn-shine-effect h-14 rounded-2xl border border-border/80 bg-card/65 px-8 text-sm font-bold text-foreground shadow-sm backdrop-blur-md hover:bg-muted/50 transition-all flex items-center justify-center gap-1.5">
                  View Pricing <ArrowRight className="h-4.5 w-4.5" />
                </button>
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
