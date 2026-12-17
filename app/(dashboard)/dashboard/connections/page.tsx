import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { redirect } from "next/navigation";
import { getUserConnections } from "@/lib/queries/connection.queries";
import { getMyMatches } from "@/lib/queries/growth.queries";
import { ConnectionsManager } from "@/components/connections/ConnectionsManager";
import { Users, Orbit, List, Map } from "lucide-react";

export const metadata: Metadata = { title: "My Network" };

export default async function ConnectionsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [connections, suggestedMatches] = await Promise.all([
    getUserConnections(user.id),
    getMyMatches(user.id, 1, 10)
  ]);

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      {/* Premium Header Command Center */}
      <div className="mb-8 rounded-2xl border border-indigo-500/10 bg-gradient-to-br from-indigo-500/[0.03] via-transparent to-purple-500/[0.03] p-6 backdrop-blur-xl sm:p-8 relative overflow-hidden shadow-lg dark:border-border/80 dark:from-indigo-950/[0.05] dark:to-purple-950/[0.05]">
        {/* Decorative background glows */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 blur-[90px] rounded-full pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-60 h-60 bg-purple-500/5 blur-[70px] rounded-full pointer-events-none" />
        
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 dark:border-indigo-900/30 dark:bg-indigo-950/40 px-3 py-1 text-[10px] uppercase tracking-widest font-black text-indigo-650 dark:text-indigo-400">
              <Orbit className="h-3.5 w-3.5 signal-pulse text-indigo-500" />
              Professional Social Layer
            </span>
            <h1 className="font-display font-black text-slate-800 dark:text-zinc-50 text-3xl tracking-tight sm:text-4xl">
              My Network
            </h1>
            <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
              Manage mutual connections and incoming collaboration requests. Connections unlock direct messaging and warm-intro paths, whereas Following subscribes only to async feed and launch updates.
            </p>
          </div>

          {/* View Toggle */}
          <div className="flex items-center gap-1 p-1 bg-slate-100/85 dark:bg-background/80 border border-slate-200/50 dark:border-border/80 rounded-xl self-start lg:self-center shrink-0 shadow-sm backdrop-blur-md">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 border border-slate-200/10 dark:border-border/60 shadow-sm cursor-default">
              <List className="h-3.5 w-3.5" />
              <span>List View</span>
            </span>
            <Link
              href="/dashboard/network-map"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200 hover:bg-slate-100/50 dark:hover:bg-card/80 dark:bg-card/50 transition-all"
            >
              <Map className="h-3.5 w-3.5" />
              <span>Ecosystem Map</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Interactive Connections Manager */}
      <ConnectionsManager initialConnections={connections} currentUserId={user.id} suggestedMatches={suggestedMatches} />
    </div>
  );
}
