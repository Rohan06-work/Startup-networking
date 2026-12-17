import type { Metadata } from "next";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { companyContact } from "@/lib/site-contact";
import { ShieldCheck, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | StartupSync",
  description: "Read how StartupSync collects, uses, and protects your data.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background signature-surface text-foreground">
      <Navbar />

      <main className="flex-1 pt-32 pb-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 dark:border-blue-900/50 bg-blue-50 dark:bg-blue-950/40 px-3.5 py-1 text-xs font-bold text-blue-600 dark:text-blue-400 mb-6 shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>SECURITY & TRUST</span>
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-3">
              Privacy Policy
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 font-semibold">
              Last Updated: June 19, 2026
            </p>
          </div>

          <div className="premium-glass-card p-8 sm:p-12 text-left">
            <div className="prose prose-zinc dark:prose-invert max-w-none space-y-8">
              
              {/* Table of Contents */}
              <div className="mb-10 rounded-2xl bg-muted/30 border border-border/50 p-6">
                <h3 className="text-sm font-bold text-foreground mb-4 uppercase tracking-widest">Table of Contents</h3>
                <ul className="grid sm:grid-cols-2 gap-3 text-sm">
                  <li><a href="#section-1" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-600 dark:text-blue-400 font-semibold transition-colors">1. Information We Collect</a></li>
                  <li><a href="#section-2" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-600 dark:text-blue-400 font-semibold transition-colors">2. How We Use Information</a></li>
                  <li><a href="#section-3" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-600 dark:text-blue-400 font-semibold transition-colors">3. Information Sharing</a></li>
                  <li><a href="#section-4" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-600 dark:text-blue-400 font-semibold transition-colors">4. Security</a></li>
                  <li><a href="#section-5" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-600 dark:text-blue-400 font-semibold transition-colors">5. Data Retention</a></li>
                  <li><a href="#section-6" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-600 dark:text-blue-400 font-semibold transition-colors">6. Your Rights</a></li>
                  <li><a href="#section-7" className="text-muted-foreground hover:text-blue-600 dark:hover:text-blue-600 dark:text-blue-400 font-semibold transition-colors">7. Cookie Policy</a></li>
                </ul>
              </div>

              <section id="section-1" className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">1</span>
                  Information We Collect
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  We collect account details, profile information, skills, startup and job activity, messages, event participation, billing status, and product interactions needed to operate StartupSync. Contact methods are stored separately so you can control the audience for each one.
                </p>
              </section>
              
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">2</span>
                  How We Use Information
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  We use this information to provide discovery, hiring, messaging, events, security, billing, and explainable matching. Match scores rank likely relevance from stated profile and activity signals; they are not employment, investment, credit, or identity decisions.
                </p>
              </section>
              
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">3</span>
                  Information Sharing
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  You choose whether a profile is public, members-only, or private. Posts can also be limited to members, connections, or yourself. Email, website, LinkedIn, X, and GitHub each have separate visibility controls enforced by row-level database policies. We do not sell personal data to third-party marketers.
                </p>
              </section>
              
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">4</span>
                  Security
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  Supabase row-level security restricts user data, Stripe signatures protect billing updates, rate limits reduce abuse, and moderation decisions are audited. Passwords and payment card details are handled by Supabase Auth and Stripe rather than stored by StartupSync.
                </p>
              </section>

              <section id="section-5" className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">5</span>
                  Data Retention
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  We retain account data while your account is active and retain limited billing or moderation records when required for security, dispute handling, or legal obligations. Settings provide a portable JSON export and permanent account deletion; deletion revokes active sessions first.
                </p>
              </section>

              <section id="section-6" className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">6</span>
                  Your Rights
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  You can access and correct profile data, export your account, control visibility and notifications, block members, report content, or delete the account from Settings. You may also contact {companyContact.email} for GDPR, CCPA, or other applicable privacy requests.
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
