import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getStartupsByOwner } from "@/lib/queries/startup.queries";
import { JobFormClient } from "./job-form";
import { FileText, Plus, Zap, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Post a Job" };

export default async function NewJobPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (!user.billing_tier || user.billing_tier === "builder") {
    return (
      <div className="flex h-full w-full items-center justify-center p-8">
        <div className="max-w-xl rounded-[2.5rem] border border-blue-500/20 bg-card dark:bg-background/80 p-10 text-center backdrop-blur-2xl dark:border-border/60 text-foreground relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 via-transparent to-transparent pointer-events-none" />
          <div className="absolute -top-12 -left-12 w-36 h-36 bg-blue-500/10 blur-3xl rounded-full pointer-events-none" />
          <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-indigo-500/10 blur-3xl rounded-full pointer-events-none" />
          
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg mb-6">
            <Zap className="h-8 w-8 text-white animate-pulse" />
          </div>

          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-[10px] uppercase tracking-wider font-extrabold text-blue-600 dark:text-blue-400">
            <Sparkles className="h-3.5 w-3.5" /> Job Blueprints Gate
          </span>

          <h2 className="mt-4 font-display text-3xl font-black tracking-tight">Post open roles on StartupSync</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground dark:text-zinc-400 font-semibold max-w-sm mx-auto">
            Job postings and hiring tools are premium features restricted to Founder and Recruiter tiers. Upgrade to start reviewing candidates.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/checkout?plan=founder" className="w-full sm:w-auto">
              <Button className="h-12 w-full sm:px-8 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-blue-500/20">
                Upgrade to Founder ($49/mo)
              </Button>
            </Link>
            <Link href="/pricing" className="w-full sm:w-auto">
              <Button variant="ghost" className="h-12 w-full sm:px-8 rounded-xl border border-border/80 dark:border-white/5 bg-muted/40 dark:bg-white/[0.02] hover:bg-muted dark:hover:bg-white/[0.06] text-foreground dark:text-zinc-300 font-bold">
                View pricing plans
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const startups = await getStartupsByOwner(user.id);

  if (startups.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center p-8">
        <div className="max-w-md rounded-3xl border border-white/40 bg-white/30 p-10 text-center backdrop-blur-2xl dark:border-border/50 dark:bg-card/30">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <FileText className="h-8 w-8" />
          </div>
          <h2 className="mt-6 font-display text-2xl font-black text-slate-900 dark:text-white">Post a Job</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-zinc-400">
            You need to create a startup profile before you can post open roles.
          </p>
          <Link
            href="/dashboard/startups/new"
            className="mt-8 flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 font-bold text-white transition-all hover:bg-indigo-700 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/25"
          >
            <Plus className="h-4 w-4" />
            Create Startup
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      <div className="mb-10 rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-emerald-500/[0.05] p-6 sm:p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-indigo-500/20 dark:from-indigo-950/30 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none" />
        
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 dark:border-indigo-900/40 dark:bg-indigo-950/40 px-3 py-1.5 text-[10px] uppercase tracking-wider font-extrabold text-indigo-700 dark:text-indigo-400">
              <FileText className="h-3.5 w-3.5 text-indigo-500" />
              Role Blueprint
            </span>
            <h1 className="font-display font-black text-slate-900 dark:text-white text-3xl tracking-tight sm:text-4xl">
              Post a Transparent Role
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-semibold max-w-xl leading-relaxed">
              Top 1% talent demands transparency. Roles with clear equity and salary bands receive 4x higher signal applications.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <JobFormClient startups={startups} />
      </div>
    </div>
  );
}
