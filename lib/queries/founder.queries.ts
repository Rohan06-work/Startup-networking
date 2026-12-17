import { createClient } from "@/lib/supabase/server";
import type { FilterParams, FounderWithDetails, PaginatedResult } from "@/types/app.types";
import { hydrateProfileContacts } from "@/lib/profile/contact-methods";
import { generateQueryEmbedding } from "@/lib/ai/embeddings";
import { EXCLUDED_TEST_USERNAMES, filterOutTestRecords } from "@/lib/moderation/demo-filter";

const FOUNDER_SELECT_FULL = `
  *,
  contact_methods:profile_contact_methods(method, value, visibility),
  startups:startup_members!profile_id(
    startup:startups(id, slug, name, logo_url, stage)
  ),
  tags:profile_tags!profile_id(
    tag:tags(*)
  )
` as const;

/** Fallback select without the contact_methods join (schema cache miss) */
const FOUNDER_SELECT_SAFE = `
  *,
  startups:startup_members!profile_id(
    startup:startups(id, slug, name, logo_url, stage)
  ),
  tags:profile_tags!profile_id(
    tag:tags(*)
  )
` as const;

function normalizeFounder(founder: any): FounderWithDetails {
  if (!founder) return founder as unknown as FounderWithDetails;
  return hydrateProfileContacts({
    ...founder,
    tags: (founder.tags || []).map((item: any) => item.tag).filter(Boolean),
    startups: (founder.startups || []).map((item: any) => item.startup).filter(Boolean),
  }) as unknown as FounderWithDetails;
}

export async function getFounders(
  filters: FilterParams = {},
  currentUserId?: string
): Promise<PaginatedResult<FounderWithDetails>> {
  const supabase = await createClient();
  const { search, location, open, startup, tag, sort, page = 1, limit = 24 } = filters;
  const from = (page - 1) * limit;

  // Try pgvector semantic query first if search is active
  if (search) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const queryEmbedding = await generateQueryEmbedding(user.id, search);
        const vectorString = `[${queryEmbedding.join(",")}]`;
        const { data: vectorCandidates, error: vectorError } = await supabase.rpc("match_profiles", {
          query_embedding: vectorString,
          match_threshold: 0.1,
          match_count: 80,
          filter_role: "founder",
        });

        if (!vectorError && vectorCandidates && vectorCandidates.length > 0) {
          const candidateIds = vectorCandidates.map((c: any) => c.id);
          let selectStr: string = FOUNDER_SELECT_FULL;
          let { data: hydrated, error: hydError } = await (supabase as any)
            .from("profiles")
            .select(selectStr)
            .in("id", candidateIds);

          if (hydError && selectStr === FOUNDER_SELECT_FULL) {
            selectStr = FOUNDER_SELECT_SAFE;
            const res = await (supabase as any)
              .from("profiles")
              .select(selectStr)
              .in("id", candidateIds);
            hydrated = res.data;
          }

          if (hydrated && hydrated.length > 0) {
            const { data: blocks } = await (supabase as any)
              .from("profile_blocks")
              .select("blocked_id")
              .eq("blocker_id", user.id);
            const blockedIds = (blocks || []).map((block: any) => block.blocked_id);

            const filteredAndSorted = filterOutTestRecords(
              vectorCandidates
                .map((vc: any) => {
                  const h = hydrated.find((x: any) => x.id === vc.id);
                  if (!h || blockedIds.includes(h.id)) return null;
                  return {
                    ...h,
                    similarity: vc.similarity,
                  };
                })
                .filter(Boolean)
            );

            const pagedCandidates = filteredAndSorted.slice(from, from + limit);

            return {
              data: pagedCandidates.map(normalizeFounder),
              count: filteredAndSorted.length,
              hasMore: from + limit < filteredAndSorted.length,
            };
          }
        }
      }
    } catch (e) {
      console.warn("Skipping semantic search inside getFounders; falling back. Error:", e);
    }
  }

  // Original fallback standard query logic
  let selectStr: string = FOUNDER_SELECT_FULL;

  let query = (supabase as any)
    .from("profiles")
    .select(selectStr, { count: "exact" })
    .eq("role", "founder")
    .not("username", "in", `(${EXCLUDED_TEST_USERNAMES.join(",")})`);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    const { data: blocks } = await (supabase as any)
      .from("profile_blocks")
      .select("blocked_id")
      .eq("blocker_id", user.id);
    const blockedIds = (blocks || []).map((block: any) => block.blocked_id);
    if (blockedIds.length > 0) query = query.not("id", "in", `(${blockedIds.join(",")})`);
  }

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
      const tagIds = tagData.map((t: any) => t.id);
      const { data: profileTagData } = await supabase
        .from("profile_tags")
        .select("profile_id")
        .in("tag_id", tagIds);
      const profileIds = (profileTagData || []).map((pt: any) => pt.profile_id);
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
    const profileIds = Array.from(new Set((memberData || []).map((m: any) => m.profile_id)));
    if (profileIds.length > 0) {
      query = query.in("id", profileIds);
    } else {
      query = query.in("id", ["00000000-0000-0000-0000-000000000000"]);
    }
  }

  query = query.range(from, from + limit - 1);

  let { data, error, count } = await query;

  // Graceful fallback: if the contact_methods join fails (schema cache miss),
  // retry without that join so the page still renders.
  if (error && selectStr === FOUNDER_SELECT_FULL) {
    selectStr = FOUNDER_SELECT_SAFE;
    let retryQuery = (supabase as any)
      .from("profiles")
      .select(selectStr, { count: "exact" })
      .eq("role", "founder")
      .range(from, from + limit - 1);
    if (sort === "open") {
      retryQuery = retryQuery.order("open_to_connect", { ascending: false }).order("created_at", { ascending: false });
    } else {
      retryQuery = retryQuery.order("created_at", { ascending: false });
    }
    if (search) retryQuery = retryQuery.or(`full_name.ilike.%${search}%,username.ilike.%${search}%,bio.ilike.%${search}%`);
    if (location) retryQuery = retryQuery.ilike("location", `%${location}%`);
    const result = await retryQuery;
    data = result.data;
    error = result.error;
    count = result.count;
  }
  if (error) throw new Error(error.message);

  const mapped: FounderWithDetails[] = (data || []).map((row: any) => normalizeFounder(row));
  const normalized = filterOutTestRecords(mapped);
  const excludedCount = mapped.length - normalized.length;
  return {
    data: normalized,
    count: Math.max(0, (count ?? 0) - excludedCount),
    hasMore: from + limit < (count ?? 0),
  };
}

export async function getProfileByUsername(username: string) {
  const supabase = await createClient();
  let { data, error } = await (supabase as any)
    .from("profiles")
    .select(FOUNDER_SELECT_FULL)
    .eq("username", username)
    .single();
  // Fallback without contact_methods if schema cache misses the relationship
  if (error && !data) {
    const result = await (supabase as any)
      .from("profiles")
      .select(FOUNDER_SELECT_SAFE)
      .eq("username", username)
      .single();
    data = result.data;
  }
  if (!data) return null;
  return normalizeFounder(data);
}

export async function getProfileById(id: string) {
  const supabase = await createClient();
  let { data, error } = await (supabase as any)
    .from("profiles")
    .select("*, contact_methods:profile_contact_methods(method, value, visibility)")
    .eq("id", id)
    .single();
  // Fallback without contact_methods if schema cache misses the relationship
  if (error && !data) {
    const result = await (supabase as any)
      .from("profiles")
      .select("*")
      .eq("id", id)
      .single();
    data = result.data;
  }
  return data ? hydrateProfileContacts(data) : null;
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
