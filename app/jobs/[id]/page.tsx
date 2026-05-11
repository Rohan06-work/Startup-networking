import Link from "next/link";
import { 
  Briefcase, MapPin, DollarSign, Zap, Clock, ArrowRight, 
  ChevronLeft, Share2, Globe, Github, Twitter, CheckCircle2,
  Rocket, Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

export default function JobDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-5xl px-6">
          {/* Back Button */}
          <Link href="/jobs" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-12 group">
            <ChevronLeft className="mr-1 h-4 w-4 transition-transform group-hover:-translate-x-1" />
            Back to all jobs
          </Link>

          {/* Job Header */}
          <div className="flex flex-col lg:flex-row gap-8 items-start justify-between mb-12">
            <div className="flex gap-6 items-start">
              <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                <Rocket className="h-10 w-10 text-primary" />
              </div>
              <div>
                <h1 className="text-4xl font-bold font-[family-name:var(--font-display)] mb-4">Senior Frontend Engineer</h1>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <Link href="/startups/1" className="text-xl font-semibold text-primary hover:underline transition-all">InnovateAI</Link>
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="h-4 w-4" /> Remote
                  </span>
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="h-4 w-4" /> Posted 2 hours ago
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-4 w-full lg:w-auto">
              <Button size="lg" className="flex-1 lg:flex-none rounded-full px-10 shadow-lg shadow-primary/20">Apply Now</Button>
              <Button size="lg" variant="outline" className="rounded-full px-6">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-8 rounded-3xl border bg-muted/20 mb-12">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Salary Range</p>
              <p className="text-lg font-bold">$140k - $190k</p>
            </div>
            <div className="space-y-1 border-l pl-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Equity Range</p>
              <p className="text-lg font-bold text-green-500">0.1% - 0.5%</p>
            </div>
            <div className="space-y-1 border-l pl-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Experience</p>
              <p className="text-lg font-bold">5+ Years</p>
            </div>
            <div className="space-y-1 border-l pl-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Job Type</p>
              <p className="text-lg font-bold">Full-time</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-12">
            {/* Left Column: Description */}
            <div className="lg:col-span-2 space-y-12">
              <section className="prose prose-zinc dark:prose-invert max-w-none">
                <h2 className="text-2xl font-bold mb-6">About the Role</h2>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  InnovateAI is looking for a Senior Frontend Engineer to lead the development of our core dashboard and decentralized explorer. You'll be responsible for building high-performance, secure, and beautiful user interfaces that interact with our neural network infrastructure.
                </p>
                
                <h3 className="text-xl font-bold mb-4">What you'll do</h3>
                <ul className="space-y-4 text-muted-foreground list-none pl-0">
                  <li className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    Architect and build reusable React components for our global design system.
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    Optimize application performance for large-scale data visualization.
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    Collaborate with AI researchers to translate complex models into intuitive interfaces.
                  </li>
                </ul>

                <h3 className="text-xl font-bold mt-10 mb-4">Requirements</h3>
                <ul className="space-y-4 text-muted-foreground list-none pl-0">
                  <li className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    5+ years of experience with React, TypeScript, and modern CSS.
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    Deep understanding of web performance and accessibility.
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    Experience with real-time data and WebSockets.
                  </li>
                </ul>
              </section>

              {/* Company Section */}
              <section className="p-8 rounded-3xl border bg-card glass-dark">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-xl bg-muted flex items-center justify-center">
                      <Rocket className="h-7 w-7 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">InnovateAI</h3>
                      <p className="text-sm text-muted-foreground">Artificial Intelligence • 15 Builders</p>
                    </div>
                  </div>
                  <Link href="/startups/1">
                    <Button variant="outline" className="rounded-full">View Profile</Button>
                  </Link>
                </div>
                <p className="text-muted-foreground mb-6">
                  InnovateAI is building the next generation of neural processing for decentralized autonomous networks.
                </p>
                <div className="flex gap-4">
                  <div className="flex items-center gap-1.5 text-sm font-medium text-primary">
                    <Globe className="h-4 w-4" /> Website
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-medium text-primary">
                    <Twitter className="h-4 w-4" /> Twitter
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column: Sidebar */}
            <div className="space-y-8">
              <div className="p-8 rounded-3xl border bg-card shadow-xl sticky top-32">
                <h3 className="text-lg font-bold mb-6">Apply for this role</h3>
                <p className="text-sm text-muted-foreground mb-8">
                  Submit your application through StartupNet to get direct access to the hiring founders.
                </p>
                <Button className="w-full h-12 rounded-xl mb-4">Apply Now</Button>
                <Button variant="outline" className="w-full h-12 rounded-xl">Save for later</Button>
                
                <div className="mt-8 pt-8 border-t space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Applications</span>
                    <span className="font-bold">45</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Views</span>
                    <span className="font-bold">1.2k</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Hiring Manager</span>
                    <span className="font-bold">Sarah Chen</span>
                  </div>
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
