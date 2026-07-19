import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getDistributionCampaigns, getOwnedStartups } from "@/lib/queries/growth.queries";
import { DistributionForm } from "./distribution-form";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Megaphone, Send, Building2, ChevronLeft, ChevronRight, Activity, Calendar, Sparkles } from "lucide-react";

export const metadata = {
  title: "Distribution Strategy | StartupSync",
};

export default async function DistributionPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  const page = Math.max(1, Number(params?.page || "1") || 1);

  const user = await getCurrentUser();
  if (!user) return null;

  const [campaigns, startups] = await Promise.all([
    getDistributionCampaigns(user.id, page, 20),
    getOwnedStartups(user.id),
  ]);

  const hasNextPage = campaigns.length === 20;
  const prevPage = page > 1 ? page - 1 : null;
  const nextPage = hasNextPage ? page + 1 : null;

  // Calculate quick stats
  const totalCampaigns = campaigns.length;
  const uniqueChannels = new Set(
    campaigns.flatMap((c: any) => c.channels || [])
  );
  const connectedStartupsCount = startups.length;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 animate-rise-in relative">
      
      {/* Ambient background orbs */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/10 dark:bg-blue-500/10 blur-[120px] mix-blend-screen animate-pulse [animation-duration:20s]" />
        <div className="absolute top-[40%] right-[-5%] w-[500px] h-[500px] rounded-full bg-violet-500/10 dark:bg-violet-500/10 blur-[130px] mix-blend-screen animate-pulse [animation-duration:25s]" />
      </div>

      {/* ── Welcome Header Area ─────────────────────────── */}
      <header className="relative mb-10 overflow-hidden rounded-[2.5rem] p-8 sm:p-10 premium-glass-card shadow-2xl shadow-blue-500/5 group flex flex-col gap-8 md:flex-row md:items-end md:justify-between border border-white/20 dark:border-white/10 text-left">
        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/10 dark:from-white/10 dark:to-white/5 pointer-events-none" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none group-hover:scale-110 transition-transform duration-1000" />
        
        <div className="relative z-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/15 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-blue-700 dark:text-blue-300 shadow-sm backdrop-blur-md">
            <Megaphone className="h-4 w-4 text-blue-500" />
            Growth Engine • GTM Strategy
          </span>
          
          <h1 className="font-display text-5xl font-black tracking-tight text-slate-900 dark:text-white drop-shadow-sm">
            Distribution <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-violet-600 dark:from-blue-400 dark:to-violet-400">Campaigns</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-base font-medium max-w-2xl leading-relaxed">
            Plan, choreograph, and execute launch distribution across organic channels to amplify build logs and milestone updates.
          </p>
        </div>
      </header>

      {/* ── KPI Grid ────────────────────────────── */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-10">
        <StatCard
          label="Total GTM Campaigns"
          value={totalCampaigns}
          icon="activity"
        />
        <StatCard
          label="Active Target Channels"
          value={uniqueChannels.size}
          icon="sparkles"
        />
        <StatCard
          label="Connected Ventures"
          value={connectedStartupsCount}
          icon="building"
        />
      </div>

      {/* ── Form Section ─────────────────────────── */}
      <div className="mb-10 text-left">
        <DistributionForm startups={startups as any[]} />
      </div>

      {/* ── Campaigns Feed ───────────────────────── */}
      <div className="space-y-6 text-left">
        <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Send className="h-5 w-5 text-indigo-500" />
          Active Campaigns Feed
        </h2>

        <div className="grid gap-6 md:grid-cols-2">
          {campaigns.map((campaign: any) => (
            <Card key={campaign.id} variant="glass" className="p-6 flex flex-col justify-between hover:border-indigo-500/25 transition-all">
              <CardContent className="p-0 space-y-4">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] uppercase font-black tracking-widest text-blue-500 bg-blue-500/10 px-2.5 py-1 rounded-md">
                    {campaign.status || "active"}
                  </span>
                  <span className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {new Date(campaign.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                    {campaign.title}
                  </h3>
                  {campaign.startup?.name && (
                    <p className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-indigo-400" /> Linked Startup: {campaign.startup.name}
                    </p>
                  )}
                </div>

                <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400 leading-relaxed line-clamp-3 bg-slate-50 dark:bg-zinc-950/40 border border-border/40 rounded-xl p-3">
                  {campaign.content_angle}
                </p>

                {/* Target Channels */}
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {(campaign.channels || []).map((ch: string) => (
                    <span
                      key={ch}
                      className="inline-flex items-center rounded-full border border-violet-500/20 bg-violet-500/5 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-violet-650 dark:text-violet-400"
                    >
                      {ch.trim()}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {campaigns.length === 0 && (
          <div className="rounded-[2rem] border border-dashed border-border bg-card/10 p-12 text-center flex flex-col items-center justify-center space-y-3">
            <Megaphone className="h-10 w-10 text-muted-foreground/50" />
            <h3 className="text-sm font-black text-slate-800 dark:text-zinc-200">No campaigns launched yet</h3>
            <p className="text-xs text-muted-foreground max-w-sm">
              Create your first campaign above to organize your content distribution pathways across organic GTM channels.
            </p>
          </div>
        )}
      </div>

      {/* ── Pagination ───────────────────────────── */}
      {campaigns.length > 0 && (
        <div className="mt-10 flex items-center justify-between border-t border-border/60 pt-6">
          {prevPage ? (
            <Link href={`/dashboard/distribution?page=${prevPage}`}>
              <Button variant="outline" className="h-10 rounded-xl px-4 text-xs font-black uppercase tracking-wider flex items-center gap-1">
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
            </Link>
          ) : (
            <div />
          )}
          <span className="text-xs font-black text-muted-foreground uppercase">Page {page}</span>
          {nextPage ? (
            <Link href={`/dashboard/distribution?page=${nextPage}`}>
              <Button variant="outline" className="h-10 rounded-xl px-4 text-xs font-black uppercase tracking-wider flex items-center gap-1">
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          ) : (
            <div />
          )}
        </div>
      )}
    </div>
  );
}
