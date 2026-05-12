"use client";

import Link from "next/link";
import { 
  MapPin, Briefcase, MessageSquare, Plus, ArrowRight, Award,
  Twitter, Github, Linkedin, ExternalLink, Calendar, Code2, 
  Rocket, Star, CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { motion } from "framer-motion";

export default function FounderProfilePage({ params }: { params: { id: string } }) {
  return (
    <div className="flex min-h-screen flex-col bg-background relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-brand-500/10 via-purple-500/5 to-transparent pointer-events-none" />
      <div className="absolute top-[-200px] left-[-100px] w-[800px] h-[800px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <Navbar />
      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-5xl px-6">
          {/* Header Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col md:flex-row gap-10 items-start mb-16"
          >
            <div className="relative group shrink-0">
              <div className="absolute -inset-1 bg-gradient-to-br from-brand-500 to-purple-600 rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
              <div className="relative h-40 w-40 rounded-3xl bg-background border border-white/10 flex items-center justify-center shrink-0 glass-panel overflow-hidden p-2">
                <div className="w-full h-full rounded-2xl bg-gradient-to-br from-brand-500/20 to-purple-600/20 flex items-center justify-center">
                  <span className="text-5xl font-bold text-white">AR</span>
                </div>
              </div>
            </div>
            
            <div className="flex-1 w-full pt-2">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white flex items-center gap-3">
                    Alex Rivera
                    <Award className="h-8 w-8 text-brand-400" />
                  </h1>
                  <p className="text-xl text-brand-300 mt-2 font-medium">CEO & Co-Founder at InnovateAI</p>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8">
                <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> San Francisco, CA</span>
                <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Joined Mar 2024</span>
              </div>
              
              <div className="flex flex-wrap items-center gap-4">
                <Button size="lg" className="rounded-xl px-8 bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/20 transition-all font-semibold">
                  <MessageSquare className="mr-2 h-4 w-4" /> Send Message
                </Button>
                <Button size="lg" variant="outline" className="rounded-xl px-8 border-white/10 hover:bg-white/5 text-white">
                  <Plus className="mr-2 h-4 w-4" /> Connect
                </Button>
                <div className="flex gap-2 items-center ml-auto md:ml-4">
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

          <div className="grid md:grid-cols-3 gap-8">
            {/* Left Column */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="md:col-span-2 space-y-8"
            >
              {/* About Section */}
              <section className="p-8 rounded-[2rem] glass-panel">
                <h2 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
                  <Star className="h-5 w-5 text-brand-400" /> Bio
                </h2>
                <div className="prose prose-zinc dark:prose-invert max-w-none text-muted-foreground leading-relaxed text-lg">
                  <p className="mb-4">
                    Ex-Stanford researcher building decentralized autonomous networks. Passionate about democratizing AGI and creating sustainable open-source ecosystems. 
                  </p>
                  <p>
                    Previously led the distributed systems team at Scale AI. I spend most of my weekends contributing to open-source Rust projects and mentoring early-stage founders.
                  </p>
                </div>
              </section>

              {/* Startup Experience */}
              <section className="p-8 rounded-[2rem] glass-panel">
                <h2 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
                  <Rocket className="h-5 w-5 text-brand-400" /> Current Startup
                </h2>
                <Link href="/startups/1" className="group block p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-brand-500/30 transition-all">
                  <div className="flex items-start gap-5">
                    <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-brand-500/20 to-purple-600/20 border border-brand-500/30 flex items-center justify-center shrink-0">
                      <Rocket className="h-8 w-8 text-brand-400 group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white group-hover:text-brand-400 transition-colors">InnovateAI</h3>
                      <p className="text-sm font-medium text-brand-400 mb-3">CEO & Co-Founder • 2025 - Present</p>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        Building the next generation of neural processing for decentralized autonomous networks. Backed by YC and top-tier seed funds.
                      </p>
                    </div>
                  </div>
                </Link>
              </section>
            </motion.div>

            {/* Right Column */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="space-y-8"
            >
              {/* Looking For Card */}
              <div className="p-8 rounded-[2rem] bg-gradient-to-br from-brand-500/10 to-purple-600/5 border border-brand-500/20">
                <h3 className="text-lg font-bold mb-5 text-white flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-brand-400" /> Looking For
                </h3>
                <div className="space-y-3">
                  {["Technical Co-founder", "Seed Investors", "Rust Engineers"].map((item) => (
                    <div key={item} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                      <CheckCircle2 className="h-4 w-4 text-brand-400 shrink-0" />
                      <span className="text-sm font-medium text-white">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skills Tags */}
              <div className="p-8 rounded-[2rem] glass-panel">
                <h3 className="text-lg font-bold mb-5 text-white flex items-center gap-2">
                  <Code2 className="h-5 w-5 text-brand-400" /> Expertise
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {["AI/ML", "Product", "Go-to-Market", "Rust", "System Design", "Leadership"].map((skill) => (
                    <span key={skill} className="px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/5 text-sm font-medium text-white hover:bg-brand-500/20 hover:border-brand-500/30 transition-colors cursor-default">
                      {skill}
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
