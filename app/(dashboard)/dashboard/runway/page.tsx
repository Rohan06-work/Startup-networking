import { requireUser } from "@/lib/supabase/guards";
import { createClient } from "@/lib/supabase/server";
import { RunwayStudioClient, type RunwayRealStartupContext } from "@/components/startups/RunwayStudioClient";
import { Calculator } from "lucide-react";

export const metadata = {
  title: "Runway & Equity Studio",
  description:
    "Model startup cash runway, hiring burn impact, break-even trajectory, and SAFE/Seed dilution from your real startup and hiring records.",
};

export default async function RunwayStudioPage() {
  const user = await requireUser("/dashboard/runway");
  const supabase = await createClient();

  const [{ data: startups }, { data: founderScore }] = await Promise.all([
    supabase
      .from("startups")
      .select("id, name, stage, team_size, funding_raised")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false }),
    (supabase as any)
      .from("founder_scores")
      .select("stripe_revenue_usd")
      .eq("profile_id", user.id)
      .maybeSingle(),
  ]);

  const startupIds = (startups || []).map((s: any) => s.id);
  const { data: openJobs } = startupIds.length
    ? await supabase
        .from("jobs")
        .select("id, startup_id, salary_min, salary_max")
        .in("startup_id", startupIds)
        .eq("status", "open")
    : { data: [] };

  const verifiedMrrUsd = Number(founderScore?.stripe_revenue_usd) || 0;

  const startupContexts: RunwayRealStartupContext[] = (startups || []).map((s: any) => {
    const jobsForStartup = (openJobs || []).filter((j: any) => j.startup_id === s.id);
    const annualSalaries = jobsForStartup
      .map((j: any) => {
        const min = Number(j.salary_min) || 0;
        const max = Number(j.salary_max) || 0;
        if (min > 0 && max > 0) return (min + max) / 2;
        return max || min;
      })
      .filter((v: number) => v > 0);

    const avgAnnualSalary =
      annualSalaries.length > 0
        ? annualSalaries.reduce((sum: number, val: number) => sum + val, 0) / annualSalaries.length
        : 0;

    return {
      startupId: s.id,
      startupName: s.name,
      stage: s.stage || null,
      teamSize: Number(s.team_size) || 0,
      fundingRaisedLabel: s.funding_raised || null,
      openRolesCount: jobsForStartup.length,
      avgMonthlyHireCostFromJobs: avgAnnualSalary > 0 ? Math.round(avgAnnualSalary / 12) : 0,
      verifiedMrrUsd,
    };
  });

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 animate-rise-in text-left">
      <header className="mb-8 border-b border-border pb-6">
        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <Calculator className="h-3.5 w-3.5 text-blue-500" />
          Founder Financial OS
        </span>
        <h1 className="font-display text-3xl font-black tracking-tight text-foreground sm:text-4xl">
          Runway, Burn &amp; Dilution Studio
        </h1>
        <p className="mt-2 max-w-2xl text-sm font-medium text-muted-foreground">
          Deterministic cash runway, hiring burn, and SAFE/Seed dilution calculator seeded only from your live startup records and your own entered figures.
        </p>
      </header>

      <RunwayStudioClient startups={startupContexts} verifiedMrrUsd={verifiedMrrUsd} />
    </div>
  );
}
