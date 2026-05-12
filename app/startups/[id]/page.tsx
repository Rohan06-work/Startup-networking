"use client";

import Link from "next/link";
import { 
  Rocket, MapPin, Users, Globe, Twitter, Github, Linkedin, 
  Briefcase, MessageSquare, Plus, ArrowRight, CheckCircle2,
  Calendar, Zap, TrendingUp, Award, Share2, ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { motion } from "framer-motion";

const timeline = [
  { date: "May 2026", title: "Reached 10,000 active users", type: "growth" },
  { date: "Mar 2026", title: "Raised $2.5M Seed Funding", type: "funding" },
  { date: "Jan 2026", title: "Launched Public Beta", type: "product" },
  { date: "Nov 2025", title: "First 100 paying customers", type: "growth" },
];

export default function StartupDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="flex min-h-screen flex-col bg-background relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-brand-500/10 via-purple-500/5 to-transparent pointer-events-none" />
      <div className="absolute top-[-200px] right-[-100px] w-[800px] h-[800px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <Navbar />
      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col lg:flex-row gap-10 items-start mb-20"
          >
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 to-purple-600 rounded-[2rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
              <div className="relative h-36 w-36 rounded-3xl bg-background border border-white/10 flex items-center justify-center shrink-0 glass-panel">
                <Rocket className="h-16 w-16 text-brand-400 group-hover:scale-110 transition-transform duration-300" />
              </div>
            </div>
            
            <div className="flex-1 w-full">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div className="flex flex-wrap items-center gap-4">
                  <h1 className="text-5xl font-bold tracking-tight text-white">InnovateAI</h1>
                  <span className="rounded-full bg-green-500/10 px-4 py-1 text-sm font-semibold text-green-400 border border-green-500/20">
                    Hiring
                  </span>
                  <span className="rounded-full bg-blue-500/10 px-4 py-1 text-sm font-semibold text-blue-400 border border-blue-500/20 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Verified
                  </span>
                </div>
                <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/5 text-muted-foreground hover:text-white transition-colors">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>
              
              <p className="text-xl text-muted-foreground max-w-3xl mb-8 leading-relaxed">
                Building the next generation of neural processing for decentralized autonomous networks. 
                We're on a mission to make AI truly accessible and sovereign.
              </p>
              
              <div className="flex flex-wrap items-center gap-4">
                <Button size="lg" className="rounded-xl px-8 bg-white text-zinc-950 hover:bg-zinc-200 shadow-lg hover:shadow-white/20 transition-all font-semibold">
                  Follow Startup
                </Button>
                <Button size="lg" variant="outline" className="rounded-xl px-8 border-white/10 hover:bg-white/5 text-white">
                  Visit Website <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
                <div className="flex gap-2 items-center ml-auto lg:ml-4">
                  <Link href="#" className="h-12 w-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-all interactive-scale">
                    <Twitter className="h-5 w-5" />
                  </Link>
                  <Link href="#" className="h-12 w-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-all interactive-scale">
                    <Github className="h-5 w-5" />
                  </Link>
                  <Link href="#" className="h-12 w-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-all interactive-scale">
                    <Linkedin className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column: Details & Timeline */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-2 space-y-8"
            >
              {/* About Section */}
              <section className="p-8 md:p-10 rounded-[2.5rem] glass-panel relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <h2 className="text-2xl font-bold mb-6 text-white relative z-10">About the Startup</h2>
                <div className="prose prose-zinc dark:prose-invert max-w-none text-muted-foreground leading-relaxed relative z-10">
                  <p className="mb-6 text-lg">
                    InnovateAI is at the forefront of the decentralized AI revolution. By leveraging advanced neural architectures and zero-knowledge proofs, we're building a network where computations are private, verifiable, and extremely fast.
                  </p>
                  <p className="text-lg">
                    Founded in late 2025 by a team of researchers from Stanford and MIT, we've quickly grown to a team of 15 world-class engineers and designers on a mission to democratize artificial general intelligence.
                  </p>
                </div>
              </section>

              {/* Building in Public Timeline */}
              <section className="p-8 md:p-10 rounded-[2.5rem] glass-panel">
                <div className="flex items-center justify-between mb-10">
                  <h2 className="text-2xl font-bold text-white">Building in Public</h2>
                  <div className="h-10 w-10 rounded-full bg-brand-500/10 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-brand-400" />
                  </div>
                </div>
                <div className="relative space-y-10 before:absolute before:inset-0 before:ml-[1.4rem] before:h-full before:w-[2px] before:bg-gradient-to-b before:from-brand-500/50 before:to-transparent">
                  {timeline.map((item, idx) => (
                    <motion.div 
                      key={idx} 
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      className="relative flex items-start gap-8 pl-14 group"
                    >
                      <div className="absolute left-0 flex h-12 w-12 items-center justify-center rounded-full bg-background border-[3px] border-brand-500 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                        <div className="h-3 w-3 rounded-full bg-brand-400" />
                      </div>
                      <div className="flex-1 pt-1">
                        <span className="text-sm font-bold text-brand-400 uppercase tracking-wider">{item.date}</span>
                        <h4 className="text-xl font-bold mt-2 text-white group-hover:text-brand-300 transition-colors">{item.title}</h4>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* Team Section */}
              <section className="p-8 md:p-10 rounded-[2.5rem] glass-panel">
                <h2 className="text-2xl font-bold mb-8 text-white">Founders & Team</h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  {[1, 2].map((i) => (
                    <Link href={`/founders/${i}`} key={i} className="group flex items-center gap-4 p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-white/10 transition-all">
                      <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-brand-500/20 to-purple-500/20 overflow-hidden" />
                      <div>
                        <p className="font-bold text-lg text-white group-hover:text-brand-400 transition-colors">Founder Name {i}</p>
                        <p className="text-sm text-muted-foreground mt-1">Co-Founder & CTO</p>
                      </div>
                      <ArrowRight className="ml-auto h-5 w-5 text-muted-foreground group-hover:text-white group-hover:translate-x-1 transition-all" />
                    </Link>
                  ))}
                </div>
              </section>
            </motion.div>

            {/* Right Column: Stats & Jobs */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="space-y-8"
            >
              {/* Stats Card */}
              <div className="p-8 rounded-[2rem] glass-panel relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 blur-[50px] rounded-full" />
                <h3 className="text-xl font-bold mb-8 text-white">Startup Metrics</h3>
                <div className="space-y-6 relative z-10">
                  <div className="flex items-center justify-between pb-4 border-b border-white/5">
                    <span className="text-muted-foreground flex items-center gap-3">
                      <Zap className="h-4 w-4 text-brand-400" /> Stage
                    </span>
                    <span className="font-semibold text-white bg-white/5 px-3 py-1 rounded-lg">Seed</span>
                  </div>
                  <div className="flex items-center justify-between pb-4 border-b border-white/5">
                    <span className="text-muted-foreground flex items-center gap-3">
                      <Users className="h-4 w-4 text-brand-400" /> Team Size
                    </span>
                    <span className="font-semibold text-white">15 Builders</span>
                  </div>
                  <div className="flex items-center justify-between pb-4 border-b border-white/5">
                    <span className="text-muted-foreground flex items-center gap-3">
                      <MapPin className="h-4 w-4 text-brand-400" /> HQ
                    </span>
                    <span className="font-semibold text-white text-right">San Francisco</span>
                  </div>
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-muted-foreground flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-brand-400" /> Founded
                    </span>
                    <span className="font-semibold text-white">Oct 2025</span>
                  </div>
                </div>
              </div>

              {/* Hiring Card */}
              <div className="p-8 rounded-[2rem] bg-gradient-to-br from-brand-500/10 to-purple-600/5 border border-brand-500/20 relative overflow-hidden group">
                <div className="absolute inset-0 bg-brand-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="flex items-center gap-3 mb-8 text-brand-400 relative z-10">
                  <Briefcase className="h-6 w-6" />
                  <h3 className="text-xl font-bold text-white">Open Roles</h3>
                </div>
                <div className="space-y-4 relative z-10">
                  {["Senior Frontend Engineer", "AI Research Scientist", "Product Designer"].map((job) => (
                    <Link key={job} href="/jobs/1" className="block p-5 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-brand-500/10 hover:border-brand-500/30 transition-all">
                      <p className="font-bold text-white group-hover:text-brand-300 transition-colors">{job}</p>
                      <div className="flex justify-between mt-3 text-sm font-medium text-muted-foreground">
                        <span className="bg-white/5 px-2 py-1 rounded-md">Remote</span>
                        <span className="text-brand-400">$140k - $180k</span>
                      </div>
                    </Link>
                  ))}
                </div>
                <Button className="w-full mt-6 rounded-xl bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/20 font-semibold relative z-10">
                  View All Roles
                </Button>
              </div>

              {/* Tags */}
              <div className="p-8 rounded-[2rem] glass-panel">
                <h3 className="text-xl font-bold mb-6 text-white">Tech Stack</h3>
                <div className="flex flex-wrap gap-2.5">
                  {["Rust", "React", "PyTorch", "Solidity", "Kubernetes", "Next.js"].map((tag) => (
                    <span key={tag} className="px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-sm font-medium text-white hover:bg-white/10 transition-colors cursor-default">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
