import Link from "next/link";
import { BookOpen, ArrowRight, Rocket, Users, Briefcase, Sparkles, FileText, Shield, Code2, Globe } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Documentation | StartupSync",
  description: "Learn how to use StartupSync's features for founders, builders, and recruiters.",
  alternates: { canonical: "/docs" },
};

const docSections = [
  {
    icon: Rocket,
    title: "Getting Started",
    desc: "Create your profile and join the ecosystem in minutes.",
    href: "/signup",
    color: "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800/40",
  },
  {
    icon: Users,
    title: "Founder Profiles",
    desc: "Set up your profile, add skills, and connect with co-founders.",
    href: "/founders",
    color: "bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-800/40",
  },
  {
    icon: Globe,
    title: "Startup Discovery",
    desc: "Browse vetted startups by industry, stage, and keyword.",
    href: "/startups",
    color: "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/40",
  },
  {
    icon: Briefcase,
    title: "Hiring Workflows",
    desc: "Post jobs with equity/salary transparency and review applicants.",
    href: "/jobs",
    color: "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/40",
  },
  {
    icon: Sparkles,
    title: "AI Pitch Coach",
    desc: "Practice investor pitches with our AI-powered pitch validator.",
    href: "/dashboard/pitch-validator",
    color: "bg-violet-50 text-violet-600 border-violet-200 dark:bg-violet-950/40 dark:text-violet-400 dark:border-violet-800/40",
  },
  {
    icon: Shield,
    title: "Trust & Verification",
    desc: "Understand how profile verification and trust signals work.",
    href: "/about",
    color: "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/40",
  },
  {
    icon: Code2,
    title: "Developer APIs",
    desc: "Integrate StartupSync data into your own products.",
    href: "/contact",
    color: "bg-cyan-50 text-cyan-600 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-400 dark:border-cyan-800/40",
  },
  {
    icon: FileText,
    title: "Changelog",
    desc: "Stay up to date with the latest platform releases.",
    href: "/changelog",
    color: "bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-800/40",
  },
];

export default function DocsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-zinc-950">
      <main className="flex-1 pt-28 pb-24">
        <div className="mx-auto max-w-5xl px-6">

          {/* Hero */}
          <div className="text-center mb-16">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 dark:border-blue-800/40 dark:bg-blue-950/30 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400">
              <BookOpen className="h-4 w-4" /> Documentation
            </div>
            <h1 className="text-5xl md:text-6xl font-black tracking-tight text-slate-900 dark:text-white mb-5">
              Everything you need to{" "}
              <span className="text-blue-600 dark:text-blue-400">get started</span>
            </h1>
            <p className="text-xl text-slate-500 dark:text-zinc-400 max-w-2xl mx-auto font-medium leading-relaxed">
              Quick guides for the most common StartupSync workflows. Find answers fast.
            </p>
          </div>

          {/* Quick links */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-20">
            {["Getting Started", "Pricing", "AI Features", "Contact Support"].map((item, i) => (
              <Link
                key={item}
                href={i === 0 ? "/signup" : i === 1 ? "/pricing" : i === 2 ? "/features" : "/contact"}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-2.5 text-sm font-bold text-slate-700 dark:text-zinc-300 hover:border-blue-300 dark:hover:border-blue-700 hover:text-blue-600 dark:hover:text-blue-600 dark:text-blue-400 transition-all"
              >
                {item} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>

          {/* Doc sections grid */}
          <div className="grid gap-6 sm:grid-cols-2">
            {docSections.map((section) => (
              <Link
                key={section.title}
                href={section.href}
                className="group flex items-start gap-5 rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-card/60 p-7 hover:shadow-xl hover:-translate-y-1 hover:border-blue-300 dark:hover:border-blue-700/50 transition-all duration-200"
              >
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${section.color}`}>
                  <section.icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-blue-600 dark:group-hover:text-blue-600 dark:text-blue-400 transition-colors">
                      {section.title}
                    </h3>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="mt-1.5 text-sm text-slate-500 dark:text-zinc-400 font-medium leading-relaxed">
                    {section.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-20 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-12 text-center shadow-2xl shadow-blue-500/20">
            <h2 className="text-2xl font-black text-foreground mb-3">Can&apos;t find what you&apos;re looking for?</h2>
            <p className="text-blue-100 mb-8 font-medium">
              Our team is ready to help you with any questions about the platform.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-white text-blue-700 font-bold px-8 py-4 text-sm hover:bg-blue-50 transition-all shadow-lg hover:scale-[1.02]"
            >
              Contact Support <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
}
