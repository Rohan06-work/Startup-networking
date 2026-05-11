"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { startupSchema } from "@/lib/validations/schemas";
import { slugify } from "@/lib/utils/helpers";
import { checkSlugAvailability } from "@/lib/queries/startup.queries";
import type { ActionResult } from "@/types/app.types";

export async function createStartup(formData: FormData): Promise<ActionResult<{ slug: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const raw = Object.fromEntries(formData.entries());
  const parsed = startupSchema.safeParse({
    ...raw,
    is_published: raw.is_published === "true",
    tag_ids: formData.getAll("tag_ids"),
  });

  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  const baseSlug = slugify(parsed.data.name);
  let slug = baseSlug;
  let attempt = 0;

  while (!(await checkSlugAvailability(slug))) {
    attempt++;
    slug = `${baseSlug}-${attempt}`;
  }

  const { data: startup, error } = await supabase
    .from("startups")
    .insert({
      slug,
      name: parsed.data.name,
      tagline: parsed.data.tagline,
      description: parsed.data.description,
      stage: parsed.data.stage,
      industry: parsed.data.industry,
      website: parsed.data.website || null,
      founded_at: parsed.data.founded_at || null,
      team_size: parsed.data.team_size,
      is_published: parsed.data.is_published,
      owner_id: user.id,
    })
    .select("id, slug")
    .single();

  if (error) return { data: null, error: error.message };

  // Add owner as founder member
  await supabase.from("startup_members").insert({
    startup_id: startup.id,
    profile_id: user.id,
    role: "founder",
  });

  // Tag associations
  if (parsed.data.tag_ids?.length) {
    await supabase.from("startup_tags").insert(
      parsed.data.tag_ids.map((tag_id) => ({
        startup_id: startup.id,
        tag_id,
      }))
    );
  }

  revalidatePath("/dashboard/feed");
  revalidatePath("/dashboard/startups");
  revalidatePath("/startups");
  return { data: { id: startup.id, slug: startup.slug }, error: null };
}

export async function updateStartup(
  startupId: string,
  formData: FormData
): Promise<ActionResult<{ slug: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { data: existing } = await supabase
    .from("startups")
    .select("id, slug, owner_id")
    .eq("id", startupId)
    .single();

  if (!existing || existing.owner_id !== user.id) {
    return { data: null, error: "Not authorized" };
  }

  const raw = Object.fromEntries(formData.entries());
  const parsed = startupSchema.safeParse({
    ...raw,
    is_published: raw.is_published === "true",
    tag_ids: formData.getAll("tag_ids"),
  });

  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  const { error } = await supabase
    .from("startups")
    .update({
      name: parsed.data.name,
      tagline: parsed.data.tagline,
      description: parsed.data.description,
      stage: parsed.data.stage,
      industry: parsed.data.industry,
      website: parsed.data.website || null,
      team_size: parsed.data.team_size,
      is_published: parsed.data.is_published,
      updated_at: new Date().toISOString(),
    })
    .eq("id", startupId);

  if (error) return { data: null, error: error.message };

  // Update tags
  if (parsed.data.tag_ids !== undefined) {
    await supabase.from("startup_tags").delete().eq("startup_id", startupId);
    if (parsed.data.tag_ids.length) {
      await supabase.from("startup_tags").insert(
        parsed.data.tag_ids.map((tag_id) => ({ startup_id: startupId, tag_id }))
      );
    }
  }

  revalidatePath(`/dashboard/startups/${existing.id}`);
  revalidatePath(`/startups/${existing.id}`);
  revalidatePath("/dashboard/feed");
  return { data: { id: existing.id, slug: existing.slug }, error: null };
}

export async function toggleFollow(
  startupId: string
): Promise<ActionResult<{ following: boolean }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const { data: existing } = await supabase
    .from("follows")
    .select("id")
    .eq("follower_id", user.id)
    .eq("following_startup_id", startupId)
    .maybeSingle();

  if (existing) {
    await supabase.from("follows").delete().eq("id", existing.id);
    return { data: { following: false }, error: null };
  }

  await supabase.from("follows").insert({
    follower_id: user.id,
    following_startup_id: startupId,
  });

  return { data: { following: true }, error: null };
}
