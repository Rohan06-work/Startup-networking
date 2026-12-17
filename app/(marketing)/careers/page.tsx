import Link from "next/link";
import { Briefcase, ArrowRight, Zap, Target, Heart, Users, Globe, Building, Code2, Coffee } from "lucide-react";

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
    <div className="flex min-h-screen flex-col bg-white dark:bg-zinc-950">
      <main className="flex-1 pt-28 pb-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center mb-20">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 dark:border-blue-800/40 dark:bg-blue-950/30 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400">
              <Briefcase className="h-4 w-4" /> Join the Team
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-black tracking-tight mb-6 text-slate-900 dark:text-white">
              Build the future of{" "}
              <span className="text-blue-600 dark:text-blue-400">startup networking</span>
            </h1>
            <p className="text-xl text-slate-500 dark:text-zinc-400 leading-relaxed max-w-3xl mx-auto font-medium">
              We are a team of builders, designers, and operators who care deeply about helping founders succeed. We&apos;re looking for mission-driven people to join us.
            </p>
            <div className="mt-10">
              <Link
                href="/jobs"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-700 px-8 py-4 text-sm font-bold text-white shadow-xl shadow-blue-500/20 transition-all hover:scale-[1.02]"
              >
                View Open Positions <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <section className="mb-24">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-3">Our Values</h2>
              <p className="text-slate-500 dark:text-zinc-400 font-medium">The principles that guide how we build and work together.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6">
              {values.map((v) => (
                <div key={v.title} className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/40 text-blue-600 dark:text-blue-400">
                    <v.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">{v.title}</h3>
                  <p className="text-slate-500 dark:text-zinc-400 text-sm leading-relaxed font-medium">{v.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-24">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-3">Perks &amp; Benefits</h2>
              <p className="text-slate-500 dark:text-zinc-400 font-medium">We invest in our team&apos;s health, wealth, and well-being.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {perks.map((p) => (
                <div key={p.title} className="rounded-3xl border border-slate-100 dark:border-border/80 bg-slate-50/50 dark:bg-card/50 p-6 hover:border-blue-200 dark:hover:border-blue-800/50 transition-colors">
                  <p.icon className="h-6 w-6 text-blue-500 mb-4" />
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2">{p.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">{p.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-12 text-center shadow-2xl shadow-blue-500/20">
            <h2 className="text-3xl font-black text-foreground mb-6">Life at StartupSync</h2>
            <p className="text-blue-100 max-w-2xl mx-auto mb-8 leading-relaxed font-medium">
              We operate as a highly aligned, loosely coupled team. We value deep work, clear writing, and taking extreme ownership of outcomes. If you&apos;re tired of red tape and want to ship high-impact products for founders and builders, you&apos;ll love it here.
            </p>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 rounded-full bg-white text-blue-700 font-bold px-8 py-4 text-sm hover:bg-blue-50 transition-all shadow-lg hover:scale-[1.02]"
            >
              Explore Roles <ArrowRight className="h-4 w-4" />
            </Link>
          </section>

        </div>
      </main>
    </div>
  );
}
