"use server";

import { z } from "zod";
import { createClient, createAdminClient } from "@/lib/supabase/server";

const uuidSchema = z.string().uuid();

export async function recordPostViewAction(postId: string): Promise<{
  success: boolean;
  recorded: boolean;
  viewsCount?: number;
}> {
  const parsed = uuidSchema.safeParse(postId);
  if (!parsed.success) return { success: false, recorded: false };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = (await createAdminClient()) as any;
  const todayUtc = new Date().toISOString().slice(0, 10);

  // Skip recording self-views from the post author to preserve authentic reach metrics.
  if (user?.id) {
    const { data: postOwner } = await admin
      .from("posts")
      .select("author_id")
      .eq("id", parsed.data)
      .maybeSingle();

    if (postOwner?.author_id === user.id) {
      return { success: true, recorded: false };
    }

    const { data: existingToday } = await admin
      .from("post_views")
      .select("id")
      .eq("post_id", parsed.data)
      .eq("viewer_id", user.id)
      .eq("viewed_date", todayUtc)
      .limit(1);

    if (existingToday && existingToday.length > 0) {
      return { success: true, recorded: false };
    }
  }

  const { error: insertError } = await admin.from("post_views").insert({
    post_id: parsed.data,
    viewer_id: user?.id ?? null,
    viewed_at: new Date().toISOString(),
    viewed_date: todayUtc,
  });

  if (insertError) {
    // Unique constraint (already viewed today by this viewer) is expected and idempotent.
    if (insertError.code === "23505") {
      return { success: true, recorded: false };
    }
    console.error("Post view insert failed", { code: insertError.code });
    return { success: false, recorded: false };
  }

  const { data: updatedPost } = await admin
    .from("posts")
    .select("views_count")
    .eq("id", parsed.data)
    .maybeSingle();

  return {
    success: true,
    recorded: true,
    viewsCount: typeof updatedPost?.views_count === "number" ? updatedPost.views_count : undefined,
  };
}

export async function getPostEngagementAction(postId: string) {
  const parsed = uuidSchema.safeParse(postId);
  if (!parsed.success) {
    return { viewsCount: 0, likers: [], reposters: [], viewers: [] };
  }

  const supabase = (await createClient()) as any;

  let likes: any[] = [];
  const { data: lData } = await supabase
    .from("post_likes")
    .select(`
      profile_id,
      created_at,
      profiles:profile_id (id, username, full_name, avatar_url, role, verification_status)
    `)
    .eq("post_id", parsed.data)
    .order("created_at", { ascending: false });
  likes = lData || [];

  let reposts: any[] = [];
  const { data: rData } = await supabase
    .from("reposts")
    .select(`
      profile_id,
      created_at,
      profiles:profile_id (id, username, full_name, avatar_url, role, verification_status)
    `)
    .eq("post_id", parsed.data)
    .order("created_at", { ascending: false });
  reposts = rData || [];

  const [{ count: viewsRowCount }, { data: postMeta }, { data: viewersData }] = await Promise.all([
    supabase
      .from("post_views")
      .select("id", { count: "exact", head: true })
      .eq("post_id", parsed.data),
    supabase
      .from("posts")
      .select("views_count")
      .eq("id", parsed.data)
      .maybeSingle(),
    supabase
      .from("post_views")
      .select(`
        viewer_id,
        viewed_at,
        profiles:viewer_id (id, username, full_name, avatar_url, role, verification_status)
      `)
      .eq("post_id", parsed.data)
      .not("viewer_id", "is", null)
      .order("viewed_at", { ascending: false })
      .limit(20),
  ]);

  const formattedLikers = (likes || [])
    .map((l: any) => ({
      user: Array.isArray(l.profiles) ? l.profiles[0] : l.profiles,
      liked_at: l.created_at,
    }))
    .filter((l: any) => l.user);

  const formattedReposters = (reposts || [])
    .map((r: any) => ({
      user: Array.isArray(r.profiles) ? r.profiles[0] : r.profiles,
      reposted_at: r.created_at,
    }))
    .filter((r: any) => r.user);

  const formattedViewers = (viewersData || [])
    .map((v: any) => ({
      user: Array.isArray(v.profiles) ? v.profiles[0] : v.profiles,
      viewed_at: v.viewed_at,
    }))
    .filter((v: any) => v.user);

  const totalViews = Math.max(viewsRowCount || 0, postMeta?.views_count || 0);

  return {
    viewsCount: totalViews,
    likers: formattedLikers,
    reposters: formattedReposters,
    viewers: formattedViewers,
  };
}
