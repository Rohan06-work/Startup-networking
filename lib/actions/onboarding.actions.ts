"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { profileRepository, startupRepository } from "@/src/config/dependencies";
import { profileSchema, startupSchema } from "@/lib/validations/schemas";
import { regenerateMatchesForUser } from "./growth.actions";
import { z } from "zod";

const onboardingSchema = z.object({
  bio: z.string().min(10, "Bio must be at least 10 characters").max(500),
  location: z.string().min(2, "Location is required").max(100),
  linkedin_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  twitter_handle: z.string().max(50).optional(),
  
  // Role-specific fields
  startup_name: z.string().max(80).optional(),
  startup_tagline: z.string().max(120).optional(),
  startup_industry: z.string().max(60).optional(),
  
  open_to_connect: z.enum(["true", "false"]).optional(),
  onboarding_goal: z.string().optional(),
});

export async function completeOnboarding(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Not authenticated" };
  }

  const raw = {
    bio: formData.get("bio"),
    location: formData.get("location"),
    linkedin_url: formData.get("linkedin_url"),
    twitter_handle: formData.get("twitter_handle"),
    startup_name: formData.get("startup_name"),
    startup_tagline: formData.get("startup_tagline"),
    startup_industry: formData.get("startup_industry"),
    open_to_connect: formData.get("open_to_connect"),
    onboarding_goal: formData.get("goal"),
  };

  const parsed = onboardingSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const data = parsed.data;

  // 1. Update Profile
  const profileUpdate = {
    bio: data.bio,
    location: data.location,
    linkedin_url: data.linkedin_url || null,
    twitter_handle: data.twitter_handle || null,
    open_to_connect: data.open_to_connect === "true",
    onboarding_goal: data.onboarding_goal || null,
  };

  await profileRepository.updateProfile(user.id, profileUpdate);

  // 2. Build Profile Stack Tags junctions
  const tagsRaw = formData.get("tags");
  let tags: string[] = [];
  if (tagsRaw) {
    try {
      tags = JSON.parse(tagsRaw as string);
    } catch (e) {
      console.error("Failed to parse tags during onboarding:", e);
    }
  }

  if (tags.length > 0) {
    const supabase = (await createClient()) as any;
    for (const tagName of tags) {
      const slug = tagName.toLowerCase().replace(/[^a-z0-9]/g, "-");
      let tagId: string | null = null;
      
      const { data: existingTag } = await supabase
        .from("tags")
        .select("id")
        .eq("name", tagName)
        .maybeSingle();
      
      if (existingTag) {
        tagId = existingTag.id;
      } else {
        const { data: newTag } = await supabase
          .from("tags")
          .insert({ name: tagName, slug })
          .select("id")
          .maybeSingle();
        if (newTag) {
          tagId = newTag.id;
        }
      }

      if (tagId) {
        const { data: existingJunction } = await supabase
          .from("profile_tags")
          .select("tag_id")
          .eq("profile_id", user.id)
          .eq("tag_id", tagId)
          .maybeSingle();
        
        if (!existingJunction) {
          await supabase
            .from("profile_tags")
            .insert({ profile_id: user.id, tag_id: tagId });
        }
      }
    }
  }

  // 3. Role-specific logic
  if (user.role === "founder" && data.startup_name) {
    try {
      await startupRepository.createStartup(user.id, {
        name: data.startup_name,
        tagline: data.startup_tagline || "",
        industry: data.startup_industry || "",
        is_published: false,
      });
    } catch (e: any) {
      console.error("Failed to create startup during onboarding:", e);
    }
  }

  // 4. Generate real Jaccard match recommendations for the user in real time
  try {
    await regenerateMatchesForUser(user.id);
  } catch (e) {
    console.error("Failed to generate matches during onboarding:", e);
  }

  revalidatePath("/", "layout");
  return { success: true };
}
