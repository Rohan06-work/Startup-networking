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

export const metadata: Metadata = {
  title: "About StartupSync — Decentralized Ecosystem Network for Founders",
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
        .eq("role", "founder"),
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
          <section className="mx-auto mb-28 max-w-4xl text-center">
            <span className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-400">
              <Sparkles className="h-3.5 w-3.5" /> Our Mission
            </span>
            <h1 className="font-display text-gradient text-5xl md:text-7xl font-black tracking-tight leading-[1.05] mb-8">
              Built for real startup execution, not surface-level networking.
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              StartupSync is where founders and builders discover each other, connect directly, and move from
              profile views to real conversations and hiring outcomes.
            </p>
          </section>

          {/* Our Story */}
          <section className="mb-32">
            <div className="mb-14 text-center">
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50/80 dark:border-violet-900/40 dark:bg-violet-950/40 px-3 py-1 text-xs font-bold text-violet-700 dark:text-violet-400 uppercase tracking-widest font-display">
                Our Story
              </span>
              <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl mb-4">Born from frustration</h2>
              <p className="mx-auto max-w-2xl text-base text-muted-foreground font-medium leading-relaxed">
                We built StartupSync because we were tired of fragmented startup ecosystems. Existing platforms optimized for performative posting rather than genuine connection and execution. We wanted a place where the work speaks for itself.
              </p>
            </div>
            
            <div className="saas-card p-10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 blur-[80px] rounded-full pointer-events-none" />
              <div className="relative z-10">
                <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                  {[
                    { date: "May 2026", title: "v1.0 Launch", desc: "Core platform with profiles and messaging" },
                    { date: "May 2026", title: "v1.2 Release", desc: "Google Auth integration for seamless onboarding" },
                    { date: "May 2026", title: "v2.0 Release", desc: "AI Job Autopilot introduced" },
                    { date: "June 2026", title: "v2.1 Release", desc: "AI Pitch Validator added for founders" },
                    { date: "June 2026", title: "v2.3 Release", desc: "Platform-wide UI overhaul and premium redesign" }
                  ].map((item, i) => (
                    <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm relative z-10">
                        <div className="w-2 h-2 rounded-full bg-current" />
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] saas-card p-5 group-hover:-translate-y-1 transition-transform">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
                          <h4 className="font-bold text-foreground text-lg">{item.title}</h4>
                          <span className="text-xs font-bold text-violet-600 dark:text-violet-400">{item.date}</span>
                        </div>
                        <p className="text-sm text-muted-foreground font-medium">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* What it is now */}
          <section className="mb-32">
            <div className="mb-14 text-center">
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 dark:border-emerald-900/40 dark:bg-emerald-950/40 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest font-display">
                Feature Set
              </span>
              <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl mb-4">What StartupSync is today</h2>
              <p className="text-sm text-muted-foreground font-semibold">
                Current product capabilities available right now in the platform.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {platformNow.map((item) => (
                <div
                  key={item.title}
                  className="saas-card saas-card-hover group p-7 text-left"
                >
                  <div className="absolute -right-6 -bottom-6 h-20 w-20 rounded-full bg-blue-500/5 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 shadow-sm transition-all duration-300 group-hover:scale-105 relative z-10">
                    <item.icon className="h-5.5 w-5.5 transition-transform duration-300 group-hover:rotate-6" />
                  </div>
                  <h3 className="mb-3 text-lg font-bold text-foreground relative z-10">{item.title}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground font-semibold relative z-10">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Live Snapshot */}
          <section className="mb-36 rounded-[2.2rem] border border-blue-500/20 bg-blue-500/[0.02] dark:bg-blue-950/[0.04] p-10 backdrop-blur-md shadow-[0_12px_45px_-30px_rgba(37,99,235,0.12)] text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 blur-[70px] rounded-full pointer-events-none" />
            <div className="mb-10 max-w-2xl relative z-10">
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 dark:border-indigo-900/40 dark:bg-indigo-950/40 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest font-display">
                Data Verification
              </span>
              <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-4xl mb-3">Live ecosystem snapshot</h2>
              <p className="text-xs text-muted-foreground font-semibold">
                These numbers are pulled directly from the active database in real-time, not static claims.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 relative z-10">
              <div className="premium-card p-6 text-left">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest font-display">Founder Profiles</p>
                <p className="mt-4 font-display text-4xl font-black text-slate-900 dark:text-white tracking-tight">{foundersCount ?? 0}</p>
              </div>
              <div className="premium-card p-6 text-left">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest font-display">Published Startups</p>
                <p className="mt-4 font-display text-4xl font-black text-slate-900 dark:text-white tracking-tight">{startupsCount ?? 0}</p>
              </div>
              <div className="premium-card p-6 text-left">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest font-display">Open Roles</p>
                <p className="mt-4 font-display text-4xl font-black text-slate-900 dark:text-white tracking-tight">{openJobsCount ?? 0}</p>
              </div>
            </div>
          </section>

          {/* Values */}
          <section className="mb-36">
            <div className="text-center mb-20">
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50/80 dark:border-amber-900/40 dark:bg-amber-950/40 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest font-display">
                Our Creed
              </span>
              <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl mb-4">How we build</h2>
              <p className="text-sm text-muted-foreground font-semibold">Principles guiding all product decisions.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {values.map((v) => (
                <div key={v.title} className="saas-card saas-card-hover group p-8 text-left">
                  <div className="absolute -right-6 -bottom-6 h-20 w-20 rounded-full bg-blue-500/5 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 shadow-sm transition-all duration-300 group-hover:scale-105 relative z-10">
                    <v.icon className="h-6 w-6 transition-transform duration-300 group-hover:rotate-6" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-foreground relative z-10 mb-3">{v.title}</h3>
                  <p className="text-xs text-muted-foreground font-semibold leading-relaxed relative z-10">{v.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Team */}
          <section className="mb-36">
            <div className="text-center mb-14">
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-widest font-display">
                The Builders
              </span>
              <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl mb-4">Meet the Team</h2>
              <p className="text-sm text-muted-foreground font-semibold">
                The people behind the platform.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { initials: "RK", role: "CEO & Co-founder", quote: "Building the future of startup networking" },
                { initials: "SP", role: "CTO & Co-founder", quote: "Obsessed with developer experience" },
                { initials: "AM", role: "Head of Design", quote: "Crafting premium digital experiences" },
                { initials: "NK", role: "Head of Growth", quote: "Scaling communities with data" }
              ].map((member, i) => (
                <div key={i} className="saas-card saas-card-hover p-8 text-center flex flex-col items-center">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-2xl font-black text-white shadow-lg mb-6">
                    {member.initials}
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-1">{member.initials}</h3>
                  <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-4">{member.role}</p>
                  <p className="text-sm text-muted-foreground italic font-medium leading-relaxed max-w-[200px]">
                    "{member.quote}"
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section className="mt-36 text-center max-w-4xl mx-auto rounded-[2.5rem] bg-gradient-to-r from-blue-950/10 to-indigo-950/10 border border-border/60 p-12 backdrop-blur-md relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-blue-500/5 blur-[90px] rounded-full pointer-events-none" />
            <h2 className="font-display text-gradient text-4xl font-black tracking-tight sm:text-5xl mb-6">Build your startup graph</h2>
            <p className="mx-auto mb-10 max-w-2xl text-base text-muted-foreground leading-relaxed font-semibold">
              Create your profile, connect with builders, and turn your network into real startup momentum.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row relative z-10">
              <Link href="/signup">
                <button className="btn-shine-effect h-14 rounded-2xl bg-blue-600 px-8 text-sm font-bold text-white shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all">
                  Create Free Account
                </button>
              </Link>
              <Link href="/features">
                <button className="btn-shine-effect h-14 rounded-2xl border border-border/80 bg-card/65 px-8 text-sm font-bold text-foreground shadow-sm backdrop-blur-md hover:bg-muted/50 transition-all flex items-center justify-center gap-1.5">
                  Explore Features <ArrowRight className="h-4.5 w-4.5" />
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
