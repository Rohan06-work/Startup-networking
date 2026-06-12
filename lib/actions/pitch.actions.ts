"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateOpenAIJson, hasOpenAIKey, stripJsonFence } from "@/lib/ai/openai";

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
  const prompt = `
    You are an elite VC partner and startup incubator head. Critique this startup pitch:
    Startup Name: ${ideaName}
    Tagline: ${tagline}
    Industry: ${industry}
    Description: ${description}

    Return your critique strictly as a valid JSON object in this format:
    {
      "viability_score": 80,
      "pmf_score": 75,
      "feedback": {
        "strengths": ["strength 1", "strength 2", "strength 3"],
        "weaknesses": ["risk 1", "risk 2", "risk 3"],
        "suggestions": ["next step 1", "next step 2", "next step 3"],
        "tech_stack": ["tech 1", "tech 2", "tech 3"],
        "investor_profile": "Pre-seed angel investors focused on specific niche...",
        "roadmap_12m": ["Month 1-3: Milestone 1", "Month 4-6: Milestone 2", "Month 7-12: Milestone 3"]
      }
    }
  `;

  if (hasOpenAIKey()) {
    try {
      return await generateOpenAIJson(prompt, "You are a precise startup pitch analyst.", {
        tier: "balanced",
        maxOutputTokens: 900,
      });
    } catch (error) {
      console.error("OpenAI validation error:", error);
      throw new Error("AI analysis engine failed. Please try again later.");
    }
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // Graceful fallback for local offline testing
    console.warn("⚠️ GEMINI_API_KEY is missing. Using rich mock validation payload.");
    const mockViability = Math.floor(Math.random() * 16) + 75; // 75-90
    const mockPmf = Math.floor(Math.random() * 16) + 70; // 70-85
    return {
      viability_score: mockViability,
      pmf_score: mockPmf,
      feedback: {
        strengths: [
          `Clear value proposition in ${industry || "the target sector"}`,
          "Solves a high-friction pain point described in the pitch",
          "Low barrier to entry for initial validation"
        ],
        weaknesses: [
          "Potential high competition from existing incumbents",
          "Customer acquisition strategy requires deeper definition",
          "Tech implementation scaling risks"
        ],
        suggestions: [
          "Build a simple low-code landing page to capture email leads",
          "Conduct 10 qualitative interviews with target customer persona",
          "Formulate a clear pricing hypothesis and run ad-campaign tests"
        ],
        tech_stack: ["Next.js (React)", "TypeScript", "Tailwind CSS", "Supabase", "Gemini API"],
        investor_profile: "Pre-seed angel syndicates specializing in developer tools and high-margin SaaS.",
        roadmap_12m: [
          "Month 1-3: Launch core MVP and secure 10 pilot design partners.",
          "Month 4-6: Refine product based on usage analytics and build out integration ecosystem.",
          "Month 7-12: Target $10k MRR and initiate formal Seed round fundraising."
        ]
      }
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();
    const cleanText = stripJsonFence(text);
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Gemini AI validation error:", error);
    throw new Error("AI analysis engine failed. Please try again later.");
  }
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
