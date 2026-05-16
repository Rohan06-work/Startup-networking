import Link from "next/link";
import { Cookie, ArrowRight } from "lucide-react";

export default function CookiesPage() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-28 text-left">
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-8 md:p-12">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand-400">
          <Cookie className="h-4 w-4" /> Cookies
        </div>
        <h1 className="text-4xl font-bold text-white">Cookie Notice</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          StartupSync uses essential cookies for authentication and platform reliability, plus optional analytics cookies
          to improve product quality.
        </p>
        <Link
          href="/privacy"
          className="mt-8 inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/5"
        >
          Read Privacy Policy <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
