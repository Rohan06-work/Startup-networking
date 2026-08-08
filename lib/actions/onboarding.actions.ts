"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { profileRepository, startupRepository } from "@/src/config/dependencies";
import { progressiveOnboardingSchema } from "@/lib/validations/schemas";
import { regenerateMatchesForUser } from "./growth.actions";
import { z } from "zod";
import { recordProductEvent } from "@/lib/actions/analytics.actions";
import { saveProfileContactMethods } from "@/lib/profile/contact-methods";

const onboardingProgressSchema = z.object({
  role: z.enum(["founder", "investor", "candidate"]),
  onboarding_goal: z.string().trim().min(1).max(60),
  startup_stage: z.string().trim().max(30).optional(),
  onboarding_step: z.coerce.number().int().min(1).max(3),
});

export async function saveOnboardingProgress(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: "Not authenticated" };

  const parsed = onboardingProgressSchema.safeParse({
    role: formData.get("role"),
    onboarding_goal: formData.get("goal"),
    startup_stage: formData.get("startup_stage"),
    onboarding_step: formData.get("onboarding_step"),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();
  const { error } = await (supabase as any)
    .from("profiles")
    .update({
      role: parsed.data.role,
      onboarding_goal: parsed.data.onboarding_goal,
      onboarding_step: parsed.data.onboarding_step,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) return { error: "Unable to save onboarding progress" };
  return { success: true };
}

export async function completeOnboarding(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Not authenticated" };
  }

  const raw = {
    role: formData.get("role"),
    bio: formData.get("bio"),
    location: formData.get("location"),
    linkedin_url: formData.get("linkedin_url"),
    twitter_handle: formData.get("twitter_handle"),
    startup_name: formData.get("startup_name"),
    startup_tagline: formData.get("startup_tagline"),
    startup_industry: formData.get("startup_industry"),
    open_to_connect: formData.get("open_to_connect"),
    onboarding_goal: formData.get("goal"),
    startup_stage: formData.get("startup_stage"),
  };

  const parsed = progressiveOnboardingSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const data = parsed.data;

  // 1. Update Profile
  const profileUpdate = {
    role: data.role,
    bio: data.bio || null,
    location: data.location || null,
    open_to_connect: data.open_to_connect === "true",
    onboarding_goal: data.onboarding_goal,
    onboarding_step: 4,
    onboarding_completed_at: new Date().toISOString(),
  };

  await profileRepository.updateProfile(user.id, profileUpdate);
  await saveProfileContactMethods((await createClient()) as any, user.id, {
    linkedin: data.linkedin_url,
    twitter: data.twitter_handle,
  });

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
  if (data.role === "founder" && data.startup_name) {
    try {
      await startupRepository.createStartup(user.id, {
        name: data.startup_name,
        tagline: data.startup_tagline || "",
        industry: data.startup_industry || "",
        stage: data.startup_stage || "idea",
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
  await recordProductEvent(user.id, "onboarding_completed", {
    role: data.role,
    goal: data.onboarding_goal,
    optional_fields_completed: [
      Boolean(data.bio),
      Boolean(data.location),
      Boolean(data.linkedin_url),
      tags.length > 0,
    ].filter(Boolean).length,
  });
  return { success: true };
}

export async function savePersonalitySurvey(survey: {
  q1: "A" | "B";
  q2: "A" | "B";
  q3: "A" | "B";
  q4: "A" | "B";
  q5: "A" | "B";
  q6: "A" | "B";
}) {
  const user = await getCurrentUser();
  if (!user) return { error: "Not authenticated" };

  // Calculate scores (start from baseline 0.5)
  let risk = 0.5;
  let pace = 0.5;
  let comm = 0.5;

  if (survey.q1 === "A") { pace += 0.25; risk += 0.1; } else { pace -= 0.25; risk -= 0.1; }
  if (survey.q2 === "A") { comm += 0.25; } else { comm -= 0.25; }
  if (survey.q3 === "B") { risk += 0.25; pace += 0.1; } else { risk -= 0.2; }
  if (survey.q4 === "A") { pace += 0.25; } else { pace -= 0.25; }
  if (survey.q5 === "A") { risk += 0.2; } else { risk -= 0.2; }
  if (survey.q6 === "A") { comm += 0.25; } else { comm -= 0.25; }

  // Clamp values between 0 and 1
  risk = Math.max(0, Math.min(1, risk));
  pace = Math.max(0, Math.min(1, pace));
  comm = Math.max(0, Math.min(1, comm));

  let type = "Methodical Systems Engineer";
  if (pace >= 0.5 && risk >= 0.5) {
    type = "Visionary Speedrun Operator";
  } else if (pace < 0.5 && risk >= 0.5) {
    type = "Strategic Venture Architect";
  } else if (pace >= 0.5 && risk < 0.5) {
    type = "Pragmatic Bootstrapping Builder";
  }

  const supabase = await createAdminClient();
  const { error } = await (supabase as any)
    .from("profiles")
    .update({
      personality_survey: survey,
      personality_type: type,
      personality_scores: {
        risk_tolerance: parseFloat(risk.toFixed(2)),
        execution_pace: parseFloat(pace.toFixed(2)),
        communication_style: parseFloat(comm.toFixed(2))
      },
      updated_at: new Date().toISOString()
    })
    .eq("id", user.id);

  if (error) {
    return { error: "Failed to save survey results: " + error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/search");
  return { success: true, type };
}
