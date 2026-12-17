"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { startupSchema } from "@/lib/validations/schemas";
import { slugify } from "@/lib/utils/helpers";
import type { ActionResult } from "@/types/app.types";
import { startupRepository } from "@/src/config/dependencies";
import { getCurrentUser } from "./auth.actions";

export async function createStartup(formData: FormData): Promise<ActionResult<{ id: string; slug: string }>> {
  const supabase = await createClient();
  const user = await getCurrentUser();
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

  while (!(await startupRepository.checkSlugAvailability(slug))) {
    attempt++;
    slug = `${baseSlug}-${attempt}`;
  }

  const result = await (supabase as any)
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
      logo_url: parsed.data.logo_url || null,
      banner_url: parsed.data.banner_url || null,
    })
    .select("id, slug")
    .single();

  if (result.error) return { data: null, error: result.error.message };
  const startup = result.data as { id: string; slug: string };

  // Add owner as founder member
  await (supabase as any).from("startup_members").insert({
    startup_id: startup.id,
    profile_id: user.id,
    role: "founder",
  });

  // Tag associations
  if (parsed.data.tag_ids?.length) {
    await (supabase as any).from("startup_tags").insert(
      parsed.data.tag_ids.map((tag_id) => ({
        startup_id: startup.id,
        tag_id,
      }))
    );
  }

  revalidatePath("/");
  revalidatePath("/dashboard/feed");
  revalidatePath("/dashboard/startups");
  revalidatePath("/startups");
  return { data: { id: startup.id, slug: startup.slug }, error: null };
}

export async function updateStartup(
  startupId: string,
  formData: FormData
): Promise<ActionResult<{ id: string; slug: string }>> {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const existingResult = await supabase
    .from("startups")
    .select("id, slug, owner_id")
    .eq("id", startupId)
    .single();

  const existing = existingResult.data as { id: string; slug: string; owner_id: string } | null;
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

  const { error } = await (supabase as any)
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
      logo_url: parsed.data.logo_url !== undefined ? parsed.data.logo_url : undefined,
      banner_url: parsed.data.banner_url !== undefined ? parsed.data.banner_url : undefined,
    })
    .eq("id", startupId);

  if (error) return { data: null, error: error.message };

  // Update tags
  if (parsed.data.tag_ids !== undefined) {
    await (supabase as any).from("startup_tags").delete().eq("startup_id", startupId);
    if (parsed.data.tag_ids.length) {
      await (supabase as any).from("startup_tags").insert(
        parsed.data.tag_ids.map((tag_id) => ({ startup_id: startupId, tag_id }))
      );
    }
  }

  revalidatePath("/");
  revalidatePath(`/dashboard/startups/${existing.id}`);
  revalidatePath(`/startups/${existing.id}`);
  revalidatePath("/dashboard/feed");
  revalidatePath("/startups");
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
    await supabase.from("follows").delete().eq("id", (existing as any).id);
    return { data: { following: false }, error: null };
  }

  await (supabase as any).from("follows").insert({
    follower_id: user.id,
    following_startup_id: startupId,
  });

  return { data: { following: true }, error: null };
}

export async function updateStartupStageAction(
  startupId: string,
  stage: string
): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const supabase = await createClient();

  // Check ownership
  const { data: startup } = await supabase
    .from("startups")
    .select("owner_id")
    .eq("id", startupId)
    .single();

  if (!startup || startup.owner_id !== user.id) {
    return { data: null, error: "Not authorized" };
  }

  const { error } = await supabase
    .from("startups")
    .update({ stage, updated_at: new Date().toISOString() })
    .eq("id", startupId);

  if (error) return { data: null, error: error.message };

  revalidatePath(`/dashboard/startups/${startupId}`);
  revalidatePath(`/startups/${startupId}`);
  return { data: { ok: true }, error: null };
}

export async function createMilestoneAction(
  startupId: string,
  title: string,
  description: string,
  type: string,
  achievedAt: string
): Promise<ActionResult<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const supabase = await createClient();

  // Check ownership
  const { data: startup } = await supabase
    .from("startups")
    .select("owner_id")
    .eq("id", startupId)
    .single();

  if (!startup || startup.owner_id !== user.id) {
    return { data: null, error: "Not authorized" };
  }

  const { data: milestone, error } = await supabase
    .from("milestones")
    .insert({
      startup_id: startupId,
      title,
      description: description || null,
      type,
      achieved_at: achievedAt,
    })
    .select("id")
    .single();

  if (error) return { data: null, error: error.message };

  revalidatePath(`/dashboard/startups/${startupId}`);
  revalidatePath(`/startups/${startupId}`);
  return { data: { id: (milestone as any).id }, error: null };
}

export async function deleteMilestoneAction(
  milestoneId: string,
  startupId: string
): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const supabase = await createClient();

  // Check ownership
  const { data: startup } = await supabase
    .from("startups")
    .select("owner_id")
    .eq("id", startupId)
    .single();

  if (!startup || startup.owner_id !== user.id) {
    return { data: null, error: "Not authorized" };
  }

  const { error } = await supabase
    .from("milestones")
    .delete()
    .eq("id", milestoneId)
    .eq("startup_id", startupId);

  if (error) return { data: null, error: error.message };

  revalidatePath(`/dashboard/startups/${startupId}`);
  revalidatePath(`/startups/${startupId}`);
  return { data: { ok: true }, error: null };
}

