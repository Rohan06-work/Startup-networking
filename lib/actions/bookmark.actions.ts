"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const bookmarkSchema = z.object({
  targetType: z.enum(["startup", "job", "founder"]),
  targetId: z.string().uuid(),
});

export async function toggleSearchBookmark(
  targetType: "startup" | "job" | "founder",
  targetId: string,
) {
  const parsed = bookmarkSchema.safeParse({ targetType, targetId });
  if (!parsed.success) return { data: null, error: "Invalid bookmark" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Authentication required" };

  const client = supabase as any;
  const { data: existing, error: readError } = await client
    .from("bookmarks")
    .select("id")
    .eq("profile_id", user.id)
    .eq("target_type", parsed.data.targetType)
    .eq("target_id", parsed.data.targetId)
    .maybeSingle();
  if (readError) return { data: null, error: "Unable to update bookmark" };

  if (existing) {
    const { error } = await client
      .from("bookmarks")
      .delete()
      .eq("id", existing.id)
      .eq("profile_id", user.id);
    if (error) return { data: null, error: "Unable to update bookmark" };
    revalidatePath("/dashboard/search");
    return { data: { bookmarked: false }, error: null };
  }

  const { error } = await client.from("bookmarks").insert({
    profile_id: user.id,
    target_type: parsed.data.targetType,
    target_id: parsed.data.targetId,
  });
  if (error) return { data: null, error: "Unable to update bookmark" };
  revalidatePath("/dashboard/search");
  return { data: { bookmarked: true }, error: null };
}
