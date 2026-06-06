"use server";

import { revalidatePath } from "next/cache";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/app.types";

export async function createChannel(formData: FormData): Promise<ActionResult<{ slug: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const name = formData.get("name") as string;
  const description = formData.get("description") as string || "";
  const category = formData.get("category") as string || "General";
  const isPrivate = formData.get("is_private") === "true";

  if (!name || name.trim().length < 2) {
    return { data: null, error: "Channel name must be at least 2 characters long." };
  }

  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const slugSuffix = Math.random().toString(36).substring(2, 6);
  const slug = `${baseSlug}-${slugSuffix}`;

  const adminClient = await createAdminClient();

  // 1. Create channel
  const { data: channel, error: channelError } = await (adminClient as any)
    .from("channels")
    .insert({
      name: name.trim(),
      slug,
      description: description.trim(),
      category: category.trim(),
      is_private: isPrivate
    })
    .select("id, slug")
    .single();

  if (channelError) {
    return { data: null, error: channelError.message };
  }

  // 2. Add creator as admin member
  const { error: memberError } = await (adminClient as any)
    .from("channel_members")
    .insert({
      channel_id: channel.id,
      profile_id: user.id,
      role: "admin"
    });

  if (memberError) {
    return { data: null, error: memberError.message };
  }

  revalidatePath("/dashboard/community");
  return { data: { slug: channel.slug }, error: null };
}
