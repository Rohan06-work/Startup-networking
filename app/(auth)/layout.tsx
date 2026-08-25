import Link from "next/link";
import { Zap } from "lucide-react";
import { redirectIfAuthenticated } from "@/lib/supabase/guards";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await redirectIfAuthenticated("/dashboard");

  return (
    <div className="page-shell enterprise-shell flex min-h-screen relative overflow-hidden bg-slate-950/10">
      {/* Background Mesh elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none animate-pulse-subtle" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-500/10 blur-[120px] rounded-full pointer-events-none animate-pulse-subtle" />

      {/* Left panel — branding */}
      <div className="relative hidden overflow-hidden border-r border-border/40 bg-slate-950/[0.02] dark:bg-slate-950/[0.01] lg:flex lg:w-1/2">
        <div className="absolute top-1/4 left-1/4 h-80 w-80 rounded-full bg-blue-500/5 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link href="/" className="flex items-center gap-2.5 self-start group">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-500/20 transition-all duration-300 group-hover:rotate-12">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-black font-display text-gradient">StartupSync</span>
          </Link>

          <div className="max-w-lg text-left my-auto">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3.5 py-1 text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-widest font-display">
              India's Founder Network
            </span>
            <h2 className="font-display text-5xl font-black leading-tight tracking-tight text-slate-950 dark:text-white sm:text-6xl">
              Meet the people your startup needs <span className="text-indigo-600 dark:text-indigo-400">next</span>.
            </h2>
            <p className="mt-5 text-base font-semibold text-muted-foreground leading-relaxed">
              Discover startups, connect with active builders, and build real-world relationships with absolute context.
            </p>
            <div className="mt-8 grid gap-3 text-sm font-semibold">
              {[
                { label: "Verified Founder Profiles", desc: "No noise, only vetted operators build-in-public." },
                { label: "Equity-Transparent Discovery", desc: "Browse startups with high-clarity equity distributions." },
                { label: "Context-First Hiring Moves", desc: "Apply with personalized builder milestones instantly." }
              ].map((item) => (
                <div key={item.label} className="group rounded-2xl border border-border/80 bg-card/60 px-5 py-4 backdrop-blur-xl transition-all duration-300 hover:scale-[1.01] hover:border-blue-500/25 hover:bg-blue-500/[0.01]">
                  <p className="text-sm font-bold text-slate-900 dark:text-white transition-colors group-hover:text-blue-500">{item.label}</p>
                  <p className="text-xs text-muted-foreground font-semibold mt-1">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-muted-foreground/60 font-semibold self-start">
            © {new Date().getFullYear()} StartupSync. Built for active builders.
          </p>
        </div>
      </div>

      {/* Right panel — form container */}
      <div className="flex w-full items-center justify-center px-4 py-12 lg:w-1/2 relative z-10">
        <div className="w-full max-w-lg rounded-[2.5rem] border border-border bg-card/75 p-6 sm:p-8 shadow-[0_24px_70px_-48px_rgba(0,0,0,0.3)] backdrop-blur-2xl transition-all duration-500 hover:border-blue-500/25 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-2xl rounded-full pointer-events-none" />
          <div className="relative z-10">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
