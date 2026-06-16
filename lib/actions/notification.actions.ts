"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

type NotificationInsert = Database["public"]["Tables"]["notifications"]["Insert"];

export async function createNotification(
  notification: NotificationInsert
): Promise<string | null> {
  const adminSupabase = await createAdminClient();
  const { error } = await adminSupabase.from("notifications").insert(notification);
  return error?.message ?? null;
}

export async function createNotifications(
  notifications: NotificationInsert[]
): Promise<string | null> {
  if (!notifications.length) return null;

  const adminSupabase = await createAdminClient();
  const { error } = await adminSupabase.from("notifications").insert(notifications);
  return error?.message ?? null;
}

export async function generateMatchSuggestionNotification(userId: string): Promise<void> {
  const supabase = await createClient();
  
  try {
    // 1. Check if we sent a suggestion in the last 12 hours to prevent spam
    const twelveHoursAgo = new Date();
    twelveHoursAgo.setHours(twelveHoursAgo.getHours() - 12);
    
    const { count: recentSuggestions } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("recipient_id", userId)
      .eq("type", "match_suggestion")
      .gte("created_at", twelveHoursAgo.toISOString());
      
    if (recentSuggestions && recentSuggestions > 0) {
      return; // Already suggested recently
    }
    
    // 2. Fetch active match recommendations for this user with score >= 75
    const { data: recommendations } = await supabase
      .from("match_recommendations")
      .select(`
        target_profile:profiles!target_profile_id(id, full_name, username, avatar_url, role)
      `)
      .eq("profile_id", userId)
      .eq("status", "pending")
      .order("score", { ascending: false })
      .limit(10);
      
    if (!recommendations || recommendations.length === 0) return;
    
    // 3. Pick a random recommendation
    const randomRec = recommendations[Math.floor(Math.random() * recommendations.length)];
    const target = (randomRec as any).target_profile;
    if (!target) return;
    
    // 4. Create match suggestion notification
    const adminSupabase = await createAdminClient();
    await adminSupabase.from("notifications").insert({
      recipient_id: userId,
      type: "match_suggestion",
      payload: {
        actor_name: target.full_name || `@${target.username}`,
        actor_username: target.username,
        actor_avatar: target.avatar_url,
        role: target.role,
      }
    });
  } catch (err) {
    console.error("Failed to generate match suggestion notification:", err);
  }
}
