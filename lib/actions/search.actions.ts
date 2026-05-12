"use server";

import { createClient } from "@/lib/supabase/server";

export async function globalSearch(query: string) {
  if (!query || query.length < 2) return { results: [] };

  const supabase = await createClient();
  const searchPattern = `%${query}%`;

  try {
    // Parallel search across tables
    const [
      { data: startups },
      { data: profiles },
      { data: repos },
      { data: posts }
    ] = await Promise.all([
      (supabase.from("startups") as any).select("id, name, slug, logo_url").ilike("name", searchPattern).limit(3),
      (supabase.from("profiles") as any).select("id, username, full_name, avatar_url").or(`full_name.ilike.${searchPattern},username.ilike.${searchPattern}`).limit(3),
      (supabase.from("repositories") as any).select("id, name, slug, language").ilike("name", searchPattern).limit(3),
      (supabase.from("posts") as any).select("id, content").ilike("content", searchPattern).limit(3)
    ]);

    return {
      results: [
        ...(startups?.map(s => ({ ...s, type: 'startup' })) || []),
        ...(profiles?.map(p => ({ ...p, type: 'profile' })) || []),
        ...(repos?.map(r => ({ ...r, type: 'repo' })) || []),
        ...(posts?.map(p => ({ ...p, type: 'post' })) || [])
      ]
    };
  } catch (error) {
    console.error("Search error:", error);
    return { results: [] };
  }
}
