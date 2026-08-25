import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { FileText, Sparkles } from "lucide-react";
import { companyContact } from "@/lib/site-contact";

export const metadata: Metadata = {
  title: "Terms of Service | StartupSync",
  description: "StartupSync Terms of Service covering accounts, acceptable use, content, billing, and legal rights.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="page-shell relative flex min-h-screen flex-col bg-background overflow-hidden">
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
              <FileText className="h-3.5 w-3.5" /> Platform Rules
            </span>
            <h1 className="font-display text-gradient text-5xl md:text-6xl font-black tracking-tight leading-[1.05] mb-4">
              Terms of Service
            </h1>
            <p className="text-sm text-muted-foreground font-semibold">
              Last Updated: June 12, 2026
            </p>
          </div>

          <div className="editorial-card p-8 sm:p-12 text-left relative overflow-hidden backdrop-blur-xl border-border/80">
            <div className="absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-blue-500/5 blur-2xl pointer-events-none" />
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[50px] rounded-full pointer-events-none" />
            
            <div className="prose prose-zinc dark:prose-invert max-w-none space-y-8 relative z-10">
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">1</span>
                  Acceptance of Terms
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  By accessing or using StartupSync, you agree to these Terms of Service. If you do not agree, do not use
                  the platform.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">2</span>
                  User Accounts
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  You are responsible for your account credentials and all activity under your account. Account information
                  must be accurate and up to date. You must be legally able to enter into this agreement.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">3</span>
                  Platform Services
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  StartupSync provides tools for startup discovery, founder profiles, messaging, networking, and hiring.
                  Features may change over time, and we may add, remove, or modify features at any time.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">4</span>
                  Acceptable Use
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">You agree not to misuse StartupSync, including by:</p>
                <ul className="text-xs text-muted-foreground font-semibold list-disc pl-6 space-y-1.5">
                  <li>Posting unlawful, infringing, deceptive, abusive, or harmful content.</li>
                  <li>Harassing users, impersonating others, or misrepresenting identity or affiliation.</li>
                  <li>Attempting unauthorized access, scraping at harmful scale, or disrupting platform operations.</li>
                  <li>Uploading malware, spam, or content intended to degrade service quality or trust.</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">5</span>
                  User Content & License
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  You retain ownership of content you submit (profiles, startup data, posts, messages, and uploads). You
                  grant StartupSync a non-exclusive, worldwide, royalty-free license to host, process, display, and
                  distribute that content only as needed to operate and improve the service.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">6</span>
                  Privacy
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  Use of StartupSync is also governed by our{" "}
                  <Link href="/privacy" className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">7</span>
                  Connections, Messaging, and Hiring
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  You are solely responsible for interactions with other users, including connection requests, direct
                  messages, interviews, and hiring decisions. StartupSync is not a party to agreements between users and
                  does not guarantee outcomes, identity, or quality of opportunities.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">8</span>
                  Paid Features (If Applicable)
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  If paid plans or services are offered, pricing, billing intervals, renewal terms, and cancellation
                  policies will be disclosed at purchase. Fees are generally non-refundable except where required by law.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">9</span>
                  Suspension and Termination
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  We may suspend or terminate accounts that violate these Terms, create risk for users or the platform, or
                  are required to be removed by law. You may stop using the service at any time.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">10</span>
                  Intellectual Property
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  StartupSync and its branding, software, and site content (excluding user content) are protected by
                  intellectual property laws. You may not copy, modify, reverse engineer, or redistribute platform code or
                  assets without permission.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">11</span>
                  Disclaimers
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  StartupSync is provided on an "as is" and "as available" basis. To the maximum extent permitted
                  by law, we disclaim warranties of merchantability, fitness for a particular purpose, and non-infringement.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">12</span>
                  Limitation of Liability
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  To the maximum extent permitted by law, StartupSync will not be liable for indirect, incidental, special,
                  consequential, or punitive damages, or for lost profits, data, or business opportunities arising from your
                  use of the service.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">13</span>
                  Changes to These Terms
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  We may update these Terms from time to time. We will update the "Last Updated" date above. Continued use
                  of the platform after changes become effective means you accept the revised Terms.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">14</span>
                  Contact
                </h2>
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  Questions about these Terms can be sent to{" "}
                  <a href={`mailto:${companyContact.email}`} className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
                    {companyContact.email}
                  </a>
                  . You can also use our{" "}
                  <Link href="/contact" className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
                    contact page
                  </Link>
                  .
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
