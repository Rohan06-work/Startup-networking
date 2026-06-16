import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { redirect } from "next/navigation";
import { getUserConnections } from "@/lib/queries/connection.queries";
import { ConnectionsManager } from "@/components/connections/ConnectionsManager";
import { Users, Orbit } from "lucide-react";

export const metadata: Metadata = { title: "My Network | StartupSync" };

export default async function ConnectionsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const connections = await getUserConnections(user.id);

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      {/* Premium Header Command Center */}
      <div className="mb-8 rounded-2xl border border-indigo-500/10 bg-gradient-to-br from-indigo-500/[0.03] via-transparent to-purple-500/[0.03] p-6 backdrop-blur-xl sm:p-8 relative overflow-hidden shadow-lg dark:border-zinc-800/80 dark:from-indigo-950/[0.05] dark:to-purple-950/[0.05]">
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
            <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-zinc-400 max-w-xl leading-relaxed">
              Manage your professional builder connections, respond to incoming networking requests, and view sent invitations.
            </p>
          </div>
        </div>
      </div>

      {/* Main Interactive Connections Manager */}
      <ConnectionsManager initialConnections={connections} currentUserId={user.id} />
    </div>
  );
}
