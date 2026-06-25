"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "./auth.actions";
import type { ActionResult } from "@/types/app.types";
import { z } from "zod";

const launchInputSchema = z.object({
  startup_id: z.string().uuid(),
  title: z.string().min(3).max(120),
  tagline: z.string().min(5).max(180),
  description: z.string().max(1000).optional(),
  thumbnail_url: z.string().url().optional().or(z.literal("")),
  product_url: z.string().url().optional().or(z.literal("")),
});

export async function toggleLaunchVote(launchId: string): Promise<ActionResult<{ voted: boolean; votes_count: number }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const supabase = await createClient();

  try {
    const { data: existing } = await supabase
      .from("launch_votes")
      .select("profile_id")
      .eq("launch_id", launchId)
      .eq("profile_id", user.id)
      .maybeSingle();

    if (existing) {
      const { error: deleteError } = await supabase
        .from("launch_votes")
        .delete()
        .eq("launch_id", launchId)
        .eq("profile_id", user.id);

      if (deleteError) throw deleteError;

      const { data: updatedLaunch } = await supabase
        .from("launches")
        .select("votes_count")
        .eq("id", launchId)
        .single();

      revalidatePath("/dashboard/launches");
      return { data: { voted: false, votes_count: (updatedLaunch as any)?.votes_count ?? 0 }, error: null };
    } else {
      const { error: insertError } = await supabase
        .from("launch_votes")
        .insert({
          launch_id: launchId,
          profile_id: user.id,
        } as any);

      if (insertError) throw insertError;

      const { data: updatedLaunch } = await supabase
        .from("launches")
        .select("votes_count")
        .eq("id", launchId)
        .single();

      revalidatePath("/dashboard/launches");
      return { data: { voted: true, votes_count: (updatedLaunch as any)?.votes_count ?? 0 }, error: null };
    }
  } catch (err: any) {
    console.error("Failed to toggle launch vote:", err);
    return { data: null, error: err.message || "Failed to submit vote" };
  }
}

export async function createLaunch(formData: FormData): Promise<ActionResult<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const raw = {
    startup_id: formData.get("startup_id") as string,
    title: formData.get("title") as string,
    tagline: formData.get("tagline") as string,
    description: formData.get("description") as string || "",
    thumbnail_url: formData.get("thumbnail_url") as string || "",
    product_url: formData.get("product_url") as string || "",
  };

  const parsed = launchInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();

  try {
    const { data: startupMember } = await supabase
      .from("startup_members")
      .select("role")
      .eq("startup_id", parsed.data.startup_id)
      .eq("profile_id", user.id)
      .single();

    if (!startupMember) {
      return { data: null, error: "Not authorized to launch this startup" };
    }

    const { data: newLaunch, error: insertError } = await supabase
      .from("launches")
      .insert({
        startup_id: parsed.data.startup_id,
        founder_id: user.id,
        title: parsed.data.title,
        tagline: parsed.data.tagline,
        description: parsed.data.description || null,
        thumbnail_url: parsed.data.thumbnail_url || null,
        product_url: parsed.data.product_url || null,
        launch_date: new Date().toISOString().split("T")[0],
        milestones_logs: [],
        clicks_count: 0,
      } as any)
      .select("id")
      .single();

    if (insertError) throw insertError;

    await supabase.from("milestones").insert({
      startup_id: parsed.data.startup_id,
      title: `Launched ${parsed.data.title} on StartupSync`,
      description: parsed.data.tagline,
      type: "launch",
      achieved_at: new Date().toISOString().split("T")[0],
    } as any);

    const { data: scoreRow } = await supabase
      .from("founder_scores")
      .select("launches_count")
      .eq("profile_id", user.id)
      .maybeSingle();

    if (scoreRow) {
      await supabase
        .from("founder_scores")
        .update({ launches_count: ((scoreRow as any).launches_count || 0) + 1 })
        .eq("profile_id", user.id);
    }

    revalidatePath("/dashboard/launches");
    return { data: { id: (newLaunch as any).id }, error: null };
  } catch (err: any) {
    console.error("Failed to create launch:", err);
    return { data: null, error: err.message || "Failed to create launch" };
  }
}

export async function updateLaunchMilestone(launchId: string, milestoneText: string): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const supabase = await createClient();

  try {
    const { data: launch } = await supabase
      .from("launches")
      .select("milestones_logs, founder_id")
      .eq("id", launchId)
      .single();

    if (!launch || (launch as any).founder_id !== user.id) {
      return { data: null, error: "Not authorized to update milestones" };
    }

    const currentLogs = (launch as any).milestones_logs || [];
    const newLog = {
      text: milestoneText,
      created_at: new Date().toISOString(),
    };

    const { error: updateError } = await supabase
      .from("launches")
      .update({
        milestones_logs: [...currentLogs, newLog],
      })
      .eq("id", launchId);

    if (updateError) throw updateError;

    revalidatePath("/dashboard/launches");
    return { data: { ok: true }, error: null };
  } catch (err: any) {
    console.error("Failed to update launch milestone:", err);
    return { data: null, error: err.message || "Failed to add milestone update" };
  }
}

export async function addLaunchComment(launchId: string, content: string): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  if (!content.trim()) return { data: null, error: "Comment cannot be empty" };

  const supabase = await createClient();

  try {
    const { error: insertError } = await supabase
      .from("launch_comments")
      .insert({
        launch_id: launchId,
        profile_id: user.id,
        content: content.trim(),
      } as any);

    if (insertError) throw insertError;

    revalidatePath("/dashboard/launches");
    return { data: { ok: true }, error: null };
  } catch (err: any) {
    console.error("Failed to add launch comment:", err);
    return { data: null, error: err.message || "Failed to post comment" };
  }
}

export async function registerLaunchClick(launchId: string): Promise<ActionResult<{ ok: true }>> {
  const supabase = await createClient();

  try {
    const { data: launch } = await supabase
      .from("launches")
      .select("clicks_count")
      .eq("id", launchId)
      .single();

    if (!launch) return { data: null, error: "Launch not found" };

    const { error: updateError } = await supabase
      .from("launches")
      .update({
        clicks_count: ((launch as any).clicks_count || 0) + 1,
      })
      .eq("id", launchId);

    if (updateError) throw updateError;

    revalidatePath("/dashboard/launches");
    return { data: { ok: true }, error: null };
  } catch (err: any) {
    console.error("Failed to register launch click:", err);
    return { data: null, error: err.message || "Failed to register click" };
  }
}
