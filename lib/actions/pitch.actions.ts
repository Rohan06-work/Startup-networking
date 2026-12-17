"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { analyzePitchLocally, polishPitchDescription } from "@/lib/ai/local-pitch-coach";

export async function polishPitchAction(formData: FormData): Promise<{ data: string | null; error: string | null }> {
  const ideaName = (formData.get("idea_name") as string) || "Startup";
  const tagline = (formData.get("tagline") as string) || "";
  const industry = (formData.get("industry") as string) || "AI & SaaS";
  const description = (formData.get("description") as string) || "";

  if (!description && !tagline) {
    return { data: null, error: "Please provide an idea name or brief description to polish." };
  }

  const polished = polishPitchDescription({
    ideaName,
    tagline,
    industry,
    description: description || tagline,
  });

  return { data: polished, error: null };
}

export async function getPitchValidations() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data, error } = await (supabase as any)
      .from("pitch_validations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
}

async function callAiValidation(
  ideaName: string,
  tagline: string,
  industry: string,
  description: string
) {
  return analyzePitchLocally({ ideaName, tagline, industry, description });
}

export async function validateAndMatchPitch(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const ideaName = formData.get("idea_name") as string;
  const tagline = formData.get("tagline") as string || "";
  const description = formData.get("description") as string;
  const industry = formData.get("industry") as string || "Tech";

  if (!ideaName || !description) {
    return { data: null, error: "Idea name and description are required." };
  }

  // Enforce Builder billing tier limits (3 validations max)
  const { data: profile } = await supabase
    .from("profiles")
    .select("billing_tier")
    .eq("id", user.id)
    .single();

  const billingTier = (profile as any)?.billing_tier || "builder";
  if (billingTier === "builder") {
    const { count, error: countError } = await (supabase as any)
      .from("pitch_validations")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", user.id);

    if (countError) {
      console.error("Failed to check pitch validation limit:", countError);
    } else if (count !== null && count >= 3) {
      return { 
        data: null, 
        error: "LIMIT_REACHED: Pitch validation limit (3) reached for Builder tier. Please upgrade to unlock unlimited validations!" 
      };
    }
  }

  try {
    // 1. Run AI analysis
    const aiResult = await callAiValidation(ideaName, tagline, industry, description);

    // 2. Save validation history to DB
    const { data: newValidation, error: dbError } = await (supabase as any)
      .from("pitch_validations")
      .insert({
        profile_id: user.id,
        idea_name: ideaName,
        tagline: tagline || null,
        description: description,
        industry: industry || null,
        viability_score: aiResult.viability_score,
        pmf_score: aiResult.pmf_score,
        feedback: aiResult.feedback
      })
      .select()
      .single();

    if (dbError) throw dbError;

    // 3. Fetch matched team members
    const { data: profiles } = await (supabase as any)
      .from("profiles")
      .select("id, full_name, role, bio, location, avatar_url")
      .eq("open_to_connect", true)
      .neq("id", user.id)
      .limit(20);

    const descLower = description.toLowerCase();
    const indLower = industry.toLowerCase();
    const keywords = [indLower, ...descLower.split(/\s+/).filter(w => w.length > 4)];

    const matchedTeam = (profiles || [])
      .map((p: any) => {
        let score = 55;
        const bio = (p.bio || "").toLowerCase();
        
        keywords.forEach(word => {
          if (bio.includes(word)) score += 8;
        });

        if (p.role === "candidate") score += 12; // Boost developers/candidates

        return {
          ...p,
          matchScore: Math.min(97, score)
        };
      })
      .sort((a: any, b: any) => b.matchScore - a.matchScore)
      .slice(0, 3);

    revalidatePath("/dashboard/pitch-validator");

    return {
      data: {
        validation: newValidation,
        teamMatches: matchedTeam
      },
      error: null
    };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
}

export async function deletePitchValidation(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  try {
    const { error } = await (supabase as any)
      .from("pitch_validations")
      .delete()
      .eq("id", id)
      .eq("profile_id", user.id);

    if (error) throw error;

    revalidatePath("/dashboard/pitch-validator");
    return { success: true, error: null };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
