"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/app.types";

const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  quote: z
    .string()
    .trim()
    .min(12, "Please write at least 12 characters about your experience.")
    .max(600, "Keep your review under 600 characters."),
  metricLabel: z.string().trim().max(80).optional().or(z.literal("")),
  companyName: z.string().trim().max(80).optional().or(z.literal("")),
});

export async function submitPlatformReview(
  input: z.infer<typeof reviewSchema>,
): Promise<ActionResult<{ id: string }>> {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return {
      data: null,
      error: parsed.error.issues[0]?.message || "Invalid review input",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      data: null,
      error: "Please sign in with a registered account to submit a review.",
    };
  }

  const { data, error } = await (supabase as any)
    .from("platform_reviews")
    .upsert(
      {
        profile_id: user.id,
        rating: parsed.data.rating,
        quote: parsed.data.quote,
        metric_label: parsed.data.metricLabel || null,
        company_name: parsed.data.companyName || null,
        is_published: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "profile_id" },
    )
    .select("id")
    .single();

  if (error || !data) {
    const rawMsg = error?.message || "";
    const isMissingTable =
      rawMsg.includes("platform_reviews") || error?.code === "PGRST205" || error?.code === "42P01";
    return {
      data: null,
      error: isMissingTable
        ? "Reviews table is pending database migration (run supabase/migrations/20261216000000_platform_reviews.sql in Supabase SQL Editor)."
        : rawMsg || "Unable to save review right now.",
    };
  }

  revalidatePath("/");
  return { data: { id: data.id }, error: null };
}
