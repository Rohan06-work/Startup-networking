"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getEffectiveGeminiApiKey } from "@/lib/actions/key.actions";
import type { ActionResult } from "@/types/app.types";

export async function updatePipelineStage(
  pipelineId: string,
  stage: 'shortlisted' | 'outreach_sent' | 'interviewing' | 'rejected' | 'hired'
): Promise<ActionResult<{ ok: true }>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const { error } = await (supabase as any)
      .from("candidate_pipeline")
      .update({ stage, updated_at: new Date().toISOString() })
      .eq("id", pipelineId);

    if (error) throw error;

    revalidatePath("/dashboard/recruiting");
    return { data: { ok: true }, error: null };
  } catch (error: any) {
    console.error("updatePipelineStage error:", error);
    return { data: null, error: error.message };
  }
}

export async function getAiOutreachDraft(pipelineId: string): Promise<ActionResult<{ draft: string }>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    // Fetch pipeline details including startup, job and candidate
    const { data: row, error: fetchError } = await (supabase as any)
      .from("candidate_pipeline")
      .select(`
        *,
        startup:startups(*),
        job:jobs(*),
        candidate:profiles(*)
      `)
      .eq("id", pipelineId)
      .single();

    if (fetchError || !row) {
      throw new Error(fetchError?.message || "Pipeline row not found");
    }

    const startupName = row.startup?.name || "our startup";
    const jobTitle = row.job?.title || "Founding Engineer";
    const jobDescription = row.job?.description || "";
    const candidateName = row.candidate?.full_name || "there";
    const candidateRole = row.candidate?.role || "Developer";
    const candidateBio = row.candidate?.bio || "";
    const candidateAvailability = row.candidate?.availability_mode || [];

    const prompt = `
      You are an elite startup founder recruiting talent for your venture.
      Startup Name: ${startupName}
      Job Title: ${jobTitle}
      Job Description: ${jobDescription}

      Candidate Details:
      - Name: ${candidateName}
      - Background Role: ${candidateRole}
      - Bio: ${candidateBio}
      - Availability: ${candidateAvailability.join(", ") || "Active"}

      Write a highly compelling, personalized outreach message (under 120 words) to invite them to chat about joining your startup. Mention how their specific background aligns with the ${jobTitle} role at ${startupName}. Keep it warm, developer-friendly, and execution-focused. Do not use generic placeholders.
    `;

    // Resolve key
    const geminiApiKey = await getEffectiveGeminiApiKey(user.id);
    const apiKey = geminiApiKey || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Local Heuristic Outreach Pitch
      const cleanName = candidateName.split(" ")[0];
      const availabilityPhrase = candidateAvailability.length > 0 
        ? `I saw you're open to ${candidateAvailability.slice(0, 2).join(" / ")} roles`
        : `I saw your active profile on StartupSync`;

      const heuristicDraft = `Hi ${cleanName},

I'm the founder of ${startupName}, and I came across your profile on StartupSync. I was really impressed by your background as a ${candidateRole} and your focus on build momentum.

We are currently expanding the team and hiring for a ${jobTitle}. Given your experience (${availabilityPhrase}), I think you'd be a fantastic fit to help us build out our product architecture. 

I'd love to hop on a quick 10-minute call to tell you more about our vision for ${startupName} and see if there is alignment. Let me know if you're open to it!

Best,
Founder @ ${startupName}`;

      return { data: { draft: heuristicDraft }, error: null };
    }

    // Call Gemini
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const draft = result.response.text().trim();

    return { data: { draft }, error: null };
  } catch (error: any) {
    console.error("getAiOutreachDraft error:", error);
    return { data: null, error: error.message };
  }
}

export async function shortlistCandidateAction(
  startupId: string,
  jobId: string | null,
  candidateId: string
): Promise<ActionResult<{ id: string }>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    // Verify user owns or is a member of the startup
    const { data: startup } = await supabase
      .from("startups")
      .select("owner_id")
      .eq("id", startupId)
      .single();

    if (!startup) {
      return { data: null, error: "Startup not found" };
    }

    const { data: membership } = await supabase
      .from("startup_members")
      .select("role")
      .eq("startup_id", startupId)
      .eq("profile_id", user.id)
      .maybeSingle();

    if (startup.owner_id !== user.id && !membership) {
      return { data: null, error: "Not authorized to manage this startup's pipeline" };
    }

    // Insert candidate into pipeline
    const { data, error } = await (supabase as any)
      .from("candidate_pipeline")
      .upsert(
        {
          startup_id: startupId,
          job_id: jobId || null,
          candidate_id: candidateId,
          stage: "shortlisted",
          match_score: 0.85, // Default baseline match score
        },
        { onConflict: "startup_id,candidate_id,job_id" }
      )
      .select("id")
      .single();

    if (error) throw error;

    revalidatePath("/dashboard/recruiting");
    return { data: { id: (data as any).id }, error: null };
  } catch (error: any) {
    console.error("shortlistCandidateAction error:", error);
    return { data: null, error: error.message };
  }
}

