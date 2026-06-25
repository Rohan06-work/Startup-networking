import { createClient } from "@/lib/supabase/server";
import { ILaunchRepository } from "../../domain/ports/ILaunchRepository";
import { Launch, LaunchWithDetails } from "../../domain/entities/Launch";
import { Milestone } from "../../domain/entities/Milestone";

const LAUNCH_SELECT = `
  *,
  startup:startups(id, name, logo_url, slug),
  founder:profiles!launches_founder_id_fkey(id, username, full_name, avatar_url),
  launch_comments(id)
` as const;

export class SupabaseLaunchRepository implements ILaunchRepository {
  async getLaunches(date?: string): Promise<LaunchWithDetails[]> {
    const supabase = await createClient();
    
    // Fetch all launches to run the trending decay sort
    const { data, error } = await supabase
      .from("launches")
      .select(LAUNCH_SELECT);

    if (error) throw new Error(error.message);

    const now = new Date();
    
    // Calculate trending score for each launch
    const mapped = (data || []).map((launch: any) => {
      const votes = launch.votes_count || 0;
      const clicks = launch.clicks_count || 0;
      const comments = launch.launch_comments?.length || 0;
      
      const launchDate = new Date(launch.created_at || now);
      const diffTime = Math.abs(now.getTime() - launchDate.getTime());
      const diffDays = diffTime / (1000 * 60 * 60 * 24);
      
      // Trending decay score: (votes * 10) + (comments * 5) + (clicks * 2) - (age_in_days)^1.5
      const agePenalty = Math.pow(diffDays, 1.5);
      const trendingScore = (votes * 10) + (comments * 5) + (clicks * 2) - agePenalty;
      
      return {
        ...launch,
        comments_count: comments,
        trending_score: trendingScore,
        has_voted: false
      };
    });

    // Sort by trending score descending
    const sorted = mapped.sort((a, b) => b.trending_score - a.trending_score);

    // Map current user's upvotes
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: votes } = await supabase
        .from("launch_votes")
        .select("launch_id")
        .eq("profile_id", user.id);
      
      const votedIds = new Set((votes || []).map(v => v.launch_id));
      sorted.forEach((l) => {
        l.has_voted = votedIds.has(l.id);
      });
    }

    return sorted as unknown as LaunchWithDetails[];
  }

  async getLaunchById(id: string, currentUserId?: string): Promise<LaunchWithDetails | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("launches")
      .select(LAUNCH_SELECT)
      .eq("id", id)
      .single();

    if (error || !data) return null;

    const launch: any = {
      ...data,
      comments_count: (data as any).launch_comments?.length || 0,
      has_voted: false
    };

    const targetUserId = currentUserId || (await supabase.auth.getUser()).data.user?.id;
    if (targetUserId) {
      const { data: vote } = await supabase
        .from("launch_votes")
        .select("id")
        .eq("launch_id", id)
        .eq("profile_id", targetUserId)
        .maybeSingle();

      launch.has_voted = Boolean(vote);
    }

    return launch as unknown as LaunchWithDetails;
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
