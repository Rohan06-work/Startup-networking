"use client";

import Link from "next/link";
import { 
  Briefcase, MapPin, DollarSign, Zap, Clock, ArrowRight, 
  ChevronLeft, Share2, Globe, Github, Twitter, CheckCircle2,
  Rocket, Users, X, FileText, Upload
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export default function JobDetailPage({ params }: { params: { id: string } }) {
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isApplied, setIsApplied] = useState(false);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setIsApplied(true);
    setTimeout(() => {
      setIsApplyModalOpen(false);
      setIsApplied(false);
    }, 2000);
  };

  return (
    <div className="flex min-h-screen flex-col relative bg-background">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-brand-500/10 via-purple-500/5 to-background pointer-events-none" />
      <div className="absolute top-[-200px] left-[-100px] w-[600px] h-[600px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <Navbar />
      
      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-5xl px-6">
          {/* Back Button */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-10"
          >
            <Link href="/jobs" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-white transition-colors group px-4 py-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10">
              <ChevronLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Back to all jobs
            </Link>
          </motion.div>

          {/* Job Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col lg:flex-row gap-8 items-start justify-between mb-16 p-8 md:p-10 rounded-[2.5rem] glass-panel relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-br from-brand-500/20 to-transparent blur-[80px] rounded-full pointer-events-none" />
            
            <div className="flex flex-col md:flex-row gap-8 items-start relative z-10">
              <div className="h-24 w-24 rounded-[1.5rem] bg-white/5 border border-white/10 flex items-center justify-center shrink-0 shadow-xl">
                <Rocket className="h-12 w-12 text-brand-400" />
              </div>
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-bold uppercase tracking-widest mb-4">
                  Featured Role
                </div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">Senior Frontend Engineer</h1>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link href="/startups/1" className="text-xl font-bold text-brand-400 hover:text-brand-300 transition-colors">InnovateAI</Link>
                  <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                    <MapPin className="h-4 w-4 shrink-0" /> Remote
                  </span>
                  <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                    <Clock className="h-4 w-4 shrink-0" /> Posted 2 hours ago
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto mt-4 lg:mt-0 relative z-10">
              <Button onClick={() => setIsApplyModalOpen(true)} size="lg" className="flex-1 lg:flex-none rounded-xl px-10 bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/20 font-semibold h-14 text-lg">
                <Zap className="mr-2 h-5 w-5" /> Easy Apply
              </Button>
              <Button size="lg" variant="outline" className="rounded-xl px-6 h-14 border-white/10 hover:bg-white/5 text-white">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </motion.div>

          {/* Stats Bar */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 p-8 rounded-[2rem] glass-card mb-16 border border-white/5"
          >
            <div className="space-y-2">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2"><DollarSign className="h-4 w-4 text-brand-400" /> Salary Range</p>
              <p className="text-2xl font-bold text-white">$140k - $190k</p>
            </div>
            <div className="space-y-2 md:border-l border-white/10 md:pl-6">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2"><Zap className="h-4 w-4 text-green-400" /> Equity Range</p>
              <p className="text-2xl font-bold text-green-400">0.1% - 0.5%</p>
            </div>
            <div className="space-y-2 md:border-l border-white/10 md:pl-6">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2"><Briefcase className="h-4 w-4 text-brand-400" /> Experience</p>
              <p className="text-2xl font-bold text-white">5+ Years</p>
            </div>
            <div className="space-y-2 md:border-l border-white/10 md:pl-6">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2"><Clock className="h-4 w-4 text-brand-400" /> Job Type</p>
              <p className="text-2xl font-bold text-white">Full-time</p>
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-12">
            {/* Left Column: Description */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="lg:col-span-2 space-y-12"
            >
              <section className="prose prose-zinc dark:prose-invert max-w-none prose-p:text-lg prose-p:leading-relaxed text-muted-foreground">
                <h2 className="text-3xl font-bold mb-6 text-white">About the Role</h2>
                <p className="mb-8">
                  InnovateAI is looking for a Senior Frontend Engineer to lead the development of our core dashboard and decentralized explorer. You'll be responsible for building high-performance, secure, and beautiful user interfaces that interact with our neural network infrastructure.
                </p>
                
                <h3 className="text-2xl font-bold mb-6 text-white mt-12">What you'll do</h3>
                <ul className="space-y-5 list-none pl-0">
                  <li className="flex gap-4 items-start bg-white/[0.02] p-4 rounded-2xl border border-white/5">
                    <CheckCircle2 className="h-6 w-6 text-brand-400 shrink-0 mt-0.5" />
                    <span className="text-lg">Architect and build reusable React components for our global design system.</span>
                  </li>
                  <li className="flex gap-4 items-start bg-white/[0.02] p-4 rounded-2xl border border-white/5">
                    <CheckCircle2 className="h-6 w-6 text-brand-400 shrink-0 mt-0.5" />
                    <span className="text-lg">Optimize application performance for large-scale data visualization.</span>
                  </li>
                  <li className="flex gap-4 items-start bg-white/[0.02] p-4 rounded-2xl border border-white/5">
                    <CheckCircle2 className="h-6 w-6 text-brand-400 shrink-0 mt-0.5" />
                    <span className="text-lg">Collaborate with AI researchers to translate complex models into intuitive interfaces.</span>
                  </li>
                </ul>

                <h3 className="text-2xl font-bold mt-12 mb-6 text-white">Requirements</h3>
                <ul className="space-y-5 list-none pl-0">
                  <li className="flex gap-4 items-start">
                    <div className="h-2 w-2 rounded-full bg-brand-500 mt-2.5 shrink-0" />
                    <span className="text-lg">5+ years of experience with React, TypeScript, and modern CSS frameworks (Tailwind).</span>
                  </li>
                  <li className="flex gap-4 items-start">
                    <div className="h-2 w-2 rounded-full bg-brand-500 mt-2.5 shrink-0" />
                    <span className="text-lg">Deep understanding of web performance, browser rendering, and accessibility.</span>
                  </li>
                  <li className="flex gap-4 items-start">
                    <div className="h-2 w-2 rounded-full bg-brand-500 mt-2.5 shrink-0" />
                    <span className="text-lg">Experience with real-time data handling and WebSockets in production environments.</span>
                  </li>
                </ul>
              </section>

              {/* Tags Section */}
              <section className="pt-8 border-t border-white/5">
                <h3 className="text-xl font-bold mb-6 text-white">Skills & Tags</h3>
                <div className="flex flex-wrap gap-3">
                  {["React", "TypeScript", "Tailwind CSS", "Framer Motion", "WebSockets", "Web3"].map((tag) => (
                    <span key={tag} className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm font-medium text-white cursor-default hover:bg-white/10 transition-colors">
                      {tag}
                    </span>
                  ))}
                </div>
              </section>
            </motion.div>

            {/* Right Column: Sidebar */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="space-y-8"
            >
              <div className="p-8 rounded-[2rem] glass-panel sticky top-32 border border-brand-500/20">
                <h3 className="text-2xl font-bold mb-4 text-white">Apply for this role</h3>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Submit your application through StartupSync to get direct access to the hiring founders and skip the resume black hole.
                </p>
                <Button onClick={() => setIsApplyModalOpen(true)} className="w-full h-14 rounded-xl mb-4 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-lg shadow-lg shadow-brand-500/20">
                  <Zap className="mr-2 h-5 w-5" /> Easy Apply
                </Button>
                <Button variant="outline" className="w-full h-14 rounded-xl border-white/10 hover:bg-white/5 text-white font-semibold">
                  Save for later
                </Button>
                
                <div className="mt-8 pt-8 border-t border-white/5 space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2"><Users className="h-4 w-4" /> Applications</span>
                    <span className="font-bold text-white bg-white/5 px-3 py-1 rounded-lg">45</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2"><Globe className="h-4 w-4" /> Views</span>
                    <span className="font-bold text-white bg-white/5 px-3 py-1 rounded-lg">1.2k</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2"><Briefcase className="h-4 w-4" /> Hiring Manager</span>
                    <Link href="/founders/2" className="font-bold text-brand-400 hover:underline">Sarah Chen</Link>
                  </div>
                </div>
              </div>
              
              {/* Company Section */}
              <div className="p-8 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:border-brand-500/20 transition-colors group">
                <div className="flex items-center gap-5 mb-6">
                  <div className="h-16 w-16 rounded-2xl bg-brand-500/10 flex items-center justify-center shrink-0">
                    <Rocket className="h-8 w-8 text-brand-400 group-hover:scale-110 transition-transform" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">InnovateAI</h3>
                    <p className="text-sm font-medium text-brand-400">15 Builders</p>
                  </div>
                </div>
                <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
                  Building the next generation of neural processing for decentralized autonomous networks. Backed by top-tier seed funds.
                </p>
                <Link href="/startups/1">
                  <Button variant="outline" className="w-full h-12 rounded-xl border-white/10 hover:bg-white/5 text-white">View Startup Profile</Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
      <Footer />

      {/* Easy Apply Modal */}
      <AnimatePresence>
        {isApplyModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsApplyModalOpen(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-md" 
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg glass-card rounded-[2.5rem] p-8 sm:p-10 shadow-2xl border border-white/10 overflow-hidden"
            >
              {isApplied ? (
                <div className="text-center py-10 flex flex-col items-center">
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    className="h-24 w-24 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mb-6"
                  >
                    <CheckCircle2 className="h-12 w-12 text-green-400" />
                  </motion.div>
                  <h3 className="text-3xl font-bold text-white mb-4">Application Sent!</h3>
                  <p className="text-muted-foreground text-lg">Your profile has been shared with InnovateAI. They will be in touch soon.</p>
                </div>
              ) : (
                <>
                  <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-brand-500 to-purple-600" />
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h2 className="text-3xl font-bold text-white mb-2">Easy Apply</h2>
                      <p className="text-muted-foreground">Senior Frontend Engineer at InnovateAI</p>
                    </div>
                    <button 
                      onClick={() => setIsApplyModalOpen(false)}
                      className="p-2 rounded-full hover:bg-white/10 text-muted-foreground transition-colors"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>

                  <form onSubmit={handleApply} className="space-y-6">
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-5">
                      <div className="h-14 w-14 rounded-full bg-brand-500/20 flex items-center justify-center text-xl font-bold text-brand-400">
                        JD
                      </div>
                      <div>
                        <p className="font-bold text-white text-lg">Applying as John Doe</p>
                        <Link href="/profile" className="text-sm font-medium text-brand-400 hover:underline">Edit StartupSync Profile</Link>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-white ml-1">Why are you a good fit?</label>
                      <textarea 
                        className="w-full h-32 p-4 rounded-2xl glass-panel border-white/10 text-white placeholder:text-muted-foreground/50 focus:ring-2 focus:ring-brand-500/50 outline-none resize-none"
                        placeholder="Tell the founder why you're excited about this role..."
                        required
                      ></textarea>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-white ml-1">Resume (Optional)</label>
                      <div className="border-2 border-dashed border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center hover:bg-white/5 hover:border-brand-500/30 transition-colors cursor-pointer group">
                        <div className="h-12 w-12 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                          <Upload className="h-6 w-6 text-muted-foreground group-hover:text-brand-400" />
                        </div>
                        <p className="text-sm font-medium text-white mb-1">Click to upload or drag and drop</p>
                        <p className="text-xs text-muted-foreground">PDF or Docx (max. 5MB)</p>
                      </div>
                    </div>

                    <Button type="submit" className="w-full h-14 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-lg shadow-lg shadow-brand-500/20 mt-4">
                      Submit Application
                    </Button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
