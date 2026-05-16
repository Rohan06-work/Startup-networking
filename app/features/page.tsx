import type { Metadata } from "next";
import Link from "next/link";
import { 
  Rocket, Briefcase, Users, MessageSquare, Globe, Shield, 
  Zap, TrendingUp, BarChart, Bell, Search, Star, ArrowRight,
  Target, Cpu, Layers
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

export const metadata: Metadata = {
  title: "Features",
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
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-6">
          {/* Hero */}
          <div className="text-center max-w-3xl mx-auto mb-24">
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight mb-6">
              Built for the <span className="brand-gradient">builders</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              We've re-imagined startup networking from the ground up. 
              No noise, no fluff—just meaningful connections and growth.
            </p>
          </div>

          {/* Groups */}
          <div className="space-y-32">
            {featureGroups.map((group, idx) => (
              <section key={group.title} className="relative">
                <div className="mb-16">
                  <h2 className="text-3xl font-bold mb-4">{group.title}</h2>
                  <p className="text-lg text-muted-foreground max-w-2xl">{group.description}</p>
                </div>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                  {group.features.map((feature) => (
                    <div key={feature.title} className="p-8 rounded-3xl border bg-card/50 glass-dark hover:border-primary/50 transition-all group">
                      <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                        <feature.icon className="h-6 w-6" />
                      </div>
                      <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Integration Preview */}
          <section className="mt-40 p-12 rounded-[3rem] bg-muted/30 border relative overflow-hidden text-center">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-primary/5 blur-3xl -z-10" />
            <div className="accent-orb h-40 w-40 bg-cyan-500/20 left-[8%] top-[12%] animate-float-soft" />
            <div className="accent-orb h-44 w-44 bg-emerald-500/15 right-[10%] bottom-[8%] animate-float-soft" />
            <h2 className="text-3xl font-bold mb-8">Works where you work</h2>
            <p className="mx-auto mb-10 max-w-2xl text-muted-foreground">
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
            <Button size="lg" variant="outline" className="rounded-full px-8">Explore Integrations</Button>
          </section>

          {/* Final CTA */}
          <section className="mt-40 text-center">
            <h2 className="text-4xl font-bold mb-8">Ready to experience it?</h2>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/signup">
                <Button size="lg" className="rounded-full px-10 h-14 text-lg">Create Free Account</Button>
              </Link>
              <Link href="/pricing">
                <Button size="lg" variant="ghost" className="rounded-full px-10 h-14 text-lg">View Pricing <ArrowRight className="ml-2 h-5 w-5" /></Button>
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
