import { createClient } from "@/lib/supabase/server";
import { ILaunchRepository } from "../../domain/ports/ILaunchRepository";
import { Launch, LaunchWithDetails } from "../../domain/entities/Launch";
import { Milestone } from "../../domain/entities/Milestone";

const LAUNCH_SELECT = `
  *,
  startup:startups(id, name, logo_url, slug),
  founder:profiles!launches_founder_id_fkey(id, username, full_name, avatar_url)
` as const;

export class SupabaseLaunchRepository implements ILaunchRepository {
  async getLaunches(date?: string): Promise<LaunchWithDetails[]> {
    const supabase = await createClient();
    const queryDate = date || new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from("launches")
      .select(LAUNCH_SELECT)
      .eq("launch_date", queryDate)
      .order("votes_count", { ascending: false });

    if (error) throw new Error(error.message);
    return data as unknown as LaunchWithDetails[];
  }

  async getLaunchById(id: string, currentUserId?: string): Promise<LaunchWithDetails | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("launches")
      .select(LAUNCH_SELECT)
      .eq("id", id)
      .single();

    if (error || !data) return null;
    return data as unknown as LaunchWithDetails;
  }

  async createLaunch(data: Partial<Launch>): Promise<Launch> {
    const supabase = await createClient();
    const { data: launch, error } = await supabase
      .from("launches")
      .insert(data as any)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return launch as Launch;
  }

  async upvoteLaunch(launchId: string, profileId: string): Promise<void> {
    const supabase = await createClient();
    await supabase.from("launch_votes").insert({ launch_id: launchId, profile_id: profileId } as any);
  }

  async unvoteLaunch(launchId: string, profileId: string): Promise<void> {
    const supabase = await createClient();
    await supabase.from("launch_votes").delete().eq("launch_id", launchId).eq("profile_id", profileId);
  }

  async getMilestones(startupId: string): Promise<Milestone[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("milestones")
      .select("*")
      .eq("startup_id", startupId)
      .order("achieved_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data as Milestone[];
  }

  async createMilestone(data: Partial<Milestone>): Promise<Milestone> {
    const supabase = await createClient();
    const { data: milestone, error } = await supabase
      .from("milestones")
      .insert(data as any)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return milestone as Milestone;
  }
}
