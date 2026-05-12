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
  Star,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Rocket,
    title: "Startup Profiles",
    description:
      "Create a stunning public page for your startup. Share your vision, stage, and tech stack with the ecosystem.",
  },
  {
    icon: Briefcase,
    title: "Job Board",
    description:
      "Post roles with equity options, salary ranges, and location preferences. Find talent that fits your culture.",
  },
  {
    icon: Users,
    title: "Founder Network",
    description:
      "Connect with founders building complementary products. Discover potential co-founders and advisors.",
  },
  {
    icon: MessageSquare,
    title: "Direct Messaging",
    description:
      "Real-time conversations with founders and candidates. No intermediaries, no friction.",
  },
  {
    icon: Globe,
    title: "Discovery Feed",
    description:
      "Browse startups by stage, industry, and tech stack. Find your next opportunity or collaborator.",
  },
  {
    icon: Shield,
    title: "Verified Profiles",
    description:
      "LinkedIn and GitHub integrations build trust. Know who you're connecting with.",
  },
];

const stats = [
  { value: "12,000+", label: "Founders" },
  { value: "3,400+", label: "Startups" },
  { value: "8,000+", label: "Jobs" },
  { value: "120k+", label: "Community Members" },
];

const trustedBy = [
  "Vercel", "Linear", "Notion", "GitHub", "Stripe", "Airbnb"
];

const categories = [
  "Artificial Intelligence", "SaaS", "Fintech", "Healthtech", "Edtech", "Web3"
];

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      {/* Background Blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px] animate-pulse-glow" />
        <div className="absolute top-[20%] -right-[10%] h-[400px] w-[400px] rounded-full bg-brand-500/5 blur-[100px] animate-pulse-glow" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-[10%] left-[20%] h-[600px] w-[600px] rounded-full bg-primary/5 blur-[130px] animate-pulse-glow" style={{ animationDelay: '4s' }} />
      </div>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border bg-background/50 backdrop-blur-sm px-4 py-1.5 text-sm font-medium animate-fade-in">
            <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-muted-foreground">The future of startup networking is here</span>
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-6xl font-bold leading-[1.05] tracking-tight sm:text-7xl lg:text-8xl animate-fade-in" style={{ animationDelay: '0.1s' }}>
            Discover <span className="brand-gradient">startups</span>.<br />
            Hire <span className="text-primary">builders</span>.<br />
            Build <span className="brand-gradient">together</span>.
          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-lg text-muted-foreground leading-relaxed sm:text-xl animate-fade-in" style={{ animationDelay: '0.2s' }}>
            The premier ecosystem for the next generation of founders. 
            From MVP to Exit, find everything you need to build and scale.
          </p>

          <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row sm:justify-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <Link href="/startups">
              <Button size="lg" className="h-14 px-10 rounded-full text-lg font-semibold shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all">
                Explore Startups
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline" className="h-14 px-10 rounded-full text-lg font-semibold bg-background/50 backdrop-blur-sm">
                Post a Startup
              </Button>
            </Link>
          </div>

          {/* Metrics */}
          <div className="mt-24 grid grid-cols-2 gap-8 md:grid-cols-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            {stats.map((stat) => (
              <div key={stat.label} className="group flex flex-col items-center">
                <p className="font-[family-name:var(--font-display)] text-4xl font-bold text-foreground group-hover:text-primary transition-colors">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm font-medium text-muted-foreground uppercase tracking-widest">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trusted By */}
      <section className="py-12 border-y bg-muted/20">
        <div className="mx-auto max-w-7xl px-6">
          <p className="text-center text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-8">
            Powering the next generation of builders from
          </p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            {trustedBy.map((brand) => (
              <span key={brand} className="text-2xl font-bold font-[family-name:var(--font-display)]">{brand}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Startups Section */}
      <section className="py-24 relative">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div className="max-w-2xl">
              <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl">
                Featured Startups
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Handpicked innovations making waves in the ecosystem right now.
              </p>
            </div>
            <Link href="/startups">
              <Button variant="ghost" className="group">
                View all startups <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="group relative rounded-3xl border bg-card p-8 transition-all hover:shadow-2xl hover:-translate-y-2 glass-dark">
                <div className="flex items-start justify-between">
                  <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Rocket className="h-7 w-7 text-primary" />
                  </div>
                  <div className="flex gap-2">
                    <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-500">Hiring</span>
                  </div>
                </div>
                <h3 className="mt-6 text-2xl font-bold group-hover:text-primary transition-colors">InnovateAI {i}</h3>
                <p className="mt-3 text-muted-foreground line-clamp-2">
                  Building the next generation of neural processing for decentralized autonomous networks.
                </p>
                <div className="mt-8 pt-8 border-t flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((u) => (
                      <div key={u} className="h-8 w-8 rounded-full border-2 border-background bg-muted" />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">Seed Stage</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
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

      {/* Features Grid */}
      <section className="py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl">
              Everything you need to grow
            </h2>
            <p className="mt-6 text-lg text-muted-foreground">
              From discovery to hiring, StartupSync gives founders every tool to
              build and scale their network.
            </p>
          </div>

          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, idx) => (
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

      {/* How it Works */}
      <section className="py-24 border-t">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight mb-8">
                How It Works
              </h2>
              <div className="space-y-12">
                {[
                  { step: "01", title: "Create your Profile", desc: "Showcase your startup or builder skills with a rich, verified profile." },
                  { step: "02", title: "Connect with the Ecosystem", desc: "Discover founders, investors, and talent through our intelligent matching." },
                  { step: "03", title: "Build and Scale", desc: "Launch features, post jobs, and get feedback from the community." }
                ].map((item) => (
                  <div key={item.step} className="flex gap-6">
                    <span className="text-4xl font-bold text-primary opacity-20 font-[family-name:var(--font-display)]">{item.step}</span>
                    <div>
                      <h4 className="text-xl font-bold mb-2">{item.title}</h4>
                      <p className="text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative aspect-square rounded-3xl bg-gradient-to-br from-primary/20 to-brand-500/20 glass-dark flex items-center justify-center overflow-hidden animate-float">
              <Zap className="h-40 w-40 text-primary opacity-20" />
              <div className="absolute inset-0 bg-grid-white/[0.02]" />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-muted/20">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold mb-16">Founder Stories</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-8 rounded-3xl border bg-background glass relative">
                <Star className="absolute top-8 right-8 h-5 w-5 text-yellow-500 fill-yellow-500" />
                <p className="text-lg italic text-muted-foreground mb-8">
                  "StartupSync helped us find our first 3 core hires and connect with our lead seed investor in under two weeks."
                </p>
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-muted" />
                  <div className="text-left">
                    <p className="font-bold">Sarah Chen</p>
                    <p className="text-sm text-muted-foreground">Founder @ InnovateAI</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Launch CTA */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-primary/10 -z-10" />
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight mb-8">
            Ready to join the ecosystem?
          </h2>
          <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            Create your profile in 2 minutes. Start discovering startups,
            posting jobs, and connecting with founders today.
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
