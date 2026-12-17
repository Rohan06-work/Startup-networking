import { createClient } from "@/lib/supabase/server";
import { buildLandingSnapshot, type LandingSnapshot } from "@/lib/marketing/landing-insights";
import { EXCLUDED_TEST_USERNAMES, filterOutTestRecords } from "@/lib/moderation/demo-filter";
import { startupHref } from "@/lib/routes/safe-redirect";

export interface PlatformStats {
  totalBuilders: number;
  totalFounders: number;
  publishedStartups: number;
  openJobs: number;
  activeBounties: number;
  verifiedConnections: number;
  productLaunches: number;
}

export interface ActivityFeedItem {
  id: string;
  type: "startup" | "job" | "bounty" | "launch" | "builder";
  title: string;
  subtitle: string;
  timestamp: string;
  href: string;
  badge?: string;
}

export interface FeaturedStartupItem {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  stage: string | null;
  industry: string | null;
  teamSize: number | null;
  website: string | null;
  logoUrl: string | null;
  createdAt: string;
  ownerName?: string | null;
  ownerAvatar?: string | null;
}

export interface OpenJobItem {
  id: string;
  title: string;
  type: string | null;
  location: string | null;
  isRemote: boolean;
  salaryMin: number | null;
  salaryMax: number | null;
  equityMin: number | null;
  equityMax: number | null;
  startupName: string;
  startupSlug: string;
  startupStage: string | null;
  createdAt: string;
}

export interface ActiveBountyItem {
  id: string;
  title: string;
  rewardAmount: number;
  rewardCurrency: string;
  skills: string[] | null;
  deadline: string | null;
  startupName: string;
  startupSlug: string;
  status: string;
  createdAt: string;
}

export interface RecentLaunchItem {
  id: string;
  title: string;
  tagline: string | null;
  productUrl: string | null;
  votesCount: number;
  launchDate: string | null;
  startupName: string;
  startupSlug: string;
}

export interface PlatformReviewItem {
  id: string;
  rating: number;
  quote: string;
  metricLabel: string | null;
  companyName: string | null;
  createdAt: string;
  authorName: string;
  authorUsername: string;
  authorRole: string | null;
  authorAvatar: string | null;
}

export interface LandingPageData {
  isAuthenticated: boolean;
  stats: PlatformStats;
  featuredStartups: FeaturedStartupItem[];
  openJobs: OpenJobItem[];
  activeBounties: ActiveBountyItem[];
  recentActivity: ActivityFeedItem[];
  organicReviews: PlatformReviewItem[];
  snapshot: LandingSnapshot;
}

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

function mapFeaturedStartups(rows: any[] | null | undefined): FeaturedStartupItem[] {
  return (rows ?? []).map((s: any) => ({
    id: s.id,
    name: s.name,
    slug: s.slug || "",
    tagline: s.tagline ?? null,
    stage: s.stage ?? null,
    industry: s.industry ?? null,
    teamSize: s.team_size ?? null,
    website: s.website ?? null,
    logoUrl: s.logo_url ?? null,
    createdAt: s.created_at,
    ownerName: s.owner?.full_name || null,
    ownerAvatar: s.owner?.avatar_url || null,
  }));
}

function mapOpenJobs(rows: any[] | null | undefined): OpenJobItem[] {
  return (rows ?? []).map((j: any) => ({
    id: j.id,
    title: j.title,
    type: j.type ?? null,
    location: j.location ?? null,
    isRemote: Boolean(j.is_remote),
    salaryMin: j.salary_min ?? null,
    salaryMax: j.salary_max ?? null,
    equityMin: j.equity_min ? Number(j.equity_min) : null,
    equityMax: j.equity_max ? Number(j.equity_max) : null,
    startupName: j.startup?.name || "Startup",
    startupSlug: j.startup?.slug || "",
    startupStage: j.startup?.stage || null,
    createdAt: j.created_at,
  }));
}

