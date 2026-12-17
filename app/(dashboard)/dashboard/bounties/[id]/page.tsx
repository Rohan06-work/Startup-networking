import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getBountyById, getBountySubmissions } from "@/lib/actions/bounty.actions";
import { BountySubmissionSection } from "@/components/bounties/BountySubmissionSection";
import { ArrowLeft, ShieldCheck, Coins, Trophy, Calendar, Sparkles, Building2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/Avatar";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: bounty } = await getBountyById(id);
  return {
    title: `${bounty?.title || "Bounty Challenge"} | StartupSync`,
    description: bounty?.description?.slice(0, 160) || "Proof-of-Execution engineering bounty",
  };
}

export default async function BountyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();

  const { data: bounty } = await getBountyById(id);
  if (!bounty) {
    notFound();
  }

  const { data: submissions } = await getBountySubmissions(id);
  const currentUserId = userData?.user?.id || null;

  // Determine if user owns the sponsoring startup
  let isOwner = false;
  if (currentUserId && bounty.startup_id) {
    const { data: startup } = await (supabase as any)
      .from("startups")
      .select("owner_id")
      .eq("id", bounty.startup_id)
      .single();
    if (startup?.owner_id === currentUserId) {
      isOwner = true;
    }
  }

  const daysRemaining = bounty.deadline
    ? Math.max(1, Math.round((new Date(bounty.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 7;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-rise-in">
      {/* Back button */}
      <div className="mb-6">
        <Link href="/dashboard/bounties">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Bounty Arena</span>
          </Button>
        </Link>
      </div>

      {/* Challenge Hero Banner */}
      <div className="p-8 sm:p-10 rounded-3xl bg-card border border-border shadow-xl relative overflow-hidden mb-8">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            {/* Startup sponsor info */}
            <div className="flex items-center gap-3">
              <Avatar
                src={bounty.startup?.logo_url || undefined}
                name={bounty.startup?.company_name || "Sponsor"}
                size="md"
              />
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Sponsored Challenge by
                </span>
                <h4 className="font-bold text-foreground text-sm">
                  {bounty.startup?.company_name || "StartupSync Syndicate"}
                </h4>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight leading-tight">
              {bounty.title}
            </h1>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 pt-1">
              {bounty.skills?.map((skill: string) => (
                <span
                  key={skill}
                  className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Reward & Escrow Pill Card */}
          <div className="p-6 rounded-2xl bg-muted/40 border border-border/80 backdrop-blur-md shrink-0 space-y-4 md:w-64">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Pledged Reward
              </span>
              <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                ${bounty.reward_amount?.toLocaleString() || 500}
                <span className="text-xs font-bold text-muted-foreground ml-1">USD</span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-border/60 text-xs">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-500" />
                  Settlement
                </span>
                <span className="font-bold text-foreground">Direct on PR merge</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Trophy className="h-3.5 w-3.5 text-indigo-500" />
                  Reputation XP
                </span>
                <span className="font-bold text-foreground">+250 XP</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-amber-500" />
                  Time remaining
                </span>
                <span className="font-bold text-foreground">{daysRemaining} days</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Challenge Details & Submissions */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Problem Statement Card */}
          <div className="p-8 rounded-3xl bg-card border border-border shadow-sm">
            <h2 className="text-xl font-bold text-foreground mb-4">
              Challenge Overview & Requirements
            </h2>
            <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
              {bounty.description}
            </div>
          </div>

          {/* Submissions and Submission Form */}
          <BountySubmissionSection
            bountyId={bounty.id}
            isOwner={isOwner}
            currentUserId={currentUserId}
            initialSubmissions={submissions || []}
          />
        </div>

        {/* Sidebar: Rules & Escrow FAQ */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-card border border-border shadow-sm space-y-4">
            <h3 className="font-bold text-foreground text-sm flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-blue-500" />
              <span>How Bounty Arena Works</span>
            </h3>
            <ul className="space-y-3 text-xs text-muted-foreground leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>1. Fork & Solve</strong>: Implement the requirements in a pull request according to acceptance criteria.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>2. Submit PR</strong>: Provide your PR link and brief architectural explanation above.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>3. Review &amp; Payout</strong>: When the startup merges your code, +250 XP is credited and direct founder payout is unlocked.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
