import Link from "next/link";
import { Zap } from "lucide-react";
import { redirectIfAuthenticated } from "@/lib/supabase/guards";
import { FounderVector, WarmBridge } from "@/components/ui/SynapseGlyphs";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await redirectIfAuthenticated("/dashboard");

  return (
    <div className="page-shell flex min-h-screen relative overflow-hidden bg-card dark:bg-background text-foreground font-sans">
      {/* Background Kinetic Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/15 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/10 blur-[140px] rounded-full pointer-events-none" />

      {/* 55% Left Panel — Kinetic Particle Web & Global Startup Hubs */}
      <div className="relative hidden overflow-hidden border-r border-border/60 bg-card dark:bg-background lg:flex lg:w-[55%] flex-col justify-between p-12 select-none">
        {/* Background Grid Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#3B82F6_1px,transparent_1px)] [background-size:28px_28px] opacity-15" />

        <Link href="/" className="flex items-center gap-3 self-start z-10 group">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-xl shadow-blue-500/25 transition-transform group-hover:scale-105">
            <Zap className="h-6 w-6 text-foreground" />
          </div>
          <div>
            <span className="text-2xl font-black tracking-tight text-foreground">StartupSync</span>
            <span className="block text-[10px] uppercase font-bold tracking-widest text-emerald-600 dark:text-emerald-400">Kinetic Synapse OS</span>
          </div>
        </Link>

        {/* Global Hub Particle Conduit Visualizer */}
        <div className="relative z-10 my-auto py-8">
          <div className="mb-6 flex items-center gap-3">
            <WarmBridge className="w-10 h-6" />
            <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-blue-600 dark:text-blue-400">
              Synapse Network Nodes
            </span>
          </div>

          <h2 className="font-black text-5xl tracking-tight text-foreground leading-tight">
            Connect with tier-1 <span className="bg-gradient-to-r from-blue-400 via-emerald-400 to-purple-400 bg-clip-text text-transparent">founders & investors</span> across global hubs.
          </h2>

          <div className="mt-8 grid grid-cols-2 gap-4">
            {[
              { hub: "San Francisco", stats: "AI & Infrastructure Builders", color: "#3B82F6" },
              { hub: "Bengaluru", stats: "SaaS & Engineering Teams", color: "#10B981" },
              { hub: "London", stats: "Fintech & Seed Founders", color: "#8B5CF6" },
              { hub: "Berlin", stats: "Product & Open Source", color: "#F59E0B" },
            ].map((node) => (
              <div key={node.hub} className="synapse-glass rounded-2xl p-4 border border-white/10 flex items-center gap-3">
                <FounderVector className="w-8 h-8" />
                <div>
                  <div className="text-sm font-extrabold text-foreground">{node.hub}</div>
                  <div className="text-xs text-muted-foreground font-medium">{node.stats}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-500 font-semibold flex items-center justify-between border-t border-slate-900 pt-6">
          <span>© {new Date().getFullYear()} StartupSync • Sovereign Execution Engine</span>
          <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            Global Mesh Online
          </span>
        </div>
      </div>

      {/* 45% Right Panel — Form Gateway */}
      <div className="flex w-full items-center justify-center px-6 py-12 lg:w-[45%] relative z-10">
        <div className="w-full max-w-md rounded-synapse border border-border/80 bg-muted/60 dark:bg-card/90 p-8 shadow-2xl backdrop-blur-2xl relative overflow-hidden">
          <div className="relative z-10">{children}</div>
        </div>
      </div>
    </div>
  );
}

