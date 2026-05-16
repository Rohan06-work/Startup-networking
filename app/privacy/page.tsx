import type { Metadata } from "next";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Read how StartupSync collects, uses, and protects your data.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-3xl px-6">
          <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
          <div className="prose prose-zinc dark:prose-invert">
            <p className="text-muted-foreground mb-6">Last Updated: May 13, 2026</p>
            <section className="space-y-6">
              <h2 className="text-2xl font-bold">1. Information We Collect</h2>
              <p className="text-muted-foreground">We collect information you provide directly to us, such as when you create an account, update your profile, or communicate with us.</p>
              
              <h2 className="text-2xl font-bold">2. How We Use Information</h2>
              <p className="text-muted-foreground">We use the information we collect to provide, maintain, and improve our services, and to communicate with you about your account.</p>
              
              <h2 className="text-2xl font-bold">3. Information Sharing</h2>
              <p className="text-muted-foreground">We do not share your personal information with third parties except as described in this policy or with your consent.</p>
              
              <h2 className="text-2xl font-bold">4. Security</h2>
              <p className="text-muted-foreground">We take reasonable measures to help protect information about you from loss, theft, misuse, and unauthorized access.</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
