import Link from "next/link";
import { CheckCircle2, Clock, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LandingFinalCta({ isAuthenticated }: { isAuthenticated: boolean }) {
  return (
    <section
      className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      aria-label="Signup Call To Action"
    >
      <div className="relative overflow-hidden rounded-[2.5rem] border border-border/80 bg-card/65 px-8 py-16 text-center shadow-xl backdrop-blur-2xl sm:px-16 sm:py-24">
        <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.03] to-violet-500/[0.03] dark:from-blue-500/[0.05] to-violet-500/[0.05]" />
          <div className="absolute -top-[30%] -left-[10%] w-[350px] h-[350px] rounded-full bg-blue-500/10 dark:bg-blue-500/15 blur-[90px] animate-float-orb-1" />
          <div className="absolute -bottom-[30%] -right-[10%] w-[320px] h-[320px] rounded-full bg-violet-500/10 dark:bg-violet-500/15 blur-[90px] animate-float-orb-2" />
        </div>

        <div className="mx-auto max-w-2xl relative z-10">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 dark:border-indigo-900/40 bg-indigo-50/80 dark:bg-indigo-950/40 px-3 py-1.5 text-xs font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-widest">
            Start building today
          </span>

          <h2 className="font-display text-gradient text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl mb-6 text-balance leading-none">
            Ready to turn network momentum into growth?
          </h2>

          <p className="text-sm text-muted-foreground mb-10 max-w-lg mx-auto font-semibold leading-relaxed">
            Create your personalized founder profile, access growth playbooks, and connect with top-tier operators.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link href="/resources" className="w-full sm:w-auto">
              <Button
                variant="gradient"
                size="xl"
                className="w-full shadow-xl shadow-blue-500/15 group relative overflow-hidden rounded-2xl"
              >
                <span className="absolute inset-0 w-1/3 h-full bg-white/20 transform -skew-x-12 -translate-x-full group-hover:animate-shimmer-sweep pointer-events-none" />
                Explore Value Hub
              </Button>
            </Link>
            <Link href={isAuthenticated ? "/dashboard" : "/signup"} className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="xl"
                className="w-full rounded-2xl border-slate-200 dark:border-zinc-800 bg-white/40 dark:bg-zinc-950/20 text-slate-700 dark:text-zinc-300 hover:bg-slate-100/50 dark:hover:bg-zinc-900/50"
              >
                {isAuthenticated ? "Open Command Center" : "Create Free Profile"}
              </Button>
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-semibold text-muted-foreground/80">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              No credit card required
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-blue-500" />
              2-minute setup
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="h-4 w-4 text-amber-500" />
              Free forever
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
