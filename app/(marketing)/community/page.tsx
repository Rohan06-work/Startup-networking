import Link from "next/link";
import { MessageSquare, ArrowRight, Activity, Users, Flame, Zap } from "lucide-react";

const topics = [
  { title: "Hiring Strategy", desc: "Discuss compensation, sourcing, and closing candidates.", icon: Users },
  { title: "Growth Tactics", desc: "GTM strategies, product-led growth, and marketing.", icon: Flame },
  { title: "Tech Stack Decisions", desc: "Architecture, frameworks, and dev tools.", icon: Zap },
  { title: "Fundraising", desc: "Pitch decks, investor intros, and term sheets.", icon: Activity }
];

export default function CommunityPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-zinc-950">
      <main className="flex-1 pt-28 pb-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center mb-20">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 dark:border-violet-800/40 dark:bg-violet-950/30 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-violet-700 dark:text-violet-400">
              <MessageSquare className="h-4 w-4" /> Community
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-black tracking-tight mb-6 text-slate-900 dark:text-white">
              Where Builders{" "}
              <span className="text-violet-600 dark:text-violet-400">Connect</span>
            </h1>
            <p className="text-xl text-slate-500 dark:text-zinc-400 leading-relaxed max-w-3xl mx-auto font-medium">
              A focused space for founders and builders to share shipping updates, discuss tactics, and exchange warm help.
            </p>
            <div className="mt-10">
              <Link
                href="/dashboard/community"
                className="inline-flex items-center gap-2 rounded-full bg-violet-600 hover:bg-violet-700 px-8 py-4 text-sm font-bold text-white shadow-xl shadow-violet-500/20 transition-all hover:scale-[1.02]"
              >
                Join the Conversation <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-24">
            {[
              { val: "Circles", label: "Niche Peer Groups" },
              { val: "Channels", label: "Topic Discussions" },
              { val: "Public", label: "Build-in-Public Logs" },
              { val: "Verified", label: "Builder Profiles" },
            ].map(({ val, label }) => (
              <div key={label} className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 text-center">
                <div className="text-3xl font-black text-slate-900 dark:text-white mb-1">{val}</div>
                <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">{label}</div>
              </div>
            ))}
          </div>

          <section className="mb-24">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-3">Featured Discussions</h2>
              <p className="text-slate-500 dark:text-zinc-400 font-medium">Jump into the most active topics right now.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6">
              {topics.map((t) => (
                <Link key={t.title} href="/dashboard/community" className="group rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 hover:shadow-xl hover:-translate-y-1 hover:border-violet-300 dark:hover:border-violet-700/50 transition-all duration-200 flex items-start justify-between">
                  <div>
                    <div className="mb-4 inline-flex rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800/40 p-3 text-violet-600 dark:text-violet-400">
                      <t.icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-600 dark:text-violet-400 transition-colors">{t.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-zinc-400 font-medium">{t.desc}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-violet-500 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-12 text-center">
            <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-6">Community Guidelines</h2>
            <div className="max-w-2xl mx-auto space-y-4 text-left">
              {[
                { num: "01", title: "Give before you ask", desc: "Share your knowledge and help others before requesting favors or intros." },
                { num: "02", title: "No pure self-promotion", desc: "Launch announcements belong in the specific Launch channels, not general discussion." },
                { num: "03", title: "Assume positive intent", desc: "We're all building hard things. Be kind, constructive, and supportive." },
              ].map(({ num, title, desc }) => (
                <div key={num} className="flex gap-4 p-5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-700/50">
                  <div className="text-emerald-500 font-black text-lg shrink-0 pt-0.5">{num}</div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">{title}</h4>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
