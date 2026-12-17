import { calculateFeedTrendingScore } from "./operations";

export interface TopicTrendItem {
  tag: string;
  slug: string;
  postCount: number;
  totalViews: number;
  momentumScore: number;
  matchesPreference: boolean;
}

export interface TopicTrendPostInput {
  id: string;
  content: string;
  likes_count?: number;
  comments_count?: number;
  reposts_count?: number;
  views_count?: number;
  created_at: string;
  ai_stack_tags?: string[] | null;
}

export interface ExecutionArenaItem {
  id: string;
  kind: "bounty" | "job" | "leaderboard" | "founders";
  title: string;
  subtitle: string;
  meta: string;
  href: string;
  fitScore: number;
}

export interface ExecutionArenaInput {
  viewerRole?: string | null;
  viewerSkills?: string[];
  viewerTopics?: string[];
  bounties: Array<{
    id: string;
    title: string;
    reward_amount?: number | null;
    reward_currency?: string | null;
    skills?: string[] | null;
    status?: string | null;
    created_at?: string | null;
  }>;
  jobs: Array<{
    id: string;
    title: string;
    type?: string | null;
    is_remote?: boolean | null;
    salary_min?: number | null;
    salary_max?: number | null;
    description?: string | null;
    created_at?: string | null;
  }>;
  activeBuildersCount?: number;
  openJobsCount?: number;
}