function mapActiveBounties(rows: any[] | null | undefined): ActiveBountyItem[] {
  return (rows ?? []).map((b: any) => ({
    id: b.id,
    title: b.title,
    rewardAmount: b.reward_amount || 0,
    rewardCurrency: b.reward_currency || "USD",
    skills: Array.isArray(b.skills) ? b.skills : [],
    deadline: b.deadline ?? null,
    startupName: b.startup?.name || "Venture",
    startupSlug: b.startup?.slug || "",
    status: b.status || "open",
    createdAt: b.created_at,
  }));
}

function mapPlatformReviews(rows: any[] | null | undefined): PlatformReviewItem[] {
  return (rows ?? [])
    .filter((r: any) => Boolean(r?.quote) && Boolean(r?.author))
    .map((r: any) => ({
      id: r.id,
      rating: typeof r.rating === "number" ? r.rating : 5,
      quote: r.quote,
      metricLabel: r.metric_label ?? null,
      companyName: r.company_name ?? null,
      createdAt: r.created_at,
      authorName: r.author?.full_name || r.author?.username || "Member",
      authorUsername: r.author?.username || "",
      authorRole: r.author?.role ?? null,
      authorAvatar: r.author?.avatar_url ?? null,
    }));
}

function buildActivityFeed(
  startups: any[],
  jobs: any[],
  bounties: any[],
  launches: any[],
  limit = 8,
): ActivityFeedItem[] {
  const feed: ActivityFeedItem[] = [];

  startups.forEach((s: any) => {
    feed.push({
      id: `startup-${s.id}`,
      type: "startup",
      title: `${s.name} listed on launchpad`,
      subtitle: `${s.industry || "Tech"} • ${s.stage || "Early stage"}`,
      timestamp: s.created_at,
      href: startupHref(s.slug || s.id),
      badge: "New Venture",
    });
  });

  jobs.forEach((j: any) => {
    feed.push({
      id: `job-${j.id}`,
      type: "job",
      title: j.title,
      subtitle: `${j.startup?.name || "Startup"} • ${j.is_remote ? "Remote" : "Hybrid"}`,
      timestamp: j.created_at,
      href: `/jobs/${j.id}`,
      badge: "Role Opened",
    });
  });

  bounties.forEach((b: any) => {
    const currencyPrefix = b.reward_currency === "INR" ? "₹" : "$";
    feed.push({
      id: `bounty-${b.id}`,
      type: "bounty",
      title: b.title,
      subtitle: `${b.startup?.name || "Venture"} • ${currencyPrefix}${b.reward_amount} ${b.reward_currency || "USD"} bounty`,
      timestamp: b.created_at,
      href: "/dashboard/bounties",
      badge: "Bounty Funded",
    });
  });

  launches.forEach((l: any) => {
    feed.push({
      id: `launch-${l.id}`,
      type: "launch",
      title: `${l.title} launched publicly`,
      subtitle: `${l.startup?.name || "Venture"} • ${l.votes_count ?? 0} community upvotes`,
      timestamp: l.created_at,
      href: l.startup?.slug ? startupHref(l.startup.slug) : "/startups",
      badge: "Product Launch",
    });
  });

  feed.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  return feed.slice(0, limit);
}

/**
 * Fetches all landing page data in one coordinated, fault-tolerant batch
 * using a single server Supabase client.
 */
