import { Rocket, Target, Users, Heart, Zap, Globe, Shield, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import Link from "next/link";

const values = [
  { icon: Heart, title: "Builders First", desc: "We build for the people who spend their nights and weekends creating something from nothing." },
  { icon: Zap, title: "Radical Speed", desc: "Startups move fast. We move faster. Our platform is built for momentum and rapid execution." },
  { icon: Shield, title: "Unwavering Trust", desc: "Verification and identity are at our core. We build the infrastructure for trust in the ecosystem." },
  { icon: Globe, title: "Global Vision", desc: "The next big thing can come from anywhere. We bridge the gap between global talent and opportunity." },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-6">
          {/* Hero */}
          <section className="text-center max-w-4xl mx-auto mb-32">
            <h1 className="font-[family-name:var(--font-display)] text-6xl font-bold tracking-tight mb-8">
              We're on a mission to accelerate the <span className="brand-gradient">startup ecosystem</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Founded in 2025, StartupSync was built out of a simple frustration: networking for founders is broken. 
              We're building the infrastructure for builders to discover, connect, and hire without the noise.
            </p>
          </section>

          {/* Story Section */}
          <section className="grid lg:grid-cols-2 gap-20 items-center mb-40">
            <div className="relative aspect-square rounded-[3rem] bg-muted overflow-hidden glass-dark">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-brand-500/20" />
              <div className="absolute inset-0 flex items-center justify-center p-12 text-center">
                <blockquote className="text-2xl font-medium italic text-primary-foreground/80">
                  "The most valuable asset in the startup world isn't capital—it's the network of people you build with."
                </blockquote>
              </div>
            </div>
            <div>
              <h2 className="text-4xl font-bold mb-8">Our Story</h2>
              <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
                <p>
                  StartupSync started as a small group of founders in San Francisco sharing a spreadsheet of trusted engineers and co-founders. We realized that while LinkedIn was for everyone, it wasn't for *builders*.
                </p>
                <p>
                  We wanted a place where "Proof of Work" mattered more than job titles. Where a student's side project could be discovered by a top-tier founder. Where hiring for equity wasn't an edge case, but a core feature.
                </p>
                <p>
                  Today, StartupSync supports over 12,000 founders across 40 countries, helping them find their first hires, their first investors, and their first customers.
                </p>
              </div>
            </div>
          </section>

          {/* Values */}
          <section className="mb-40">
            <div className="text-center mb-20">
              <h2 className="text-4xl font-bold mb-4">Our Values</h2>
              <p className="text-lg text-muted-foreground">The principles that guide every feature we build.</p>
            </div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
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

          {/* Stats Bar */}
          <section className="p-12 rounded-[3rem] bg-primary text-primary-foreground relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-10">
              <Rocket className="h-64 w-64" />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-center relative z-10">
              {[
                { label: "Founded", value: "2025" },
                { label: "Countries", value: "40+" },
                { label: "Startups", value: "3.4k" },
                { label: "Jobs Posted", value: "8,000+" }
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-4xl font-bold mb-2">{stat.value}</p>
                  <p className="text-sm font-medium uppercase tracking-widest opacity-70">{stat.label}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Team CTA */}
          <section className="mt-40 text-center">
            <h2 className="text-4xl font-bold mb-8">Join the mission</h2>
            <p className="text-lg text-muted-foreground mb-12 max-w-2xl mx-auto">
              We're always looking for engineers, designers, and builders who are passionate about the startup ecosystem.
            </p>
            <Link href="/careers">
              <Button size="lg" className="rounded-full px-10 h-14 text-lg">View Open Roles</Button>
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
