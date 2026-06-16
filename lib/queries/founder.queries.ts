import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { QueryData } from "@supabase/supabase-js";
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

const getFounderQuery = (client: SupabaseClient<Database>) => client.from("profiles").select(FOUNDER_SELECT);
type FounderRow = QueryData<ReturnType<typeof getFounderQuery>>[number];

function normalizeFounder(founder: FounderRow): FounderWithDetails {
  if (!founder) return founder as unknown as FounderWithDetails;
  return {
    ...founder,
    tags: (founder.tags || []).map((item) => item.tag).filter(Boolean),
    startups: (founder.startups || []).map((item) => item.startup).filter(Boolean),
  } as unknown as FounderWithDetails;
}

export async function getFounders(
  filters: FilterParams = {},
  currentUserId?: string
): Promise<PaginatedResult<FounderWithDetails>> {
  const supabase = await createClient();
  const { search, location, open, startup, tag, sort, page = 1, limit = 24 } = filters;
  const from = (page - 1) * limit;

  let query = supabase
    .from("profiles")
    .select(FOUNDER_SELECT, { count: "exact" })
    .eq("role", "founder");

  // Sorting
  if (sort === "open") {
    query = query.order("open_to_connect", { ascending: false }).order("created_at", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  if (search) {
    query = query.or(`full_name.ilike.%${search}%,username.ilike.%${search}%,bio.ilike.%${search}%`);
  }

  if (location) {
    query = query.ilike("location", `%${location}%`);
  }

  if (open !== undefined) {
    query = query.eq("open_to_connect", open);
  }

  if (tag) {
    const { data: tagData } = await supabase
      .from("tags")
      .select("id")
      .ilike("name", `%${tag}%`);
    
    if (tagData && tagData.length > 0) {
      const tagIds = tagData.map(t => t.id);
      const { data: profileTagData } = await supabase
        .from("profile_tags")
        .select("profile_id")
        .in("tag_id", tagIds);
      const profileIds = (profileTagData || []).map(pt => pt.profile_id);
      if (profileIds.length > 0) {
        query = query.in("id", profileIds);
      } else {
        query = query.in("id", ["00000000-0000-0000-0000-000000000000"]);
      }
    } else {
      query = query.in("id", ["00000000-0000-0000-0000-000000000000"]);
    }
  }

  if (startup) {
    const { data: memberData } = await supabase
      .from("startup_members")
      .select("profile_id");
    const profileIds = Array.from(new Set((memberData || []).map(m => m.profile_id)));
    if (profileIds.length > 0) {
      query = query.in("id", profileIds);
    } else {
      query = query.in("id", ["00000000-0000-0000-0000-000000000000"]);
    }
  }

  query = query.range(from, from + limit - 1);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    data: (data || []).map(normalizeFounder),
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
  return (data?.status ?? "none") as "none" | "pending" | "accepted" | "blocked";
}

export async function getFollowStatus(
  followerId: string,
  followingFounderId: string
): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("follows")
    .select("id")
    .eq("follower_id", followerId)
    .eq("following_founder_id", followingFounderId)
    .maybeSingle();
  return !!data;
}
