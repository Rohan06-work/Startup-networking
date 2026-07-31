"use server";

import { createClient } from "@/lib/supabase/server";

export async function updateLastSeenAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false };

  const now = new Date().toISOString();
  const { error } = await supabase
    .from("profiles")
    .update({ last_seen_at: now } as any)
    .eq("id", user.id);

  if (error) {
    // If column doesn't exist yet, gracefully swallow
    return { success: false, error: error.message };
  }

  return { success: true, last_seen_at: now };
}

export async function getUserPresenceAction(userId: string) {
  const supabase = await createClient();
  const { data: profile } = await (supabase as any)
    .from("profiles")
    .select("id, last_seen_at, updated_at")
    .eq("id", userId)
    .maybeSingle();

  if (!profile) return { isOnline: false, lastSeenAt: null };

  const p = profile as { id?: string; last_seen_at?: string | null; updated_at?: string | null };
  const lastSeen = p.last_seen_at || p.updated_at;
  if (!lastSeen) return { isOnline: false, lastSeenAt: null };

  const diffSeconds = (Date.now() - new Date(lastSeen).getTime()) / 1000;
  // Consider online if active within last 2 minutes
  const isOnline = diffSeconds < 120;

  return {
    isOnline,
    lastSeenAt: lastSeen,
  };
}
