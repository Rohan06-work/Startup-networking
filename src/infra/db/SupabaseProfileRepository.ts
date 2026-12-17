import { createClient } from "@/lib/supabase/server";
import { IProfileRepository } from "../../domain/ports/IProfileRepository";
import { Profile, FounderWithDetails } from "../../domain/entities/Profile";
import { FilterParams, PaginatedResult } from "../../domain/types";
import { hydrateProfileContacts } from "@/lib/profile/contact-methods";
import { EXCLUDED_TEST_USERNAMES, filterOutTestRecords } from "@/lib/moderation/demo-filter";

const PROFILE_WITH_CONTACTS = `
  *,
  contact_methods:profile_contact_methods(method, value, visibility)
`;

export class SupabaseProfileRepository implements IProfileRepository {
  async getProfileById(id: string): Promise<Profile | null> {
    const supabase = await createClient();
    const { data, error } = await (supabase as any)
      .from("profiles")
      .select(PROFILE_WITH_CONTACTS)
      .eq("id", id)
      .single();
    if (error) return null;
    return hydrateProfileContacts(data) as Profile;
  }

  async getProfileByUsername(username: string): Promise<Profile | null> {
    const supabase = await createClient();
    const { data, error } = await (supabase as any)
      .from("profiles")
      .select(PROFILE_WITH_CONTACTS)
      .eq("username", username)
      .single();
    if (error) return null;
    return hydrateProfileContacts(data) as Profile;
  }

  async getFounderDetails(id: string): Promise<FounderWithDetails | null> {
    const supabase = await createClient();
    const { data, error } = await (supabase as any)
      .from("profiles")
      .select(`
        *,
        contact_methods:profile_contact_methods(method, value, visibility),
        startups:startup_members!profile_id(
          startup:startups(id, slug, name, logo_url, stage, tagline)
        ),
        tags:profile_tags!profile_id(
          tag:tags(*)
        )
      `)
      .eq("id", id)
      .single();
    
    if (error || !data) return null;
    const normalized = hydrateProfileContacts({
      ...(data as any),
      tags: (data as any).tags?.map((item: any) => item?.tag).filter(Boolean) ?? [],
      startups: (data as any).startups?.map((item: any) => item?.startup).filter(Boolean) ?? [],
    });
    return normalized as unknown as FounderWithDetails;
  }

  async updateProfile(id: string, data: Partial<Profile>): Promise<Profile> {
    const supabase = await createClient();
    const { data: updated, error } = await (supabase as any)
      .from("profiles")
      .update(data)
      .eq("id", id)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return updated as Profile;
  }

  async getProfiles(filters: FilterParams): Promise<PaginatedResult<Profile>> {
    const supabase = await createClient();
    let query = supabase
      .from("profiles")
      .select("*", { count: "exact" })
      .not("username", "in", `(${EXCLUDED_TEST_USERNAMES.join(",")})`);

    if (filters.search) {
      query = query.or(`full_name.ilike.%${filters.search}%,username.ilike.%${filters.search}%`);
    }

    if (filters.limit) {
      const page = filters.page || 1;
      const from = (page - 1) * filters.limit;
      const to = from + filters.limit - 1;
      query = query.range(from, to);
    }

    const { data, count, error } = await query;
    if (error) throw error;

    const clean = filterOutTestRecords(data as any[]) as Profile[];
    return {
      data: clean,
      count: Math.max(0, (count || 0) - ((data?.length || 0) - clean.length)),
      hasMore: count ? (filters.page || 1) * (filters.limit || 10) < count : false,
    };
  }

  async getFounderStats(profileId: string): Promise<{ followers: number; connections: number; posts: number }> {
    const supabase = await createClient();
    const [followersRes, connectionsRes, postsRes] = await Promise.all([
      supabase.from("follows").select("id", { count: "exact", head: true }).eq("following_founder_id", profileId),
      supabase
        .from("connections")
        .select("id", { count: "exact", head: true })
        .eq("status", "accepted")
        .or(`requester_id.eq.${profileId},addressee_id.eq.${profileId}`),
      supabase.from("posts").select("id", { count: "exact", head: true }).eq("author_id", profileId),
    ]);

    return {
      followers: followersRes.count || 0,
      connections: connectionsRes.count || 0,
      posts: postsRes.count || 0,
    };
  }

  async getSuggestedProfiles(currentUserId: string, limit = 6): Promise<Profile[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, username, full_name, avatar_url, role, open_to_connect, bio, location, created_at, updated_at")
      .neq("id", currentUserId)
      .eq("open_to_connect", true)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return (data || []) as Profile[];
  }
}
