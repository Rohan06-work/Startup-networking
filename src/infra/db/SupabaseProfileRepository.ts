import { createClient } from "@/lib/supabase/server";
import { IProfileRepository } from "../../domain/ports/IProfileRepository";
import { Profile, FounderWithDetails } from "../../domain/entities/Profile";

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
}
