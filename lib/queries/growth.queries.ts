import { createClient } from "@/lib/supabase/server";
import { filterOutTestRecords } from "@/lib/moderation/demo-filter";

export async function getFounderScore(profileId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("founder_scores")
    .select("*")
    .eq("profile_id", profileId)
    .maybeSingle();
  return (data as any) || null;
}

export async function getBuildLogs(profileId: string, page = 1, limit = 20) {
  const supabase = await createClient();
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data } = await supabase
    .from("build_logs")
    .select("*")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false })
    .range(from, to);
  return (data as any[]) || [];
}

export async function getNetworkBuildLogs(page = 1, limit = 30) {
  const supabase = await createClient();
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data } = await supabase
    .from("build_logs")
    .select(`
      *,
      author:profiles!build_logs_profile_id_fkey(id, username, full_name, avatar_url, role),
      startup:startups(id, name, logo_url)
    `)
    .eq("visibility", "public")
    .order("created_at", { ascending: false })
    .range(from, to);
  return (data as any[]) || [];
}

export async function getNetworkExecutionStats() {
  const supabase = await createClient();
  const { data, count } = await supabase
    .from("founder_scores")
    .select("github_commits_count, linear_tickets_completed, stripe_revenue_usd", { count: "exact" });
  
  const rows = (data as any[]) || [];
  return {
    totalFounders: count || 0,
    totalCommits: rows.reduce((sum: number, r: any) => sum + (r.github_commits_count || 0), 0),
    totalTickets: rows.reduce((sum: number, r: any) => sum + (r.linear_tickets_completed || 0), 0),
    totalRevenue: rows.reduce((sum: number, r: any) => sum + (r.stripe_revenue_usd || 0), 0),
  };
}

export async function getLeaderboards() {
  const supabase = await createClient();
  const recentWindow = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const [{ data: founders }, { data: launches }, { data: streaks }] = await Promise.all([
    supabase
      .from("founder_scores")
      .select("score, launches_count, build_streak_days, github_commits_count, linear_tickets_completed, stripe_revenue_usd, revenue_growth_rate, profile:profiles!inner(id, username, full_name, avatar_url, leaderboard_opt_in, role)")
      .eq("profile.leaderboard_opt_in", true)
      .order("score", { ascending: false })
      .limit(20),
    supabase
      .from("launches")
      .select("id, title, votes_count, created_at, startup:startups(name, logo_url), founder:profiles!inner(id, username, full_name, avatar_url, leaderboard_opt_in)")
      .eq("founder.leaderboard_opt_in", true)
      .gte("created_at", recentWindow)
      .order("votes_count", { ascending: false })
      .limit(20),
    supabase
      .from("founder_scores")
      .select("build_streak_days, score, github_commits_count, linear_tickets_completed, profile:profiles!inner(id, username, full_name, avatar_url, leaderboard_opt_in)")
      .eq("profile.leaderboard_opt_in", true)
      .order("build_streak_days", { ascending: false })
      .limit(20),
  ]);

  return {
    founders: filterOutTestRecords((founders as any[]) || []).filter((f: any) => !["test-data", "demo-user"].includes(f?.profile?.username)),
    launches: filterOutTestRecords((launches as any[]) || []),
    streaks: filterOutTestRecords((streaks as any[]) || []).filter((s: any) => !["test-data", "demo-user"].includes(s?.profile?.username)),
  };
}

export async function getMyMatches(profileId: string, page = 1, limit = 20) {
  const supabase = await createClient();
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data } = await supabase
    .from("match_recommendations")
    .select(`
      *,
      target_profile:profiles!match_recommendations_target_profile_id_fkey(
        id, username, full_name, role, avatar_url, bio,
        tags:profile_tags!profile_id(tag:tags(name))
      ),
      target_startup:startups(
        id, name, stage, logo_url, tagline, description,
        tags:startup_tags!startup_id(tag:tags(name))
      )
    `)
    .eq("profile_id", profileId)
    .order("score", { ascending: false })
    .range(from, to);

  const matches = (data as any[]) || [];

  // Fetch founder scores for target profiles to attach proof telemetry
  if (matches.length > 0) {
    const targetIds = matches.map((m) => m.target_profile?.id).filter(Boolean);
    if (targetIds.length > 0) {
      const { data: scoresData } = await supabase
        .from("founder_scores")
        .select("profile_id, score, build_streak_days, github_commits_count, linear_tickets_completed, stripe_revenue_usd, revenue_growth_rate")
        .in("profile_id", targetIds);

      const scoreMap = new Map((scoresData || []).map((s: any) => [s.profile_id, s]));
      
      matches.forEach((m) => {
        if (m.target_profile) {
          m.target_profile.founder_score = scoreMap.get(m.target_profile.id) || null;
        }
      });
    }
  }

  return matches;
}