function normalizeTag(raw: string): string {
  return raw.trim().replace(/^#+/, "").toLowerCase();
}

export function extractPostTopics(post: Pick<TopicTrendPostInput, "content" | "ai_stack_tags">): string[] {
  const topics = new Set<string>();
  const hashtagMatches = (post.content || "").match(/#([a-zA-Z0-9_-]{2,32})/g) || [];
  for (const match of hashtagMatches) {
    const clean = normalizeTag(match);
    if (clean) topics.add(clean);
  }
  for (const stackTag of post.ai_stack_tags || []) {
    const clean = normalizeTag(stackTag);
    if (clean) topics.add(clean);
  }
  return [...topics];
}

export function postMatchesTopic(
  post: Pick<TopicTrendPostInput, "content" | "ai_stack_tags">,
  topic: string,
): boolean {
  const target = normalizeTag(topic);
  if (!target) return false;
  const extracted = extractPostTopics(post);
  if (extracted.includes(target)) return true;
  return (post.content || "").toLowerCase().includes(target);
}

/**
 * Ranks trending topics by real post momentum (engagement + view velocity + recency)
 * blended with explicit user topic preferences and inferred profile interests.
 */
export function rankTrendingTopics(
  posts: TopicTrendPostInput[],
  options: {
    preferredTopics?: string[];
    inferredInterests?: string[];
    limit?: number;
    now?: Date;
  } = {},
): TopicTrendItem[] {
  const { preferredTopics = [], inferredInterests = [], limit = 6, now = new Date() } = options;
  const prefSet = new Set(preferredTopics.map(normalizeTag).filter(Boolean));
  const interestSet = new Set(inferredInterests.map(normalizeTag).filter(Boolean));

  const topicBuckets = new Map<
    string,
    {
      postCount: number;
      totalViews: number;
      baseMomentum: number;
    }
  >();

  for (const post of posts) {
    const topics = extractPostTopics(post);
    if (topics.length === 0) continue;

    const postVelocity = calculateFeedTrendingScore(
      {
        likes_count: post.likes_count ?? 0,
        comments_count: post.comments_count ?? 0,
        reposts_count: post.reposts_count ?? 0,
        views_count: post.views_count ?? 0,
        created_at: post.created_at,
      },
      now,
    );

    for (const slug of topics) {
      const prev = topicBuckets.get(slug) ?? {
        postCount: 0,
        totalViews: 0,
        baseMomentum: 0,
      };
      topicBuckets.set(slug, {
        postCount: prev.postCount + 1,
        totalViews: prev.totalViews + (post.views_count ?? 0),
        baseMomentum: prev.baseMomentum + Math.max(0.5, postVelocity),
      });
    }
  }

  const ranked: TopicTrendItem[] = [];
  for (const [slug, bucket] of topicBuckets.entries()) {
    const isExplicitPref = prefSet.has(slug);
    const isInferredPref = interestSet.has(slug);
    const preferenceMultiplier = isExplicitPref ? 1.45 : isInferredPref ? 1.2 : 1;
    const momentumScore = Math.round(bucket.baseMomentum * preferenceMultiplier * 100) / 100;

    ranked.push({
      tag: `#${slug}`,
      slug,
      postCount: bucket.postCount,
      totalViews: bucket.totalViews,
      momentumScore,
      matchesPreference: isExplicitPref || isInferredPref,
    });
  }

  return ranked
    .sort((a, b) => b.momentumScore - a.momentumScore || b.postCount - a.postCount || a.slug.localeCompare(b.slug))
    .slice(0, limit);
}

/**
 * Selects the highest-fit live Execution Arena opportunities for the viewer
 * from real open bounties, live jobs, and network discovery links.
 */
export function buildExecutionArenaItems(input: ExecutionArenaInput): ExecutionArenaItem[] {
  const viewerInterestTokens = new Set(
    [...(input.viewerSkills || []), ...(input.viewerTopics || [])]
      .map(normalizeTag)
      .filter(Boolean),
  );
  const items: ExecutionArenaItem[] = [];

  if (input.bounties.length > 0) {
    const scoredBounties = input.bounties
      .map((bounty) => {
        const skills = (bounty.skills || []).map(normalizeTag);
        const overlap = skills.filter((skill) => viewerInterestTokens.has(skill)).length;
        const textOverlap = [...viewerInterestTokens].filter((token) =>
          bounty.title.toLowerCase().includes(token),
        ).length;
        const rewardWeight = Math.min(20, (bounty.reward_amount || 0) / 100);
        const fitScore = overlap * 35 + textOverlap * 20 + rewardWeight + (input.viewerRole === "candidate" ? 15 : 5);
        return { bounty, fitScore, overlap };
      })
      .sort((a, b) => b.fitScore - a.fitScore);

    const topBounty = scoredBounties[0];
    if (topBounty) {
      const rewardLabel =
        topBounty.bounty.reward_amount && topBounty.bounty.reward_amount > 0
          ? `${topBounty.bounty.reward_currency || "USD"} ${topBounty.bounty.reward_amount.toLocaleString()}`
          : "Open bounty";
      items.push({
        id: `bounty-${topBounty.bounty.id}`,
        kind: "bounty",
        title: topBounty.bounty.title,
        subtitle:
          topBounty.overlap > 0
            ? `Matches your skills · ${rewardLabel}`
            : `Live bounty · ${rewardLabel}`,
        meta: `${input.bounties.length} open`,
        href: "/dashboard/bounties",
        fitScore: topBounty.fitScore,
      });
    }
  } else {
    items.push({
      id: "bounties-empty",
      kind: "bounty",
      title: "Execution Bounties",
      subtitle: "Ship verifiable scopes or post one for your startup",
      meta: "0 open",
      href: "/dashboard/bounties",
      fitScore: 10,
    });
  }

  if (input.jobs.length > 0) {
    const scoredJobs = input.jobs
      .map((job) => {
        const text = `${job.title} ${job.description || ""}`.toLowerCase();
        const overlap = [...viewerInterestTokens].filter((token) => text.includes(token)).length;
        const roleBoost = input.viewerRole === "candidate" ? 25 : 10;
        const fitScore = overlap * 30 + roleBoost + (job.is_remote ? 8 : 0);
        return { job, fitScore, overlap };
      })
      .sort((a, b) => b.fitScore - a.fitScore);

    const topJob = scoredJobs[0];
    if (topJob) {
      const rawSalary = topJob.job.salary_max || topJob.job.salary_min || 0;
      const compLabel =
        rawSalary > 0
          ? new Intl.NumberFormat("en-US", {
              style: "currency",
              currency: "USD",
              notation: "compact",
              maximumFractionDigits: 1,
            }).format(rawSalary)
          : topJob.job.is_remote
          ? "Remote"
          : topJob.job.type || "Open role";
      items.push({
        id: `job-${topJob.job.id}`,
        kind: "job",
        title: topJob.job.title,
        subtitle:
          topJob.overlap > 0
            ? `Aligned with your stack · ${compLabel}`
            : `${compLabel} · ${input.openJobsCount ?? input.jobs.length} live roles`,
        meta: `${input.openJobsCount ?? input.jobs.length} live`,
        href: `/dashboard/jobs/${topJob.job.id}`,
        fitScore: topJob.fitScore,
      });
    }
  }

  items.push({
    id: "leaderboards-live",
    kind: "leaderboard",
    title: "Momentum Leaderboard",
    subtitle:
      input.activeBuildersCount && input.activeBuildersCount > 0
        ? `${input.activeBuildersCount} builders active in recent signal window`
        : "Ranked strictly by verified builds and network momentum",
    meta: "Live",
    href: "/dashboard/leaderboards",
    fitScore: 5,
  });

  return items.sort((a, b) => b.fitScore - a.fitScore).slice(0, 3);
}
