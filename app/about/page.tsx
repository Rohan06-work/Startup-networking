import type { Metadata } from "next";
import {
  ArrowRight,
  Bell,
  Briefcase,
  Building2,
  Heart,
  MessageSquare,
  Network,
  Shield,
  Users,
  Zap,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { EXCLUDED_TEST_USERNAMES } from "@/lib/moderation/demo-filter";

export const metadata: Metadata = {
  title: "About StartupSync — Curated Network for Founders & Early Builders",
  description:
    "Learn about StartupSync: an equity-transparent network for founders, builders, and recruiters. Connect, discover, and collaborate on the next wave of startups.",
  alternates: { canonical: "/about" },
};

const platformNow = [
  {
    icon: Users,
    title: "Founder Profiles",
    desc: "Builders can publish who they are, what they are building, and what kind of collaborators they are looking for.",
  },
  {
    icon: Building2,
    title: "Startup Pages",
    desc: "Startups can showcase stage, team, and momentum so people can evaluate opportunities quickly.",
  },
  {
    icon: Briefcase,
    title: "Hiring & Applications",
    desc: "Teams can post roles and review applications in one workflow built around startup hiring.",
  },
  {
    icon: MessageSquare,
    title: "Direct Messaging",
    desc: "Users can connect and start direct conversations without leaving the platform.",
  },
  {
    icon: Bell,
    title: "Live Notifications",
    desc: "Connection requests, accepted invites, applications, and new messages are surfaced in real time.",
  },
  {
    icon: Network,
    title: "Network Mapping",
    desc: "The connection cluster map shows who you are connected to and lets you jump directly to profiles.",
  },
];

const values = [
  {
    icon: Heart,
    title: "Builders First",
    desc: "We prioritize practical workflows for founders, operators, and startup talent over vanity features.",
  },
  {
    icon: Zap,
    title: "Ship Fast, Learn Fast",
    desc: "We release quickly, validate with real usage, and keep improving the core startup experience.",
  },
  {
    icon: Shield,
    title: "Trust Through Clarity",
    desc: "Clear profiles, transparent intent, and direct context help people decide who to connect with.",
  },
];

export default async function AboutPage() {
  const supabase = await createClient();

  const [{ count: foundersCount }, { count: startupsCount }, { count: openJobsCount }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "founder")
        .not("username", "in", `(${EXCLUDED_TEST_USERNAMES.join(",")})`),
      supabase
        .from("startups")
        .select("id", { count: "exact", head: true })
        .eq("is_published", true),
      supabase
        .from("jobs")
        .select("id", { count: "exact", head: true })
        .eq("status", "open"),
    ]);

  return (
    <div className="flex min-h-screen flex-col bg-background signature-surface text-foreground">
      <Navbar />

      <main className="flex-1 pt-32 pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          
          {/* Hero Header (StartupSync Style) */}
          <section className="mx-auto mb-20 max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-900/50 bg-blue-50 dark:bg-blue-950/40 px-4 py-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 mb-6 shadow-sm">
              <Sparkles className="h-4 w-4" />
              <span>OUR MISSION & PURPOSE</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              Built for Real <span className="text-blue-600 dark:text-blue-400">Startup Execution</span>
            </h1>
            <p className="mt-5 text-lg text-slate-600 dark:text-zinc-400 font-medium leading-relaxed">
              StartupSync is where founders, engineers, and product builders connect with proof-of-work, discover co-founders, and hire without friction.
            </p>
          </section>

          {/* Live Ecosystem Snapshot (Real Supabase Data) */}
          <section className="mb-20 premium-glass-card p-8 sm:p-12">
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Verified Network Telemetry
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
                Live Ecosystem Traction
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium mt-1">
                Real-time data queried directly from the production database.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200/50 dark:border-border/50 bg-white/40 dark:bg-black/20 backdrop-blur-sm p-8 text-center shadow-sm">
                <p className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-widest">Active Founders</p>
                <p className="mt-2 text-4xl sm:text-5xl font-black text-blue-600 dark:text-blue-400 tracking-tight">
                  {foundersCount ?? 0}
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2 font-medium">Verified builder profiles</p>
              </div>

              <div className="rounded-2xl border border-slate-200/50 dark:border-border/50 bg-white/40 dark:bg-black/20 backdrop-blur-sm p-8 text-center shadow-sm">
                <p className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-widest">Published Startups</p>
                <p className="mt-2 text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
                  {startupsCount ?? 0}
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2 font-medium">Ventures with active launches</p>
              </div>

              <div className="rounded-2xl border border-slate-200/50 dark:border-border/50 bg-white/40 dark:bg-black/20 backdrop-blur-sm p-8 text-center shadow-sm">
                <p className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-widest">Open Opportunities</p>
                <p className="mt-2 text-4xl sm:text-5xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
                  {openJobsCount ?? 0}
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2 font-medium">Hiring challenges & roles</p>
              </div>
            </div>
          </section>

          {/* What it is today - Platform Capabilities */}
          <section className="mb-20">
            <div className="text-center max-w-xl mx-auto mb-12">
              <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Core Capabilities
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
                Everything You Need to Scale
              </h2>
              <p className="text-sm text-slate-600 dark:text-zinc-400 font-medium mt-1">
                Purpose-built tools designed specifically for high-velocity early stage startups.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {platformNow.map((item) => (
                <div
                  key={item.title}
                  className="premium-glass-card p-7 flex flex-col justify-between group"
                >
                  <div>
                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900/40 text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform">
                      <item.icon className="h-6 w-6" />
                    </div>
                    <h3 className="mb-2 text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-600 dark:text-blue-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400 font-medium">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Values Section */}
          <section className="mb-20 rounded-3xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-card/40 p-8 sm:p-12">
            <div className="text-center max-w-xl mx-auto mb-12">
              <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Operating Principles
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
                Our Core Values
              </h2>
            </div>
            
            <div className="grid gap-6 md:grid-cols-3">
              {values.map((v) => (
                <div key={v.title} className="premium-glass-card p-7">
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900/40 text-blue-600 dark:text-blue-400">
                    <v.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{v.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-zinc-400 font-medium leading-relaxed">{v.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* CTA Banner (StartupSync Gradient) */}
          <section className="rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 p-8 sm:p-14 text-center text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4 text-white">
                Build Your Startup Graph Today
              </h2>
              <p className="text-blue-100 text-sm sm:text-base font-medium mb-8 leading-relaxed">
                Create your profile in under 2 minutes, connect with ambitious builders, and turn your proof-of-work into real momentum.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/signup">
                  <Button className="h-12 rounded-full bg-white hover:bg-slate-100 text-blue-700 font-black px-8 shadow-md">
                    Create Free Account
                  </Button>
                </Link>
                <Link href="/features">
                  <Button variant="outline" className="h-12 rounded-full border-white/30 bg-white/10 hover:bg-white/20 text-white font-bold px-8 backdrop-blur-md">
                    Explore Features
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </section>

        </div>
      </main>

      <Footer />
    </div>
  );
}
