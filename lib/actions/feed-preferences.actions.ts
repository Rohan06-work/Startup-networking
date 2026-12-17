"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const feedPreferencesSchema = z.object({
  preferred_topics: z
    .array(z.string().trim().min(1).max(40))
    .max(20)
    .default([]),
  preferred_post_types: z
    .array(z.enum(["update", "launch", "hiring", "ai_build", "text"]))
    .max(5)
    .default([]),
});

export async function updateFeedPreferencesAction(input: {
  preferredTopics: string[];
  preferredPostTypes?: string[];
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required" };

  const normalizedTopics = Array.from(
    new Set(
      (input.preferredTopics || [])
        .map((topic) => topic.trim().replace(/^#+/, "").toLowerCase())
        .filter(Boolean)
    )
  ).slice(0, 20);

  const parsed = feedPreferencesSchema.safeParse({
    preferred_topics: normalizedTopics,
    preferred_post_types: input.preferredPostTypes ?? [],
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message || "Invalid feed preferences" };
  }

  const client = supabase as any;
  const { error } = await client.from("user_preferences").upsert({
    profile_id: user.id,
    preferred_topics: parsed.data.preferred_topics,
    preferred_post_types: parsed.data.preferred_post_types,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/feed");
  return {
    success: true,
    preferredTopics: parsed.data.preferred_topics,
    preferredPostTypes: parsed.data.preferred_post_types,
  };
}
