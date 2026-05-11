import Link from "next/link";
import { 
  Rocket, MapPin, Users, Globe, Twitter, Github, Linkedin, 
  Briefcase, MessageSquare, Plus, ArrowRight, CheckCircle2,
  Calendar, Zap, TrendingUp, Award
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

const timeline = [
  { date: "May 2026", title: "Reached 10,000 active users", type: "growth" },
  { date: "Mar 2026", title: "Raised $2.5M Seed Funding", type: "funding" },
  { date: "Jan 2026", title: "Launched Public Beta", type: "product" },
  { date: "Nov 2025", title: "First 100 paying customers", type: "growth" },
];

export default function StartupDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header Section */}
          <div className="flex flex-col lg:flex-row gap-12 items-start mb-20">
            <div className="h-32 w-32 rounded-3xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
              <Rocket className="h-16 w-16 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <h1 className="text-5xl font-bold font-[family-name:var(--font-display)]">InnovateAI</h1>
                <span className="rounded-full bg-green-500/10 px-4 py-1 text-sm font-medium text-green-500 border border-green-500/20">
                  Hiring
                </span>
                <span className="rounded-full bg-blue-500/10 px-4 py-1 text-sm font-medium text-blue-500 border border-blue-500/20">
                  Verified
                </span>
              </div>
              <p className="text-xl text-muted-foreground max-w-3xl mb-8 leading-relaxed">
                Building the next generation of neural processing for decentralized autonomous networks. 
                We're on a mission to make AI truly accessible and sovereign.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="rounded-full px-8">Follow Startup</Button>
                <Button size="lg" variant="outline" className="rounded-full px-8">
                  Visit Website <Globe className="ml-2 h-4 w-4" />
                </Button>
                <div className="flex gap-2 items-center px-4">
                  <Link href="#" className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors">
                    <Twitter className="h-5 w-5" />
                  </Link>
                  <Link href="#" className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors">
                    <Github className="h-5 w-5" />
                  </Link>
                  <Link href="#" className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors">
                    <Linkedin className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-12">
            {/* Left Column: Details & Timeline */}
            <div className="lg:col-span-2 space-y-12">
              {/* About Section */}
              <section className="p-8 rounded-3xl border bg-card/50 glass-dark">
                <h2 className="text-2xl font-bold mb-6">About the Startup</h2>
                <div className="prose prose-zinc dark:prose-invert max-w-none text-muted-foreground">
                  <p className="mb-4">
                    InnovateAI is at the forefront of the decentralized AI revolution. By leveraging advanced neural architectures and zero-knowledge proofs, we're building a network where computations are private, verifiable, and extremely fast.
                  </p>
                  <p>
                    Founded in late 2025 by a team of researchers from Stanford and MIT, we've quickly grown to a team of 15 world-class engineers and designers.
                  </p>
                </div>
              </section>

              {/* Building in Public Timeline */}
              <section className="p-8 rounded-3xl border bg-card/50 glass-dark">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold">Building in Public</h2>
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-primary before:to-transparent">
                  {timeline.map((item, idx) => (
                    <div key={idx} className="relative flex items-center gap-8 pl-12 group">
                      <div className="absolute left-0 flex h-10 w-10 items-center justify-center rounded-full bg-background border-2 border-primary group-hover:scale-110 transition-transform">
                        <div className="h-3 w-3 rounded-full bg-primary" />
                      </div>
                      <div className="flex-1">
                        <span className="text-sm font-semibold text-primary">{item.date}</span>
                        <h4 className="text-xl font-bold mt-1">{item.title}</h4>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Team Section */}
              <section className="p-8 rounded-3xl border bg-card/50 glass-dark">
                <h2 className="text-2xl font-bold mb-8">Founders & Team</h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  {[1, 2].map((i) => (
                    <Link href={`/founders/${i}`} key={i} className="group flex items-center gap-4 p-4 rounded-2xl border bg-background/50 hover:bg-muted transition-all">
                      <div className="h-16 w-16 rounded-xl bg-muted overflow-hidden" />
                      <div>
                        <p className="font-bold text-lg group-hover:text-primary transition-colors">Founder Name {i}</p>
                        <p className="text-sm text-muted-foreground">Co-Founder & CTO</p>
                      </div>
                      <ArrowRight className="ml-auto h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Column: Stats & Jobs */}
            <div className="space-y-8">
              {/* Stats Card */}
              <div className="p-8 rounded-3xl border bg-card shadow-xl">
                <h3 className="text-lg font-bold mb-6">Startup Metrics</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Zap className="h-4 w-4" /> Stage
                    </span>
                    <span className="font-bold">Seed</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Users className="h-4 w-4" /> Team Size
                    </span>
                    <span className="font-bold">15 Builders</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <MapPin className="h-4 w-4" /> HQ
                    </span>
                    <span className="font-bold text-right">San Francisco, CA</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Calendar className="h-4 w-4" /> Founded
                    </span>
                    <span className="font-bold">Oct 2025</span>
                  </div>
                </div>
              </div>

              {/* Hiring Card */}
              <div className="p-8 rounded-3xl border border-primary/20 bg-primary/5">
                <div className="flex items-center gap-2 mb-6 text-primary">
                  <Briefcase className="h-6 w-6" />
                  <h3 className="text-lg font-bold">Open Roles</h3>
                </div>
                <div className="space-y-4">
                  {["Senior Frontend Engineer", "AI Research Scientist", "Product Designer"].map((job) => (
                    <Link key={job} href="/jobs/1" className="block group p-4 rounded-xl border bg-background/50 hover:border-primary transition-all">
                      <p className="font-bold group-hover:text-primary transition-colors">{job}</p>
                      <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                        <span>Remote</span>
                        <span>$140k - $180k</span>
                      </div>
                    </Link>
                  ))}
                </div>
                <Button className="w-full mt-6 rounded-xl">View All Roles</Button>
              </div>

              {/* Tags */}
              <div className="p-8 rounded-3xl border bg-card">
                <h3 className="text-lg font-bold mb-4">Tech Stack</h3>
                <div className="flex flex-wrap gap-2">
                  {["Rust", "React", "PyTorch", "Solidity", "Kubernetes", "Next.js"].map((tag) => (
                    <span key={tag} className="px-3 py-1 rounded-full bg-muted text-xs font-medium">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
