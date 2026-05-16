import Link from "next/link";
import { Briefcase, ArrowRight } from "lucide-react";

export default function CareersPage() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-28 text-left">
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-8 md:p-12">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand-400">
          <Briefcase className="h-4 w-4" /> Careers
        </div>
        <h1 className="text-4xl font-bold text-white">Join StartupSync</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          We are hiring builders who care about founders. Browse active roles in the jobs board and apply directly.
        </p>
        <Link
          href="/jobs"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
        >
          View Open Roles <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
