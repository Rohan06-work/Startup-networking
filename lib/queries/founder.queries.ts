import { createClient } from "@/lib/supabase/server";
import type { FilterParams, FounderWithDetails, PaginatedResult } from "@/types/app.types";

const FOUNDER_SELECT = `
  *,
  startups:startup_members!profile_id(
    startup:startups(id, slug, name, logo_url, stage)
  ),
  tags:profile_tags!profile_id(
    tag:tags(*)
  )
` as const;

function normalizeFounder(founder: any): FounderWithDetails {
  if (!founder) return founder;
  return {
    ...founder,
    tags: founder.tags?.map((item: any) => item?.tag).filter(Boolean) ?? [],
    startups: founder.startups?.map((item: any) => item?.startup).filter(Boolean) ?? [],
  } as unknown as FounderWithDetails;
}

export async function getFounders(
  filters: FilterParams = {},
  currentUserId?: string
): Promise<PaginatedResult<FounderWithDetails>> {
  const supabase = await createClient();
  const { search, page = 1, limit = 24 } = filters;
  const from = (page - 1) * limit;

  let query = supabase
    .from("profiles")
    .select(FOUNDER_SELECT, { count: "exact" })
    .eq("role", "founder")
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (search) {
    query = query.or(`full_name.ilike.%${search}%,username.ilike.%${search}%,bio.ilike.%${search}%`);
  }

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    data: ((data ?? []) as any[]).map(normalizeFounder),
    count: count ?? 0,
    hasMore: from + limit < (count ?? 0),
  };
}

export async function getProfileByUsername(username: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select(FOUNDER_SELECT)
    .eq("username", username)
    .single();
  if (!data) return null;
  return normalizeFounder(data);
}

export async function getProfileById(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();
  return data;
}

export async function getConnectionStatus(
  requesterId: string,
  addresseeId: string
) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("connections")
    .select("status")
    .or(
      `and(requester_id.eq.${requesterId},addressee_id.eq.${addresseeId}),and(requester_id.eq.${addresseeId},addressee_id.eq.${requesterId})`
    )
    .maybeSingle();
  return ((data as any)?.status ?? "none") as "none" | "pending" | "accepted" | "blocked";
}

export async function getFollowStatus(
  followerId: string,
  followingFounderId: string
): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await (supabase.from("follows") as any)
    .select("id")
    .eq("follower_id", followerId)
    .eq("following_founder_id", followingFounderId)
    .maybeSingle();
  return !!data;
}

