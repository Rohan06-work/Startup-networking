import { createClient } from "@/lib/supabase/server";
import { createCachedQuery, handleQueryError } from "@/lib/supabase/query-utils";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { QueryData } from "@supabase/supabase-js";
import type { FilterParams, PaginatedResult, StartupWithOwner } from "@/types/app.types";
import { isUuid } from "@/lib/routes/safe-redirect";
import { filterOutTestRecords } from "@/lib/moderation/demo-filter";

const STARTUP_SELECT = `
  *,
  owner:profiles!owner_id(id, username, full_name, avatar_url, verification_status),
  tags:startup_tags!startup_id(tag:tags(*)),
  members:startup_members(count),
  open_jobs:jobs(count)
` as const;

const getStartupQuery = (client: SupabaseClient<Database>) => client.from("startups").select(STARTUP_SELECT);
type StartupRow = QueryData<ReturnType<typeof getStartupQuery>>[number];

function extractCount(value: unknown): number {
  if (typeof value === "number") return value;
  if (Array.isArray(value)) {
    const first = value[0] as { count?: unknown } | undefined;
    return typeof first?.count === "number" ? first.count : 0;
  }
  if (value && typeof value === "object" && "count" in value) {
    const count = (value as { count?: unknown }).count;
    return typeof count === "number" ? count : 0;
  }
  return 0;
}

function normalizeStartup(startup: StartupRow): StartupWithOwner {
  return {
    ...startup,
    tags: (startup.tags || []).map((item) => item.tag).filter(Boolean),
    member_count: extractCount(startup.members),
    open_jobs_count: extractCount(startup.open_jobs),
  } as unknown as StartupWithOwner;
}

export const getStartups = createCachedQuery(async (
  filters: FilterParams = {}
): Promise<PaginatedResult<StartupWithOwner>> => {
  const supabase = await createClient();
  const { search, industry, stage, page = 1, limit = 20 } = filters;
  const from = (page - 1) * limit;

  let query = supabase
    .from("startups")
    .select(STARTUP_SELECT, { count: "exact" })
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (search) {
    query = query.or(`name.ilike.%${search}%,tagline.ilike.%${search}%`);
  }
  if (industry) query = query.eq("industry", industry);
  if (stage) query = query.eq("stage", stage);

  const { data, error, count } = await query;
  if (error) handleQueryError(error, "fetch startups");

  const normalized = (data || []).map(normalizeStartup);
  const clean = filterOutTestRecords(normalized as any[]) as StartupWithOwner[];
  return {
    data: clean,
    count: Math.max(0, (count ?? 0) - (normalized.length - clean.length)),
    hasMore: from + limit < (count ?? 0),
  };
});

export const getStartupBySlug = createCachedQuery(async (
  slug: string
): Promise<StartupWithOwner | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("startups")
    .select(STARTUP_SELECT)
    .eq("slug", slug)
    .maybeSingle();

  if (error && error.code !== "PGRST116") handleQueryError(error, "fetch startup by slug");
  if (!data) return null;
  return normalizeStartup(data);
});

export const getStartupById = createCachedQuery(async (
  idOrSlug: string
): Promise<StartupWithOwner | null> => {
  const trimmed = idOrSlug.trim();
  if (!trimmed) return null;
  if (isUuid(trimmed)) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("startups")
      .select(STARTUP_SELECT)
      .eq("id", trimmed)
      .maybeSingle();

    if (error && error.code !== "PGRST116") handleQueryError(error, "fetch startup by id");
    if (data) return normalizeStartup(data);
  }
  return getStartupBySlug(trimmed);
});

export const getStartupsByOwner = createCachedQuery(async (ownerId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("startups")
    .select("id, slug, name, logo_url, stage, is_published, created_at")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });
  if (error) handleQueryError(error, "fetch startups by owner");
  return data ?? [];
});

export const checkSlugAvailability = createCachedQuery(async (
  slug: string,
  excludeId?: string
): Promise<boolean> => {
  const supabase = await createClient();
  let query = supabase
    .from("startups")
    .select("id")
    .eq("slug", slug);
  if (excludeId) query = query.neq("id", excludeId);
  const { data, error } = await query.maybeSingle();
  if (error && error.code !== "PGRST116") handleQueryError(error, "check slug availability");
  return !data;
});
