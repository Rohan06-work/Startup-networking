"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/app.types";

export async function createCircleAction(formData: FormData): Promise<ActionResult<{ slug: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const name = formData.get("name") as string;
  const description = formData.get("description") as string || "";
  const niche = formData.get("niche") as string || "General";
  const isPrivate = formData.get("is_private") === "true";

  if (!name || name.trim().length < 3) {
    return { data: null, error: "Circle name must be at least 3 characters long." };
  }

  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const slugSuffix = Math.random().toString(36).substring(2, 6);
  const slug = `${baseSlug}-${slugSuffix}`;

  try {
    // 1. Insert circle
    const { data: circle, error: circleError } = await (supabase as any)
      .from("circles")
      .insert({
        name: name.trim(),
        slug,
        description: description.trim(),
        niche: niche.trim(),
        is_private: isPrivate,
        owner_id: user.id,
      })
      .select("id, slug")
      .single();

    if (circleError) {
      return { data: null, error: circleError.message };
    }

    // 2. Add owner as member
    const { error: memberError } = await (supabase as any)
      .from("circle_members")
      .insert({
        circle_id: circle.id,
        profile_id: user.id,
        role: "owner"
      });

    if (memberError) {
      // Clean up circle if member insert fails
      await (supabase as any).from("circles").delete().eq("id", circle.id);
      return { data: null, error: memberError.message };
    }

    revalidatePath("/dashboard/communities");
    return { data: { slug: circle.slug }, error: null };
  } catch (err: any) {
    return { data: null, error: err?.message || "Failed to create circle." };
  }
}

export async function joinCircleAction(circleId: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { error } = await (supabase as any)
      .from("circle_members")
      .insert({
        circle_id: circleId,
        profile_id: user.id,
        role: "member"
      });

    if (error) return { data: null, error: error.message };

    revalidatePath("/dashboard/communities");
    return { data: null, error: null };
  } catch (err: any) {
    return { data: null, error: err?.message || "Failed to join circle." };
  }
}

export async function leaveCircleAction(circleId: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { error } = await (supabase as any)
      .from("circle_members")
      .delete()
      .eq("circle_id", circleId)
      .eq("profile_id", user.id);

    if (error) return { data: null, error: error.message };

    revalidatePath("/dashboard/communities");
    return { data: null, error: null };
  } catch (err: any) {
    return { data: null, error: err?.message || "Failed to leave circle." };
  }
}
