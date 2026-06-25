import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Transparency",
  description: "How StartupSync generates and explains suggestions.",
};

export default function AiTransparencyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-20">
      <p className="text-xs font-black uppercase tracking-widest text-blue-600">Trust center</p>
      <h1 className="mt-3 font-display text-4xl font-black text-foreground">How AI suggestions work</h1>
      <div className="mt-8 space-y-6 text-sm leading-7 text-muted-foreground">
        <section>
          <h2 className="text-lg font-black text-foreground">Signals we use</h2>
          <p>Suggestions use profile roles, stated goals, skills, startup stage, location, collaboration preferences, recent activity, and mutual-network context. Each match displays its strongest reasons.</p>
        </section>
        <section>
          <h2 className="text-lg font-black text-foreground">What scores mean</h2>
          <p>Scores rank likely relevance; they are not guarantees, identity judgments, credit scores, employment decisions, or investment recommendations. Users always decide whether to connect, hire, apply, or invest.</p>
        </section>
        <section>
          <h2 className="text-lg font-black text-foreground">Your controls</h2>
          <p>You can edit your profile signals, change visibility, dismiss suggestions, control optional notifications, block users, and report unsafe behavior. Private content is excluded unless its audience rules allow access.</p>
        </section>
        <section>
          <h2 className="text-lg font-black text-foreground">Human oversight</h2>
          <p>Trusted badges require manual review. Moderation and billing decisions are not delegated to the matching model. Generated outreach remains editable before it is sent.</p>
        </section>
      </div>
      <Link href="/dashboard/settings" className="mt-8 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 text-sm font-black text-white">
        Review my controls
      </Link>
    </main>
  );
}
