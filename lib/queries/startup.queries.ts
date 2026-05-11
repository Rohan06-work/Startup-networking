import { createClient } from "@/lib/supabase/server";
import type { FilterParams, PaginatedResult, StartupWithOwner } from "@/types/app.types";

const STARTUP_SELECT = `
  *,
  owner:profiles!owner_id(id, username, full_name, avatar_url),
  tags:startup_tags!startup_id(tag:tags(*)),
  members:startup_members(count),
  open_jobs:jobs(count)
` as const;

export async function getStartups(
  filters: FilterParams = {}
): Promise<PaginatedResult<StartupWithOwner>> {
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
  if (error) throw new Error(error.message);

  return {
    data: (data ?? []) as unknown as StartupWithOwner[],
    count: count ?? 0,
    hasMore: from + limit < (count ?? 0),
  };
}

export async function getStartupBySlug(
  slug: string
): Promise<StartupWithOwner | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("startups")
    .select(STARTUP_SELECT)
    .eq("slug", slug)
    .single();

  if (error) return null;
  return data as unknown as StartupWithOwner;
}

export async function getStartupById(
  id: string
): Promise<StartupWithOwner | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("startups")
    .select(STARTUP_SELECT)
    .eq("id", id)
    .single();

  if (error) return null;
  return data as unknown as StartupWithOwner;
}

export async function getStartupsByOwner(ownerId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("startups")
    .select("id, slug, name, logo_url, stage, is_published, created_at")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function checkSlugAvailability(
  slug: string,
  excludeId?: string
): Promise<boolean> {
  const supabase = await createClient();
  let query = supabase
    .from("startups")
    .select("id")
    .eq("slug", slug);
  if (excludeId) query = query.neq("id", excludeId);
  const { data } = await query.maybeSingle();
  return !data;
}
