import type { Metadata } from "next";
import { Mail, MessageSquare, MapPin, Globe, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

export const metadata: Metadata = {
  title: "Contact StartupSync",
  description:
    "Get in touch with StartupSync for support, partnerships, or product questions.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-background overflow-hidden">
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
          
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-400">
              <Sparkles className="h-3.5 w-3.5" /> Support Center
            </span>
            <h1 className="font-display text-gradient text-5xl md:text-7xl font-black tracking-tight leading-[1.05] mb-5">
              Get in <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">touch</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Have questions about StartupSync? We're here to help you navigate the ecosystem.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-start">
            
            {/* Info cards */}
            <div className="lg:col-span-1 space-y-6">
              <div className="saas-card p-8 text-left relative overflow-hidden">
                <div className="absolute -right-6 -bottom-6 h-20 w-20 rounded-full bg-blue-500/5 blur-xl pointer-events-none" />
                <h3 className="text-lg font-bold text-foreground mb-6 relative z-10">Contact Information</h3>
                <div className="space-y-6 relative z-10">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-foreground">Email</p>
                      <p className="text-xs text-muted-foreground font-semibold mt-0.5">hello@startupsync.app</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-foreground">Office</p>
                      <p className="text-xs text-muted-foreground font-semibold mt-0.5">San Francisco, CA</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400">
                      <Globe className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-foreground">Social</p>
                      <p className="text-xs text-muted-foreground font-semibold mt-0.5">@startupsync</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-2">
              <div className="saas-card p-8 sm:p-10 text-left relative overflow-hidden">
                <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-blue-500/5 blur-xl pointer-events-none" />
                <form className="space-y-6 relative z-10">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-300 ml-1">Full Name</label>
                      <Input 
                        placeholder="John Doe" 
                        className="h-12 rounded-xl border-border/80 bg-white/80 dark:bg-card/70 text-slate-900 dark:text-white placeholder:text-muted-foreground font-semibold shadow-sm focus-visible:ring-blue-500/30" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-300 ml-1">Email Address</label>
                      <Input 
                        type="email"
                        placeholder="john@example.com" 
                        className="h-12 rounded-xl border-border/80 bg-white/80 dark:bg-card/70 text-slate-900 dark:text-white placeholder:text-muted-foreground font-semibold shadow-sm focus-visible:ring-blue-500/30" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-300 ml-1">Subject</label>
                    <Input 
                      placeholder="How can we help?" 
                      className="h-12 rounded-xl border-border/80 bg-white/80 dark:bg-card/70 text-slate-900 dark:text-white placeholder:text-muted-foreground font-semibold shadow-sm focus-visible:ring-blue-500/30" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-300 ml-1">Message</label>
                    <textarea 
                      placeholder="Your message details..." 
                      className="w-full h-40 rounded-xl border border-border/80 bg-white/80 dark:bg-card/70 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-muted-foreground font-semibold shadow-sm focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 resize-none transition-all"
                    />
                  </div>
                  <button type="submit" className="btn-shine-effect w-full h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-xl shadow-blue-500/25 transition-all">
                    Send Message
                  </button>
                </form>
              </div>
            </div>

          </div>

          {/* Additional Contact Info */}
          <div className="max-w-6xl mx-auto mt-20 grid md:grid-cols-2 gap-8">
            {/* Response Times */}
            <div className="saas-card p-8">
              <h3 className="font-display text-2xl font-bold mb-6">Expected Response Times</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border/50">
                  <span className="font-semibold">General inquiries</span>
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">24-48 hours</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border/50">
                  <span className="font-semibold">Technical support</span>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">4-8 hours</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border/50">
                  <span className="font-semibold">Partnership requests</span>
                  <span className="text-sm font-bold text-violet-600 dark:text-violet-400">1-2 business days</span>
                </div>
              </div>
            </div>

            {/* Quick Answers */}
            <div className="saas-card p-8">
              <h3 className="font-display text-2xl font-bold mb-6">Quick Answers</h3>
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold mb-1">How do I reset my password?</h4>
                  <p className="text-sm text-muted-foreground">Use the 'Forgot password' link on the login page.</p>
                </div>
                <div>
                  <h4 className="font-bold mb-1">How do I delete my account?</h4>
                  <p className="text-sm text-muted-foreground">Email us at hello@startupsync.app from your registered email.</p>
                </div>
                <div>
                  <h4 className="font-bold mb-1">Can I change my username?</h4>
                  <p className="text-sm text-muted-foreground">Yes, this can be done directly from your Dashboard Settings.</p>
                </div>
                <div>
                  <h4 className="font-bold mb-1">Do you offer refunds?</h4>
                  <p className="text-sm text-muted-foreground">Yes, we offer full refunds within 14 days of purchase.</p>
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
