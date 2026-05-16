import Link from "next/link";
import {
  Rocket,
  Briefcase,
  Users,
  MessageSquare,
  ArrowRight,
  Zap,
  Globe,
  Shield,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { LiveStats } from "@/components/marketing/LiveStats";

const features = [
  {
    icon: Rocket,
    title: "Startup Profiles",
    description:
      "Create a public page for your startup with your stage, stack, and traction updates.",
  },
  {
    icon: Briefcase,
    title: "Job Board",
    description:
      "Post roles with salary and equity details. Attract builders aligned with your mission.",
  },
  {
    icon: Users,
    title: "Founder Network",
    description:
      "Connect with founders building complementary products and discover collaboration opportunities.",
  },
  {
    icon: MessageSquare,
    title: "Direct Messaging",
    description:
      "Real-time conversations with founders and candidates without platform friction.",
  },
  {
    icon: Globe,
    title: "Discovery Feed",
    description:
      "Browse startups by stage, industry, and hiring status in one place.",
  },
  {
    icon: Shield,
    title: "Verified Profiles",
    description:
      "Build trust through richer profiles and authentic activity history.",
  },
];

const categories = [
  "Artificial Intelligence", "SaaS", "Fintech", "Healthtech", "Edtech", "Web3"
];

export default async function LandingPage() {
  const supabase = await createClient();

  const [
    { count: foundersCount },
    { count: startupsCount },
    { count: jobsCount },
    { count: communityCount },
    { data: featuredStartups },
  ] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "founder"),
    supabase.from("startups").select("id", { count: "exact", head: true }).eq("is_published", true),
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase
      .from("startups")
      .select("id, slug, name, tagline, stage, logo_url")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(3),
  ]);
  const featured = (featuredStartups ?? []) as Array<{
    id: string;
    slug: string | null;
    name: string;
    tagline: string | null;
    stage: string | null;
    logo_url: string | null;
  }>;

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px] animate-pulse-glow" />
        <div className="absolute top-[20%] -right-[10%] h-[400px] w-[400px] rounded-full bg-brand-500/5 blur-[100px] animate-pulse-glow" style={{ animationDelay: "2s" }} />
        <div className="absolute bottom-[10%] left-[20%] h-[600px] w-[600px] rounded-full bg-primary/5 blur-[130px] animate-pulse-glow" style={{ animationDelay: "4s" }} />
      </div>

      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border bg-background/50 backdrop-blur-sm px-4 py-1.5 text-sm font-medium animate-fade-in">
            <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-muted-foreground">Live network activity</span>
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-6xl font-bold leading-[1.05] tracking-tight sm:text-7xl lg:text-8xl animate-fade-in" style={{ animationDelay: "0.1s" }}>
            Discover <span className="brand-gradient">startups</span>.<br />
            Hire <span className="text-primary">builders</span>.<br />
            Build <span className="brand-gradient">together</span>.
          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-lg text-muted-foreground leading-relaxed sm:text-xl animate-fade-in" style={{ animationDelay: "0.2s" }}>
            Real founders, real startups, real jobs. Every metric below comes directly from live platform data.
          </p>

          <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row sm:justify-center animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <Link href="/dashboard/feed">
              <Button size="lg" className="h-14 px-10 rounded-full text-lg font-semibold shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all bg-brand-600">
                Go to Feed
              </Button>
            </Link>
            <Link href="/startups">
              <Button size="lg" variant="outline" className="h-14 px-10 rounded-full text-lg font-semibold bg-background/50 backdrop-blur-sm">
                Explore Startups
              </Button>
            </Link>
          </div>

          <LiveStats
            initial={{
              founders: foundersCount ?? 0,
              startups: startupsCount ?? 0,
              jobs: jobsCount ?? 0,
              community: communityCount ?? 0,
            }}
          />

          <div className="mt-20 mx-auto max-w-5xl relative animate-fade-in" style={{ animationDelay: "0.5s" }}>
            <div className="absolute inset-0 -top-8 -bottom-8 rounded-[2.5rem] bg-gradient-to-b from-primary/20 to-transparent blur-2xl" />
            <div className="relative rounded-2xl border border-white/10 bg-background/50 p-2 shadow-2xl backdrop-blur-sm">
              <img src="/images/hero_dashboard.png" alt="StartupSync Dashboard" className="rounded-xl border border-white/5 object-cover w-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 relative">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div className="max-w-2xl">
              <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl">
                Latest Published Startups
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Freshly published companies from the network.
              </p>
            </div>
            <Link href="/startups">
              <Button variant="ghost" className="group">
                View all startups <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((startup) => (
              <Link key={startup.id} href={`/startups/${startup.id}`} className="group relative rounded-3xl border bg-card p-8 transition-all hover:shadow-2xl hover:-translate-y-2 glass-dark">
                <div className="flex items-start justify-between">
                  <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Rocket className="h-7 w-7 text-primary" />
                  </div>
                  {startup.stage && (
                    <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-500 uppercase">
                      {startup.stage}
                    </span>
                  )}
                </div>
                <h3 className="mt-6 text-2xl font-bold group-hover:text-primary transition-colors">{startup.name}</h3>
                <p className="mt-3 text-muted-foreground line-clamp-2">
                  {startup.tagline || "No tagline yet."}
                </p>
                <div className="mt-8 pt-8 border-t flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">View details</span>
                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                </div>
              </Link>
            ))}
          </div>

          {featured.length === 0 && (
            <div className="rounded-2xl border bg-card/70 p-8 text-center text-muted-foreground">
              No published startups yet.
            </div>
          )}
        </div>
      </section>

      <section className="py-24 bg-muted/30">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight">Browse by Category</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link key={cat} href={`/startups?category=${cat}`} className="group p-6 rounded-2xl border bg-background hover:bg-primary transition-all duration-300 text-center">
                <span className="text-sm font-semibold group-hover:text-primary-foreground transition-colors">{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl">
                Everything you need to grow
              </h2>
              <p className="mt-6 text-lg text-muted-foreground">
                From discovery to hiring, StartupSync gives founders every tool to
                build and scale their network.
              </p>
            </div>
            <div className="relative h-[400px] w-full rounded-3xl overflow-hidden border border-white/10 shadow-2xl glass-dark">
              <img src="/images/feature_connections.png" alt="Network connections" className="object-cover w-full h-full opacity-80 mix-blend-screen" />
            </div>
          </div>

          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="group relative">
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-all group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon className="h-7 w-7" />
                </div>
                <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-primary/10 -z-10" />
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight mb-8">
            Ready to join the ecosystem?
          </h2>
          <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            Create your profile, publish your startup, and connect with real builders.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="h-14 px-10 rounded-full text-lg shadow-xl shadow-primary/20">
                Get started for free
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="h-14 px-10 rounded-full text-lg">
                Talk to Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
