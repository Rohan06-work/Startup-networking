import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { ScrollReveal } from "@/components/marketing/ScrollReveal";
import { Button } from "@/components/ui/button";
import { Eye, Shield, Sliders, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

export const metadata: Metadata = {
  title: "AI Transparency",
  description: "How StartupSync generates and explains suggestions.",
};

export default function AiTransparencyPage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-background overflow-hidden">
      {/* Background Orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-[10%] -top-[10%] h-[40%] w-[40%] rounded-full bg-blue-500/20 blur-[120px]" />
        <div className="absolute -right-[10%] top-[20%] h-[30%] w-[30%] rounded-full bg-violet-500/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[20%] h-[40%] w-[40%] rounded-full bg-cyan-500/20 blur-[120px]" />
      </div>

      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center relative z-10 mx-auto w-full max-w-4xl px-6 py-24 md:py-32">
        <ScrollReveal>
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-900/40 bg-blue-50/80 dark:bg-blue-950/40 px-3.5 py-1.5 text-xs font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">
              <Shield className="h-4 w-4" />
              Trust center
            </span>
            <h1 className="mt-6 font-display text-4xl md:text-6xl font-black bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-500 bg-clip-text text-transparent pb-2">
              How AI suggestions work
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Transparency is core to how we operate. Here's a look at how StartupSync generates and explains suggestions.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="grid gap-6 md:grid-cols-2 w-full">
            <div className="rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl shadow-xl p-8 hover:-translate-y-0.5 transition-all duration-300">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500">
                <Sliders className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-black text-foreground mb-3">Signals we use</h2>
              <p className="text-muted-foreground leading-relaxed">
                Suggestions use profile roles, stated goals, skills, startup stage, location, collaboration preferences, recent activity, and mutual-network context. Each match displays its strongest reasons.
              </p>
            </div>

            <div className="rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl shadow-xl p-8 hover:-translate-y-0.5 transition-all duration-300">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-500">
                <Eye className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-black text-foreground mb-3">What scores mean</h2>
              <p className="text-muted-foreground leading-relaxed">
                Scores rank likely relevance; they are not guarantees, identity judgments, credit scores, employment decisions, or investment recommendations. Users always decide whether to connect, hire, apply, or invest.
              </p>
            </div>

            <div className="rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl shadow-xl p-8 hover:-translate-y-0.5 transition-all duration-300">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                <UserCheck className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-black text-foreground mb-3">Your controls</h2>
              <p className="text-muted-foreground leading-relaxed">
                You can edit your profile signals, change visibility, dismiss suggestions, control optional notifications, block users, and report unsafe behavior. Private content is excluded unless its audience rules allow access.
              </p>
            </div>

            <div className="rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl shadow-xl p-8 hover:-translate-y-0.5 transition-all duration-300">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
                <Shield className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-black text-foreground mb-3">Human oversight</h2>
              <p className="text-muted-foreground leading-relaxed">
                Trusted badges require manual review. Moderation and billing decisions are not delegated to the matching model. Generated outreach remains editable before it is sent.
              </p>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.2} className="mt-12 w-full flex justify-center">
          <Button asChild size="lg" className="rounded-xl font-black shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all duration-300 bg-blue-600 hover:bg-blue-700 text-white px-8">
            <Link href="/dashboard/settings">
              Review my controls
            </Link>
          </Button>
        </ScrollReveal>
      </main>

      <Footer />
    </div>
  );
}
