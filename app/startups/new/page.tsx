import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { StartupForm } from "@/components/startups/StartupForm";
import { Rocket, ShieldCheck, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { redirect } from "next/navigation";

export default async function NewStartupPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/startups/new");

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 selection:bg-indigo-500/30 dark:bg-[#0A0A0A]">
      <Navbar />
      <main className="relative flex-1 overflow-hidden pb-20 pt-28">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-48 -top-36 h-[38rem] w-[38rem] rounded-full bg-indigo-500/10 blur-[120px] dark:bg-indigo-500/5" />
          <div className="absolute -left-48 top-64 h-[30rem] w-[30rem] rounded-full bg-blue-500/10 blur-[110px] dark:bg-blue-500/5" />
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-[0.035] dark:opacity-[0.02]" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <header className="mb-8 rounded-3xl border border-indigo-500/20 bg-white/45 p-6 shadow-sm backdrop-blur-2xl dark:bg-zinc-900/35 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"><Rocket className="h-6 w-6" /></div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">Venture launchpad</p>
                <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">Turn your work into a discoverable venture.</h1>
                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-slate-600 dark:text-zinc-400">Create a high-signal startup profile that helps the right builders, candidates, and collaborators find you.</p>
              </div>
            </div>
            <div className="mt-6 grid gap-3 border-t border-slate-200/70 pt-5 text-xs font-semibold text-slate-600 dark:border-zinc-800 dark:text-zinc-400 sm:grid-cols-2">
              <span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 text-indigo-500" /> Guided, three-step setup</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Preview and edit anytime</span>
            </div>
          </header>
          <StartupForm />
        </div>
      </main>
      <Footer />
    </div>
  );
}
