import type { Metadata } from "next";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { ShieldCheck, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | StartupSync",
  description: "Read how StartupSync collects, uses, and protects your data.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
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
        <div className="mx-auto max-w-4xl px-6">
          
          <div className="text-center mb-16">
            <span className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-400">
              <ShieldCheck className="h-3.5 w-3.5" /> Security & Trust
            </span>
            <h1 className="font-display text-gradient text-5xl md:text-6xl font-black tracking-tight leading-[1.05] mb-4">
              Privacy Policy
            </h1>
            <p className="text-sm text-muted-foreground font-semibold">
              Last Updated: June 12, 2026
            </p>
          </div>

          <div className="editorial-card p-8 sm:p-12 text-left relative overflow-hidden backdrop-blur-xl border-border/80">
            <div className="absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-blue-500/5 blur-2xl pointer-events-none" />
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[50px] rounded-full pointer-events-none" />
            
            <div className="prose prose-zinc dark:prose-invert max-w-none space-y-8 relative z-10">
              
              {/* Table of Contents */}
              <div className="mb-10 rounded-2xl bg-muted/30 border border-border/50 p-6">
                <h3 className="text-sm font-bold text-foreground mb-4 uppercase tracking-widest">Table of Contents</h3>
                <ul className="grid sm:grid-cols-2 gap-3 text-sm">
                  <li><a href="#section-1" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 font-semibold transition-colors">1. Information We Collect</a></li>
                  <li><a href="#section-2" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 font-semibold transition-colors">2. How We Use Information</a></li>
                  <li><a href="#section-3" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 font-semibold transition-colors">3. Information Sharing</a></li>
                  <li><a href="#section-4" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 font-semibold transition-colors">4. Security</a></li>
                  <li><a href="#section-5" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 font-semibold transition-colors">5. Data Retention</a></li>
                  <li><a href="#section-6" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 font-semibold transition-colors">6. Your Rights</a></li>
                  <li><a href="#section-7" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 font-semibold transition-colors">7. Cookie Policy</a></li>
                </ul>
              </div>

              <section id="section-1" className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">1</span>
                  Information We Collect
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  We collect information you provide directly to us, such as when you create an account, update your profile (including location, bio, skill tags, and social URLs), or communicate with us directly. This information forms the basis for ecosystem discovery and Jaccard-based alignment matches.
                </p>
              </section>
              
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">2</span>
                  How We Use Information
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  We use the information we collect to provide, maintain, and improve our services, customize matchmaking recommendations, deliver real-time direct messaging, route live notifications, and to communicate updates about your account status.
                </p>
              </section>
              
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">3</span>
                  Information Sharing
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  Your profile details (excluding credentials) are public to registered users of StartupSync to enable networking. We do not sell or share your personal contact details with third-party marketers except as described in this policy or with your explicit consent.
                </p>
              </section>
              
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">4</span>
                  Security
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  We take reasonable measures to help protect information about you from loss, theft, misuse, and unauthorized access, leveraging modern cloud infrastructure and strict security defaults.
                </p>
              </section>

              <section id="section-5" className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">5</span>
                  Data Retention
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  We retain data as long as your account is active. Deleted accounts are purged within 30 days. You can delete your account at any time from your settings page.
                </p>
              </section>

              <section id="section-6" className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">6</span>
                  Your Rights
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  You can request access, correction, or deletion of your data by contacting us at privacy@startupsync.app. We process all requests within 30 days in compliance with global privacy regulations like GDPR and CCPA.
                </p>
              </section>

              <section id="section-7" className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">7</span>
                  Cookie Policy
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  We use essential cookies for authentication and session management, and optional analytics cookies to help us improve the platform. You can manage your cookie preferences through your browser settings.
                </p>
              </section>
            </div>
          </div>

        </div>
      </main>
      <Footer />
    </div>
  );
}
