import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "StartupSync Terms of Service covering accounts, acceptable use, content, billing, and legal rights.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-3xl px-6">
          <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
          <div className="prose prose-zinc dark:prose-invert">
            <p className="text-muted-foreground mb-6">Last Updated: May 16, 2026</p>
            <section className="space-y-6">
              <h2 className="text-2xl font-bold">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By accessing or using StartupSync, you agree to these Terms of Service. If you do not agree, do not use
                the platform.
              </p>

              <h2 className="text-2xl font-bold">2. User Accounts</h2>
              <p className="text-muted-foreground">
                You are responsible for your account credentials and all activity under your account. Account information
                must be accurate and up to date. You must be legally able to enter into this agreement.
              </p>

              <h2 className="text-2xl font-bold">3. Platform Services</h2>
              <p className="text-muted-foreground">
                StartupSync provides tools for startup discovery, founder profiles, messaging, networking, and hiring.
                Features may change over time, and we may add, remove, or modify features at any time.
              </p>

              <h2 className="text-2xl font-bold">4. Acceptable Use</h2>
              <p className="text-muted-foreground">You agree not to misuse StartupSync, including by:</p>
              <ul className="text-muted-foreground list-disc pl-6 space-y-1">
                <li>Posting unlawful, infringing, deceptive, abusive, or harmful content.</li>
                <li>Harassing users, impersonating others, or misrepresenting identity or affiliation.</li>
                <li>Attempting unauthorized access, scraping at harmful scale, or disrupting platform operations.</li>
                <li>Uploading malware, spam, or content intended to degrade service quality or trust.</li>
              </ul>

              <h2 className="text-2xl font-bold">5. User Content & License</h2>
              <p className="text-muted-foreground">
                You retain ownership of content you submit (profiles, startup data, posts, messages, and uploads). You
                grant StartupSync a non-exclusive, worldwide, royalty-free license to host, process, display, and
                distribute that content only as needed to operate and improve the service.
              </p>

              <h2 className="text-2xl font-bold">6. Privacy</h2>
              <p className="text-muted-foreground">
                Use of StartupSync is also governed by our{" "}
                <Link href="/privacy" className="font-medium underline underline-offset-4">
                  Privacy Policy
                </Link>
                .
              </p>

              <h2 className="text-2xl font-bold">7. Connections, Messaging, and Hiring</h2>
              <p className="text-muted-foreground">
                You are solely responsible for interactions with other users, including connection requests, direct
                messages, interviews, and hiring decisions. StartupSync is not a party to agreements between users and
                does not guarantee outcomes, identity, or quality of opportunities.
              </p>

              <h2 className="text-2xl font-bold">8. Paid Features (If Applicable)</h2>
              <p className="text-muted-foreground">
                If paid plans or services are offered, pricing, billing intervals, renewal terms, and cancellation
                policies will be disclosed at purchase. Fees are generally non-refundable except where required by law.
              </p>

              <h2 className="text-2xl font-bold">9. Suspension and Termination</h2>
              <p className="text-muted-foreground">
                We may suspend or terminate accounts that violate these Terms, create risk for users or the platform, or
                are required to be removed by law. You may stop using the service at any time.
              </p>

              <h2 className="text-2xl font-bold">10. Intellectual Property</h2>
              <p className="text-muted-foreground">
                StartupSync and its branding, software, and site content (excluding user content) are protected by
                intellectual property laws. You may not copy, modify, reverse engineer, or redistribute platform code or
                assets without permission.
              </p>

              <h2 className="text-2xl font-bold">11. Disclaimers</h2>
              <p className="text-muted-foreground">
                StartupSync is provided on an &quot;as is&quot; and &quot;as available&quot; basis. To the maximum extent permitted
                by law, we disclaim warranties of merchantability, fitness for a particular purpose, and non-infringement.
              </p>

              <h2 className="text-2xl font-bold">12. Limitation of Liability</h2>
              <p className="text-muted-foreground">
                To the maximum extent permitted by law, StartupSync will not be liable for indirect, incidental, special,
                consequential, or punitive damages, or for lost profits, data, or business opportunities arising from your
                use of the service.
              </p>

              <h2 className="text-2xl font-bold">13. Changes to These Terms</h2>
              <p className="text-muted-foreground">
                We may update these Terms from time to time. We will update the &quot;Last Updated&quot; date above. Continued use
                of the platform after changes become effective means you accept the revised Terms.
              </p>

              <h2 className="text-2xl font-bold">14. Contact</h2>
              <p className="text-muted-foreground">
                Questions about these Terms can be sent to{" "}
                <a href="mailto:hello@startupsync.com" className="font-medium underline underline-offset-4">
                  hello@startupsync.com
                </a>
                . You can also use our{" "}
                <Link href="/contact" className="font-medium underline underline-offset-4">
                  contact page
                </Link>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
