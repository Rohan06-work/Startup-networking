import { WorkspaceContainer } from "@/components/shared/WorkspaceContainer";
import { AiConnectionBanner } from "@/components/shared/AiConnectionBanner";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { assetRepository } from "@/src/config/dependencies";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Briefcase, Calendar, Sparkles } from "lucide-react";

export const metadata = {
  title: "AI Startup Workspace",
};

export default async function AIToolsPage() {
  const profile = await getCurrentUser();
  if (!profile) redirect("/login");

  // Fetch saved documents from database (automatic fallback to growth_events is handled by repository)
  const assets = await assetRepository.getAssetsByProfile(profile.id);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8 animate-rise-in text-left">
      
      {/* Page Header */}
      <header className="mb-8 flex flex-col gap-6 border-b border-border/60 pb-7 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Interactive Founder OS
          </span>
          <h1 className="font-display text-gradient text-4xl font-black tracking-tight sm:text-5xl">
            AI Startup Workspace
          </h1>
          <p className="text-muted-foreground mt-2 text-base font-semibold">
            Generate documents, save progress, iterate drafts with AI, and copy shareable links.
          </p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/build-log">
            <button className="h-11 rounded-xl border border-border/80 bg-white/70 dark:bg-card/70 px-5 text-xs font-bold hover:bg-muted/75 transition-colors">
              Open Build Log
            </button>
          </Link>
          <Link href="/dashboard/distribution">
            <button className="h-11 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white px-5 text-xs font-bold hover:bg-zinc-800 transition-colors shadow-md">
              Plan Distribution
            </button>
          </Link>
        </div>
      </header>

      {/* AI Connection State Alert */}
      <AiConnectionBanner />

      {/* Main Workspace UI */}
      <WorkspaceContainer initialAssets={assets} userId={profile.id} />
      
    </div>
  );
}
