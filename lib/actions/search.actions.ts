"use server";

import { createClient } from "@/lib/supabase/server";
import {
  decodeSearchCursor,
  encodeSearchCursor,
  searchInputSchema,
  type SearchEntityType,
  type SearchInput,
  type SearchResult,
  type SearchResultItem,
} from "@/lib/search/contracts";
import { rankSearchResults } from "@/lib/search/ranking";

function searchPattern(query: string) {
  const safe = query.replace(/[%_(),.]/g, " ").replace(/\s+/g, " ").trim();
  return `%${safe}%`;
}

function emptyGrouped(): SearchResult["grouped"] {
  return { profile: [], startup: [], job: [], post: [] };
}

export async function globalSearch(rawInput: SearchInput): Promise<{
  data: SearchResult | null;
  error: string | null;
}> {
  const parsed = searchInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  const cursor = decodeSearchCursor(parsed.data.cursor);
  if (!cursor) return { data: null, error: "Invalid search cursor" };

  const supabase = await createClient();
  const pattern = searchPattern(parsed.data.query);
  const fetchLimit = Math.min(cursor.offset + parsed.data.limit + 1, 200);
  const filters = parsed.data.filters;

  try {
    const searches = parsed.data.types.map(async (type: string) => {
      if (type === "profile") {
        let query = (supabase as any)
          .from("profiles")
          .select("id, username, full_name, avatar_url, role, bio, location, verification_status, founder_scores(score)")
          .or(`full_name.ilike.${pattern},username.ilike.${pattern},bio.ilike.${pattern}`)
          .limit(fetchLimit);
        if (filters.location) query = query.ilike("location", `%${filters.location}%`);
        const { data, error } = await query;
        if (error) throw error;
        return (data ?? []).map(
          (row: any): SearchResultItem => ({
            id: row.id,
            type: "profile",
            title: row.full_name || `@${row.username}`,
            subtitle: row.bio || row.role,
            imageUrl: row.avatar_url,
            href: `/dashboard/founders/${row.username}`,
            metadata: {
              username: row.username,
              role: row.role,
              location: row.location,
              trusted: row.verification_status === "trusted",
              founderScore: row.founder_scores?.[0]?.score || 0,
            },
          }),
        );
      }

      if (type === "startup") {
        let query = (supabase as any)
          .from("startups")
          .select("id, slug, name, tagline, logo_url, industry, stage, owner:profiles!owner_id(verification_status)")
          .eq("is_published", true)
          .or(`name.ilike.${pattern},tagline.ilike.${pattern},description.ilike.${pattern}`)
          .limit(fetchLimit);
        if (filters.industry) query = query.ilike("industry", `%${filters.industry}%`);
        if (filters.stage) query = query.eq("stage", filters.stage);
        const { data, error } = await query;
        if (error) throw error;
        return (data ?? []).map(
          (row: any): SearchResultItem => ({
            id: row.id,
            type: "startup",
            title: row.name,
            subtitle: row.tagline,
            imageUrl: row.logo_url,
            href: `/dashboard/startups/${row.id}`,
            metadata: {
              slug: row.slug,
              industry: row.industry,
              stage: row.stage,
              trusted: row.owner?.verification_status === "trusted",
            },
          }),
        );
      }

      if (type === "job") {
        let query = (supabase as any)
          .from("jobs")
          .select("id, title, location, is_remote, salary_min, equity_min, startup:startups!inner(name, logo_url, stage, industry, owner:profiles!owner_id(verification_status))")
          .eq("status", "open")
          .or(`title.ilike.${pattern},description.ilike.${pattern}`)
          .limit(fetchLimit);
        if (filters.location) query = query.ilike("location", `%${filters.location}%`);
        if (filters.remote !== undefined) query = query.eq("is_remote", filters.remote);
        if (filters.compensationMin !== undefined) {
          query = query.gte("salary_min", filters.compensationMin);
        }
        if (filters.stage) query = query.eq("startup.stage", filters.stage);
        if (filters.industry) query = query.ilike("startup.industry", `%${filters.industry}%`);
        const { data, error } = await query;
        if (error) throw error;
        return (data ?? []).map((row: any): SearchResultItem => {
          const startup = Array.isArray(row.startup) ? row.startup[0] : row.startup;
          return {
            id: row.id,
            type: "job",
            title: row.title,
            subtitle: startup?.name || "Startup role",
            imageUrl: startup?.logo_url || null,
            href: `/dashboard/jobs/${row.id}`,
            metadata: {
              location: row.location,
              remote: row.is_remote,
              salaryMin: row.salary_min,
              equityMin: row.equity_min,
              stage: startup?.stage || null,
              trusted: startup?.owner?.verification_status === "trusted",
            },
          };
        });
      }

      const { data, error } = await (supabase as any)
        .from("posts")
        .select("id, content, type, created_at, author:profiles!posts_author_id_fkey(username, full_name, avatar_url, verification_status)")
        .ilike("content", pattern)
        .order("created_at", { ascending: false })
        .limit(fetchLimit);
      if (error) throw error;
      return (data ?? []).map((row: any): SearchResultItem => {
        const author = Array.isArray(row.author) ? row.author[0] : row.author;
        return {
          id: row.id,
          type: "post",
          title: row.content.slice(0, 90),
          subtitle: author?.full_name || (author?.username ? `@${author.username}` : "Community post"),
          imageUrl: author?.avatar_url || null,
          href: `/dashboard/feed/${row.id}`,
          metadata: { postType: row.type, createdAt: row.created_at, trusted: author?.verification_status === "trusted" },
        };
      });
    });

    const settled = await Promise.all(searches);
    const allItems = rankSearchResults(parsed.data.query, settled.flat());
    const pageItems = allItems.slice(
      cursor.offset,
      cursor.offset + parsed.data.limit,
    );
    const hasMore = allItems.length > cursor.offset + parsed.data.limit;
    const grouped = emptyGrouped();
    for (const item of pageItems as SearchResultItem[]) grouped[item.type].push(item);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await (supabase as any).from("product_analytics").insert({
        profile_id: user.id,
        event_name: "search_performed",
        properties: {
          query_length: parsed.data.query.length,
          types: parsed.data.types,
          result_count: pageItems.length,
        },
      });
    }

    return {
      data: {
        items: pageItems,
        grouped,
        hasMore,
        nextCursor: hasMore
          ? encodeSearchCursor({
              offset: cursor.offset + parsed.data.limit,
            })
          : null,
      },
      error: null,
    };
  } catch (error) {
    console.error("Global search failed", {
      message: error instanceof Error ? error.message : "unknown",
      types: parsed.data.types as SearchEntityType[],
    });
    return { data: null, error: "Search is temporarily unavailable" };
  }
}