export async function getCircles() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("circles")
    .select("id, name, slug, description, niche, is_private, owner:profiles!circles_owner_id_fkey(id, username, full_name), members:circle_members(count)")
    .order("created_at", { ascending: false })
    .limit(50);
  return (data as any[]) || [];
}

export async function getChallenges(page = 1, limit = 20) {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data } = await supabase
    .from("challenges")
    .select("*, entries:challenge_entries(count)")
    .eq("is_active", true)
    .gte("ends_at", now)
    .order("starts_at", { ascending: true })
    .range(from, to);
  return (data as any[]) || [];
}

export async function getOwnedStartups(profileId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("startup_members")
    .select("startup:startups(id, name, stage)")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false });

  const startups = ((data as any[]) || [])
    .map((row) => row.startup)
    .filter(Boolean);
  return startups;
}

export async function getDistributionCampaigns(profileId: string, page = 1, limit = 20) {
  const supabase = await createClient();
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data } = await supabase
    .from("distribution_campaigns")
    .select("*, startup:startups(id, name)")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false })
    .range(from, to);
  return (data as any[]) || [];
}

export async function getRoadmapItems(profileId: string, page = 1, limit = 50) {
  const supabase = await createClient();
  const startupIds =
    ((await supabase.from("startup_members").select("startup_id").eq("profile_id", profileId)).data || []).map(
      (row: any) => row.startup_id
    );

  if (!startupIds.length) return [];

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data } = await supabase
    .from("startup_roadmap_items")
    .select("*, startup:startups(id, name, stage)")
    .in("startup_id", startupIds)
    .order("created_at", { ascending: false })
    .range(from, to);
  return (data as any[]) || [];
}

export async function getGrowthInsights(profileId: string) {
  const supabase = await createClient();
  const now = new Date();
  const d7 = new Date(now);
  d7.setDate(d7.getDate() - 7);
  const d30 = new Date(now);
  d30.setDate(d30.getDate() - 30);
  const weekStart = (() => {
    const d = new Date(now);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return d.toISOString().slice(0, 10);
  })();

  const [
    buildLogs7d,
    matchesAccepted7d,
    introsRequested7d,
    challengesJoined30d,
    campaigns30d,
    scoreRow,
    weeklySuggestions,
    eventStream,
  ] = await Promise.all([
    supabase
      .from("growth_events")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", profileId)
      .eq("event_type", "build_log_created")
      .gte("created_at", d7.toISOString()),
    supabase
      .from("growth_events")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", profileId)
      .eq("event_type", "match_status_updated")
      .contains("metadata", { status: "accepted" })
      .gte("created_at", d7.toISOString()),
    supabase
      .from("growth_events")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", profileId)
      .eq("event_type", "warm_intro_requested")
      .gte("created_at", d7.toISOString()),
    supabase
      .from("growth_events")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", profileId)
      .eq("event_type", "challenge_joined")
      .gte("created_at", d30.toISOString()),
    supabase
      .from("growth_events")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", profileId)
      .eq("event_type", "distribution_campaign_created")
      .gte("created_at", d30.toISOString()),
    supabase.from("founder_scores").select("score, build_streak_days").eq("profile_id", profileId).maybeSingle(),
    supabase
      .from("weekly_intro_suggestions")
      .select("id, status, reason, target:profiles!weekly_intro_suggestions_target_profile_id_fkey(id, username, full_name)")
      .eq("profile_id", profileId)
      .eq("week_start", weekStart)
      .order("created_at", { ascending: false }),
    supabase
      .from("growth_events")
      .select("id, event_type, created_at, metadata")
      .eq("profile_id", profileId)
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  return {
    kpis: {
      founder_score: (scoreRow.data as any)?.score ?? 0,
      build_streak_days: (scoreRow.data as any)?.build_streak_days ?? 0,
      build_logs_7d: buildLogs7d.count ?? 0,
      matches_accepted_7d: matchesAccepted7d.count ?? 0,
      intros_requested_7d: introsRequested7d.count ?? 0,
      challenges_joined_30d: challengesJoined30d.count ?? 0,
      campaigns_created_30d: campaigns30d.count ?? 0,
    },
    weekly_suggestions: (weeklySuggestions.data as any[]) || [],
    events: (eventStream.data as any[]) || [],
    week_start: weekStart,
  };
}

export async function getCircleBySlug(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("circles")
    .select("id, name, slug, description, niche, is_private, owner:profiles!circles_owner_id_fkey(id, username, full_name), members:circle_members(count)")
    .eq("slug", slug)
    .maybeSingle();
  return data || null;
}

export async function getStartupBuildLogs(startupId: string, page = 1, limit = 20) {
  const supabase = await createClient();
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data } = await supabase
    .from("build_logs")
    .select(`
      *,
      author:profiles!build_logs_profile_id_fkey(id, username, full_name, avatar_url, role)
    `)
    .eq("startup_id", startupId)
    .eq("visibility", "public")
    .order("created_at", { ascending: false })
    .range(from, to);
  return (data as any[]) || [];
}
