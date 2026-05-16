import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";

const docsLinks = [
  { title: "Getting Started", href: "/signup" },
  { title: "Founder Profiles", href: "/founders" },
  { title: "Startup Discovery", href: "/startups" },
  { title: "Hiring Workflows", href: "/jobs" },
];

export default function DocsPage() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-28 text-left">
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-8 md:p-12">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand-400">
          <BookOpen className="h-4 w-4" /> Docs
        </div>
        <h1 className="text-4xl font-bold text-white">Documentation</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Quick links for the most common StartupSync workflows.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {docsLinks.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-4 text-white transition-colors hover:bg-white/[0.05]"
            >
              <span className="font-medium">{item.title}</span>
              <ArrowRight className="h-4 w-4 text-brand-400" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
