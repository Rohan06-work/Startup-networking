import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getStartupById } from "@/lib/queries/startup.queries";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { StartupForm } from "@/components/startups/StartupForm";
import { Rocket } from "lucide-react";

export const metadata: Metadata = { title: "Edit Startup | StartupSync" };

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditStartupPage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const startup = await getStartupById(id);
  if (!startup) notFound();

  // Authorize owner
  if (startup.owner_id !== user.id) {
    redirect(`/dashboard/startups/${id}`);
  }

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      <div className="mb-10 rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-violet-500/[0.05] p-6 sm:p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-indigo-500/20 dark:from-indigo-950/30 relative overflow-hidden group max-w-4xl mx-auto">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none" />
        
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 dark:border-indigo-900/40 dark:bg-indigo-950/40 px-3 py-1.5 text-[10px] uppercase tracking-wider font-extrabold text-indigo-700 dark:text-indigo-400">
              <Rocket className="h-3.5 w-3.5 text-indigo-500" />
              Startup Hub
            </span>
            <h1 className="font-display font-black text-slate-900 dark:text-white text-3xl tracking-tight sm:text-4xl">
              Edit {startup.name}
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-semibold max-w-xl leading-relaxed">
              Refine your brand messaging, update your metrics, and customize your logo and banner presentation.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto animate-rise-in">
        <StartupForm startup={startup as any} />
      </div>
    </div>
  );
}