export async function getLandingPageData(): Promise<LandingPageData> {
  const emptyStats: PlatformStats = {
    totalBuilders: 0,
    totalFounders: 0,
    publishedStartups: 0,
    openJobs: 0,
    activeBounties: 0,
    verifiedConnections: 0,
    productLaunches: 0,
  };

  try {
    const supabase = await createClient();

    const [
      authRes,
      buildersCountRes,
      foundersCountRes,
      startupsCountRes,
      jobsCountRes,
      bountiesCountRes,
      connectionsCountRes,
      launchesCountRes,
      featuredStartupsRes,
      openJobsRes,
      activeBountiesRes,
      recentLaunchesRes,
      organicReviewsRes,
    ] = await Promise.allSettled([
      supabase.auth.getUser(),
      supabase.from("profiles").select("id", { count: "exact", head: true }).not("username", "in", `(${EXCLUDED_TEST_USERNAMES.join(",")})`),
      supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "founder").not("username", "in", `(${EXCLUDED_TEST_USERNAMES.join(",")})`),
      supabase.from("startups").select("id", { count: "exact", head: true }).eq("is_published", true),
      supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "open"),
      (supabase as any).from("bounties").select("id", { count: "exact", head: true }).eq("status", "open"),
      supabase.from("connections").select("id", { count: "exact", head: true }).eq("status", "accepted"),
      supabase.from("launches").select("id", { count: "exact", head: true }),
      supabase
        .from("startups")
        .select(`
          id, name, slug, tagline, stage, industry, team_size, website, logo_url, created_at,
          owner:owner_id ( full_name, avatar_url )
        `)
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("jobs")
        .select(`
          id, title, type, location, is_remote, salary_min, salary_max, equity_min, equity_max, created_at,
          startup:startup_id ( name, slug, stage )
        `)
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(4),
      (supabase as any)
        .from("bounties")
        .select(`
          id, title, reward_amount, reward_currency, skills, deadline, status, created_at,
          startup:startup_id ( name, slug )
        `)
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(4),
      supabase
        .from("launches")
        .select("id, title, votes_count, created_at, startup:startup_id(name, slug)")
        .order("created_at", { ascending: false })
        .limit(3),
      (supabase as any)
        .from("platform_reviews")
        .select(`
          id, rating, quote, metric_label, company_name, created_at,
          author:profile_id ( full_name, username, role, avatar_url )
        `)
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(12),
    ]);

    const val = <T>(res: PromiseSettledResult<T>): T | null =>
      res.status === "fulfilled" ? res.value : null;

    const isAuthenticated = Boolean((val(authRes) as any)?.data?.user);

    const stats: PlatformStats = {
      totalBuilders: (val(buildersCountRes) as any)?.count ?? 0,
      totalFounders: (val(foundersCountRes) as any)?.count ?? 0,
      publishedStartups: (val(startupsCountRes) as any)?.count ?? 0,
      openJobs: (val(jobsCountRes) as any)?.count ?? 0,
      activeBounties: (val(bountiesCountRes) as any)?.count ?? 0,
      verifiedConnections: (val(connectionsCountRes) as any)?.count ?? 0,
      productLaunches: (val(launchesCountRes) as any)?.count ?? 0,
    };

    const rawStartups = filterOutTestRecords(((val(featuredStartupsRes) as any)?.data ?? []) as any[]);
    const rawJobs = filterOutTestRecords(((val(openJobsRes) as any)?.data ?? []) as any[]);
    const rawBounties = filterOutTestRecords(((val(activeBountiesRes) as any)?.data ?? []) as any[]);
    const rawLaunches = filterOutTestRecords(((val(recentLaunchesRes) as any)?.data ?? []) as any[]);
    const rawReviews = filterOutTestRecords(((val(organicReviewsRes) as any)?.data ?? []) as any[]);

    const featuredStartups = mapFeaturedStartups(rawStartups);
    const openJobs = mapOpenJobs(rawJobs);
    const activeBounties = mapActiveBounties(rawBounties);
    const organicReviews = mapPlatformReviews(rawReviews);
    const recentActivity = buildActivityFeed(
      rawStartups.slice(0, 3),
      rawJobs.slice(0, 3),
      rawBounties.slice(0, 3),
      rawLaunches,
      8,
    );

    const snapshot = buildLandingSnapshot({
      founders: stats.totalFounders,
      startups: stats.publishedStartups,
      jobs: stats.openJobs,
      community: stats.totalBuilders,
      featuredStartups: featuredStartups.length,
    });

    return {
      isAuthenticated,
      stats,
      featuredStartups,
      openJobs,
      activeBounties,
      recentActivity,
      organicReviews,
      snapshot,
    };
  } catch (error) {
    console.error("Error loading landing page data:", error);
    return {
      isAuthenticated: false,
      stats: emptyStats,
      featuredStartups: [],
      openJobs: [],
      activeBounties: [],
      recentActivity: [],
      organicReviews: [],
      snapshot: buildLandingSnapshot({}),
    };
  }
}

