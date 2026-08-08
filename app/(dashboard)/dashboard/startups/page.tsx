import { getCurrentUser } from "@/lib/actions/auth.actions";
import { startupRepository } from "@/src/config/dependencies";
import { VenturePortfolio } from "@/components/startups/VenturePortfolio";

export default async function DashboardStartupsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const startups = await startupRepository.getStartupsByOwner(user.id);

  return (
    <div className="animate-rise-in">
      <VenturePortfolio
        ventures={startups.map((startup) => ({
          id: startup.id,
          name: startup.name,
          tagline: startup.tagline,
          description: startup.description,
          logoUrl: startup.logo_url,
          stage: startup.stage,
          industry: startup.industry,
          memberCount: startup.member_count || 1,
          openJobsCount: startup.open_jobs_count || 0,
        }))}
      />
    </div>
  );
}
