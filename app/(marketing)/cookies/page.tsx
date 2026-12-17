import Link from "next/link";
import { Cookie, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CookiesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-zinc-950 text-slate-900 dark:text-white">
      <main className="flex-1 pt-32 pb-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-900/50 bg-blue-50 dark:bg-blue-950/40 px-4 py-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 mb-6 shadow-sm">
              <Cookie className="h-4 w-4" />
              <span>TRANSPARENCY & DATA PRIVACY</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
              Cookie & Tracking Notice
            </h1>
            
            <p className="mt-4 text-base text-slate-600 dark:text-zinc-400 font-medium leading-relaxed">
              We respect your privacy. Here is a transparent breakdown of how and why cookies are used on StartupSync.
            </p>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                Essential Strictly Necessary Cookies
              </h2>
              <p className="text-sm text-slate-600 dark:text-zinc-400 font-medium leading-relaxed mb-4">
                These cookies are required for fundamental security and platform operation, such as keeping you authenticated with Supabase, maintaining your user session, and preventing cross-site request forgery.
              </p>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" /> Always active for security
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <Cookie className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                Performance & Analytics Cookies
              </h2>
              <p className="text-sm text-slate-600 dark:text-zinc-400 font-medium leading-relaxed mb-4">
                We use anonymous diagnostic telemetry to monitor system performance, identify broken links, and understand which features create the most value for founders. No personal data or credentials are ever sold or shared with third-party advertisers.
              </p>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400">
                <CheckCircle2 className="h-4 w-4" /> Privacy-first telemetry (No ad tracking)
              </div>
            </div>

            <div className="rounded-3xl bg-slate-50 dark:bg-card/60 border border-slate-200 dark:border-zinc-800 p-8 text-center sm:text-left sm:flex sm:items-center sm:justify-between gap-6">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Need more details on data retention?</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium mt-1">Read our full Privacy Policy or reach out to our privacy officer.</p>
              </div>
              <Link href="/privacy" className="mt-4 sm:mt-0 inline-block">
                <Button className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 h-10 shadow-sm">
                  View Privacy Policy
                  <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Button>
              </Link>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