export async function getPlatformStats(existingClient?: SupabaseServerClient): Promise<PlatformStats> {
  const supabase = existingClient ?? (await createClient());

  try {
    const [
      { count: totalBuilders },
      { count: totalFounders },
      { count: publishedStartups },
      { count: openJobs },
      { count: activeBounties },
      { count: verifiedConnections },
      { count: productLaunches },
    ] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }).not("username", "in", `(${EXCLUDED_TEST_USERNAMES.join(",")})`),
      supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "founder").not("username", "in", `(${EXCLUDED_TEST_USERNAMES.join(",")})`),
      supabase.from("startups").select("id", { count: "exact", head: true }).eq("is_published", true),
      supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "open"),
      (supabase as any).from("bounties").select("id", { count: "exact", head: true }).eq("status", "open"),
      supabase.from("connections").select("id", { count: "exact", head: true }).eq("status", "accepted"),
      supabase.from("launches").select("id", { count: "exact", head: true }),
    ]);

    return {
      totalBuilders: totalBuilders ?? 0,
      totalFounders: totalFounders ?? 0,
      publishedStartups: publishedStartups ?? 0,
      openJobs: openJobs ?? 0,
      activeBounties: activeBounties ?? 0,
      verifiedConnections: verifiedConnections ?? 0,
      productLaunches: productLaunches ?? 0,
    };
  } catch (error) {
    console.error("Error fetching platform stats:", error);
    return {
      totalBuilders: 0,
      totalFounders: 0,
      publishedStartups: 0,
      openJobs: 0,
      activeBounties: 0,
      verifiedConnections: 0,
      productLaunches: 0,
    };
  }
}

export async function getFeaturedStartups(limit = 6): Promise<FeaturedStartupItem[]> {
  const supabase = await createClient();

  try {
    const { data: startups, error } = await supabase
      .from("startups")
      .select(`
        id, name, slug, tagline, stage, industry, team_size, website, logo_url, created_at,
        owner:owner_id ( full_name, avatar_url )
      `)
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error || !startups) return [];
    return mapFeaturedStartups(startups);
  } catch (error) {
    console.error("Error fetching featured startups:", error);
    return [];
  }
}

export async function getOpenJobs(limit = 4): Promise<OpenJobItem[]> {
  const supabase = await createClient();

  try {
    const { data: jobs, error } = await supabase
      .from("jobs")
      .select(`
        id, title, type, location, is_remote, salary_min, salary_max, equity_min, equity_max, created_at,
        startup:startup_id ( name, slug, stage )
      `)
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error || !jobs) return [];
    return mapOpenJobs(jobs);
  } catch (error) {
    console.error("Error fetching open jobs:", error);
    return [];
  }
}

export async function getActiveBounties(limit = 4): Promise<ActiveBountyItem[]> {
  const supabase = await createClient();

  try {
    const { data: bounties, error } = await (supabase as any)
      .from("bounties")
      .select(`
        id, title, reward_amount, reward_currency, skills, deadline, status, created_at,
        startup:startup_id ( name, slug )
      `)
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error || !bounties) return [];
    return mapActiveBounties(bounties);
  } catch (error) {
    console.error("Error fetching active bounties:", error);
    return [];
  }
}

export async function getRecentActivity(limit = 8): Promise<ActivityFeedItem[]> {
  const supabase = await createClient();

  try {
    const [startupsRes, jobsRes, bountiesRes, launchesRes] = await Promise.all([
      supabase
        .from("startups")
        .select("id, name, slug, stage, industry, created_at")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(3),
      supabase
        .from("jobs")
        .select("id, title, is_remote, created_at, startup:startup_id(name, slug)")
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(3),
      (supabase as any)
        .from("bounties")
        .select("id, title, reward_amount, reward_currency, created_at, startup:startup_id(name, slug)")
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(3),
      supabase
        .from("launches")
        .select("id, title, votes_count, created_at, startup:startup_id(name, slug)")
        .order("created_at", { ascending: false })
        .limit(2),
    ]);

    return buildActivityFeed(
      startupsRes.data || [],
      jobsRes.data || [],
      bountiesRes.data || [],
      launchesRes.data || [],
      limit,
    );
  } catch (error) {
    console.error("Error fetching recent activity:", error);
    return [];
  }
}
