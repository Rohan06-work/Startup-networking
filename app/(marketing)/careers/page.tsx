import Link from "next/link";
import { Briefcase, ArrowRight, Zap, Target, Heart, Users, Globe, Building, Code2, Coffee } from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

const values = [
  { icon: Zap, title: "Speed as a Habit", desc: "We ship daily, learn quickly, and don't let perfect be the enemy of good." },
  { icon: Target, title: "Founder Empathy", desc: "Every feature we build starts with understanding the unique pain of starting up." },
  { icon: Heart, title: "Transparent by Default", desc: "From equity to product decisions, we share context openly." },
  { icon: Users, title: "Ecosystem First", desc: "We prioritize the health of the entire builder network over short-term metrics." }
];

const perks = [
  { icon: Globe, title: "Remote-First", desc: "Work from anywhere. We care about output, not location." },
  { icon: Building, title: "Generous Equity", desc: "Own a piece of the network you're building." },
  { icon: Heart, title: "Comprehensive Health", desc: "Top-tier medical, dental, and vision coverage." },
  { icon: Code2, title: "Learning Budget", desc: "$2,000/yr for courses, books, and conferences." },
  { icon: Coffee, title: "Async Culture", desc: "Fewer meetings, more deep work blocks." },
  { icon: Users, title: "Team Retreats", desc: "We fly the whole team somewhere beautiful twice a year." }
];

export default function CareersPage() {
  return (
    <div className="page-shell relative flex min-h-screen flex-col bg-background overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] h-[600px] w-[600px] rounded-full bg-blue-500/10 blur-[130px] animate-pulse-glow" />
        <div className="absolute top-[25%] right-[-10%] h-[550px] w-[550px] rounded-full bg-emerald-500/8 blur-[120px] animate-pulse-glow" />
        <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.18)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.18)_1px,transparent_1px)] bg-[size:36px_36px]" />
      </div>

      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center mb-20">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
              <Briefcase className="h-4 w-4" /> Join the Team
            </div>
            <h1 className="font-display text-gradient text-5xl md:text-7xl font-black tracking-tight mb-6">
              Build the future of startup networking
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              We are a team of builders, designers, and operators who care deeply about helping founders succeed. We're looking for mission-driven people to join us.
            </p>
            <div className="mt-8">
              <Link href="/jobs" className="btn-shine-effect inline-flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-4 text-sm font-bold text-white shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all">
                View Open Positions <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <section className="mb-24">
            <div className="mb-12 text-center">
              <h2 className="font-display text-3xl font-black mb-4">Our Values</h2>
              <p className="text-muted-foreground">The principles that guide how we build and work together.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6">
              {values.map((v) => (
                <div key={v.title} className="saas-card p-8">
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400">
                    <v.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{v.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{v.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-24">
            <div className="mb-12 text-center">
              <h2 className="font-display text-3xl font-black mb-4">Perks & Benefits</h2>
              <p className="text-muted-foreground">We invest in our team's health, wealth, and well-being.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {perks.map((p) => (
                <div key={p.title} className="saas-card p-6 border-border/40">
                  <p.icon className="h-6 w-6 text-blue-500 mb-4" />
                  <h4 className="font-bold mb-2">{p.title}</h4>
                  <p className="text-xs text-muted-foreground">{p.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[2.5rem] bg-gradient-to-r from-blue-950/10 to-indigo-950/10 border border-border/60 p-12 text-center backdrop-blur-md">
            <h2 className="font-display text-3xl font-black mb-6">Life at StartupSync</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8 leading-relaxed">
              We operate as a highly aligned, loosely coupled team. We value deep work, clear writing, and taking extreme ownership of outcomes. If you're tired of red tape and want to ship high-impact products to thousands of founders, you'll love it here.
            </p>
            <Link href="/jobs" className="btn-shine-effect inline-flex items-center gap-2 rounded-xl bg-foreground text-background px-8 py-4 text-sm font-bold transition-all hover:scale-105">
              Explore Roles <ArrowRight className="h-4 w-4" />
            </Link>
          </section>

        </div>
      </main>
    </div>
  );
}
