import { createClient } from "@/lib/supabase/server";
import { IProfileRepository } from "../../domain/ports/IProfileRepository";
import { Profile, FounderWithDetails } from "../../domain/entities/Profile";
import { FilterParams, PaginatedResult } from "../../domain/types";

export class SupabaseProfileRepository implements IProfileRepository {
  async getProfileById(id: string): Promise<Profile | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .single();
    if (error) return null;
    return data as Profile;
  }

  async getProfileByUsername(username: string): Promise<Profile | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("username", username)
      .single();
    if (error) return null;
    return data as Profile;
  }

  async getFounderDetails(id: string): Promise<FounderWithDetails | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select(`
        *,
        startups:startup_members!profile_id(
          startup:startups(id, slug, name, logo_url, stage)
        )
      `)
      .eq("id", id)
      .single();
    
    if (error) return null;
    return data as unknown as FounderWithDetails;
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
    let query = supabase.from("profiles").select("*", { count: "exact" });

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

    return {
      data: (data as Profile[]) || [],
      count: count || 0,
      hasMore: count ? (filters.page || 1) * (filters.limit || 10) < count : false,
    };
  }
}
