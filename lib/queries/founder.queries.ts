import { createClient } from "@/lib/supabase/server";
import type { FilterParams, FounderWithDetails, PaginatedResult } from "@/types/app.types";

const FOUNDER_SELECT = `
  *,
  startups:startup_members!profile_id(
    startup:startups(id, slug, name, logo_url, stage)
  ),
  tags:profile_tags(tag:tags(*))
` as const;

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
    data: (data ?? []) as unknown as FounderWithDetails[],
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
  return data as unknown as FounderWithDetails | null;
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
  return (data?.status ?? "none") as "none" | "pending" | "accepted" | "blocked";
}
