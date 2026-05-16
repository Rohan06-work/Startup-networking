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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "About StartupSync",
  description:
    "What StartupSync is today: founder profiles, startup discovery, hiring, messaging, and network visibility.",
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
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-6">
          {/* Hero */}
          <section className="mx-auto mb-28 max-w-4xl text-center">
            <h1 className="font-[family-name:var(--font-display)] text-6xl font-bold tracking-tight mb-8">
              Built for real startup execution, not surface-level networking
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              StartupSync is where founders and builders discover each other, connect directly, and move from
              profile views to real conversations and hiring outcomes.
            </p>
          </section>

          {/* What it is now */}
          <section className="mb-32">
            <div className="mb-14 text-center">
              <h2 className="text-4xl font-bold mb-4">What StartupSync is today</h2>
              <p className="text-lg text-muted-foreground">
                Current product capabilities available right now in the platform.
              </p>
            </div>
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {platformNow.map((item) => (
                <div
                  key={item.title}
                  className="rounded-3xl border bg-card/50 p-7 glass-dark transition-all hover:border-primary/45"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-3 text-xl font-bold">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Live Snapshot */}
          <section className="mb-36 rounded-[2.6rem] border bg-card/40 p-10 glass-dark">
            <div className="mb-8 max-w-2xl">
              <h2 className="mb-3 text-3xl font-bold">Live ecosystem snapshot</h2>
              <p className="text-muted-foreground">
                These numbers are pulled from the current database, not hardcoded marketing claims.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-border/70 bg-background/40 p-5">
                <p className="text-sm text-muted-foreground">Founder Profiles</p>
                <p className="mt-2 text-4xl font-bold">{foundersCount ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-background/40 p-5">
                <p className="text-sm text-muted-foreground">Published Startups</p>
                <p className="mt-2 text-4xl font-bold">{startupsCount ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-background/40 p-5">
                <p className="text-sm text-muted-foreground">Open Roles</p>
                <p className="mt-2 text-4xl font-bold">{openJobsCount ?? 0}</p>
              </div>
            </div>
          </section>

          {/* Values */}
          <section className="mb-36">
            <div className="text-center mb-20">
              <h2 className="text-4xl font-bold mb-4">How we build</h2>
              <p className="text-lg text-muted-foreground">Principles behind the product decisions.</p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {values.map((v) => (
                <div key={v.title} className="p-8 rounded-3xl border bg-card glass-dark hover:border-primary/50 transition-all group">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                    <v.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{v.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{v.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section className="mt-36 text-center">
            <h2 className="text-4xl font-bold mb-8">Build your startup graph</h2>
            <p className="mx-auto mb-12 max-w-2xl text-lg text-muted-foreground">
              Create your profile, connect with builders, and turn your network into real startup momentum.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/signup">
                <Button size="lg" className="h-14 rounded-full px-10 text-lg">
                  Create Free Account
                </Button>
              </Link>
              <Link href="/features">
                <Button size="lg" variant="ghost" className="h-14 rounded-full px-10 text-lg">
                  Explore Features <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
