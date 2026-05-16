import Link from "next/link";
import { MessageSquare, ArrowRight } from "lucide-react";

export default function CommunityPage() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-28 text-left">
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-8 md:p-12">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand-400">
          <MessageSquare className="h-4 w-4" /> Community
        </div>
        <h1 className="text-4xl font-bold text-white">Builder Community</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Join founder and builder conversations, ask questions, and share updates with the StartupSync network.
        </p>
        <Link
          href="/dashboard/community"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
        >
          Open Community Chat <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
