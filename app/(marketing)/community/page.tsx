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
    <div className="page-shell relative flex min-h-screen flex-col bg-background overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] h-[600px] w-[600px] rounded-full bg-violet-500/10 blur-[130px] animate-pulse-glow" />
        <div className="absolute bottom-[-10%] left-[-10%] h-[550px] w-[550px] rounded-full bg-blue-500/8 blur-[120px] animate-pulse-glow" />
        <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.18)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.18)_1px,transparent_1px)] bg-[size:36px_36px]" />
      </div>

      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center mb-20">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
              <MessageSquare className="h-4 w-4" /> Community
            </div>
            <h1 className="font-display text-gradient text-5xl md:text-7xl font-black tracking-tight mb-6">
              Where Builders Connect
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              Join thousands of founders and operators sharing knowledge, answering questions, and building the future together.
            </p>
            <div className="mt-8">
              <Link href="/dashboard/community" className="btn-shine-effect inline-flex items-center gap-2 rounded-xl bg-violet-600 px-8 py-4 text-sm font-bold text-white shadow-xl shadow-violet-500/20 hover:bg-violet-700 transition-all">
                Join the Conversation <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-24">
            <div className="saas-card p-6 text-center">
              <div className="text-3xl font-black text-foreground mb-1">12k+</div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Members</div>
            </div>
            <div className="saas-card p-6 text-center">
              <div className="text-3xl font-black text-foreground mb-1">500+</div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Weekly Threads</div>
            </div>
            <div className="saas-card p-6 text-center">
              <div className="text-3xl font-black text-foreground mb-1">95%</div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Response Rate</div>
            </div>
            <div className="saas-card p-6 text-center">
              <div className="text-3xl font-black text-foreground mb-1">24/7</div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Always Active</div>
            </div>
          </div>

          <section className="mb-24">
            <div className="mb-12 text-center">
              <h2 className="font-display text-3xl font-black mb-4">Featured Discussions</h2>
              <p className="text-muted-foreground">Jump into the most active topics right now.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6">
              {topics.map((t) => (
                <div key={t.title} className="saas-card saas-card-hover p-8 cursor-pointer border-border/40">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="mb-4 inline-flex rounded-xl bg-violet-500/10 p-3 text-violet-600 dark:text-violet-400">
                        <t.icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-xl font-bold mb-2">{t.title}</h3>
                      <p className="text-sm text-muted-foreground">{t.desc}</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[2.5rem] bg-card border border-border/60 p-12 text-center">
            <h2 className="font-display text-3xl font-black mb-6">Community Guidelines</h2>
            <div className="max-w-2xl mx-auto space-y-4 text-left">
              <div className="flex gap-4 p-4 rounded-xl bg-muted/50 border border-border/50">
                <div className="text-emerald-500 font-black">01</div>
                <div>
                  <h4 className="font-bold text-sm mb-1">Give before you ask</h4>
                  <p className="text-xs text-muted-foreground">Share your knowledge and help others before requesting favors or intros.</p>
                </div>
              </div>
              <div className="flex gap-4 p-4 rounded-xl bg-muted/50 border border-border/50">
                <div className="text-emerald-500 font-black">02</div>
                <div>
                  <h4 className="font-bold text-sm mb-1">No pure self-promotion</h4>
                  <p className="text-xs text-muted-foreground">Launch announcements belong in the specific Launch channels, not general discussion.</p>
                </div>
              </div>
              <div className="flex gap-4 p-4 rounded-xl bg-muted/50 border border-border/50">
                <div className="text-emerald-500 font-black">03</div>
                <div>
                  <h4 className="font-bold text-sm mb-1">Assume positive intent</h4>
                  <p className="text-xs text-muted-foreground">We're all building hard things. Be kind, constructive, and supportive.</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
