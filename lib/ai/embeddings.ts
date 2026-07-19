import { GoogleGenerativeAI } from "@google/generative-ai";
import { getEffectiveGeminiApiKey } from "@/lib/actions/key.actions";
import { createClient } from "@/lib/supabase/server";

/**
 * Constructs a semantic text representation of a profile for vector embeddings.
 */
export function buildProfileTextRepresentation(data: {
  role?: string | null;
  bio?: string | null;
  city?: string | null;
  country?: string | null;
  industry?: string | null;
  current_stage?: string | null;
  skills?: string[] | null;
  looking_for?: string[] | null;
  previous_startups?: string[] | null;
}) {
  const parts: string[] = [];

  if (data.role) parts.push(`Role: ${data.role}`);
  if (data.city || data.country) {
    parts.push(`Location: ${[data.city, data.country].filter(Boolean).join(", ")}`);
  }
  if (data.industry) parts.push(`Industry: ${data.industry}`);
  if (data.current_stage) parts.push(`Current Stage: ${data.current_stage}`);
  if (data.skills && data.skills.length > 0) {
    parts.push(`Skills and Expertise: ${data.skills.join(", ")}`);
  }
  if (data.looking_for && data.looking_for.length > 0) {
    parts.push(`Looking for: ${data.looking_for.join(", ")}`);
  }
  if (data.previous_startups && data.previous_startups.length > 0) {
    parts.push(`Previous startups / experience: ${data.previous_startups.join(", ")}`);
  }
  if (data.bio) parts.push(`Biography: ${data.bio}`);

  return parts.join(". ");
}

/**
 * Generates and updates vector embedding for a profile.
 */
export async function updateProfileEmbedding(userId: string, profileData: any): Promise<void> {
  try {
    const apiKey = await getEffectiveGeminiApiKey(userId);
    if (!apiKey) {
      console.warn("No Gemini API key available. Skipping embedding generation.");
      return;
    }

    const textToEmbed = buildProfileTextRepresentation(profileData);
    if (!textToEmbed.trim()) return;

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
    const result = await model.embedContent(textToEmbed);
    
    if (!result.embedding || !result.embedding.values) {
      throw new Error("Failed to retrieve embedding values from Gemini API");
    }

    const embeddingVector = result.embedding.values;

    // Convert vector array to Postgres string representation: '[val1, val2, ...]'
    const vectorString = `[${embeddingVector.join(",")}]`;

    const supabase = await createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ embedding: vectorString as any })
      .eq("id", userId);

    if (error) {
      throw new Error(`Database error saving profile embedding: ${error.message}`);
    }

    console.log(`Successfully generated and saved embedding for user: ${userId}`);
  } catch (error) {
    console.error("updateProfileEmbedding: Failed to generate/update embedding:", error);
  }
}

/**
 * Generates vector embedding for a query string.
 */
export async function generateQueryEmbedding(userId: string, queryText: string): Promise<number[]> {
  const apiKey = await getEffectiveGeminiApiKey(userId);
  if (!apiKey) {
    throw new Error("No Gemini API key available for embedding generation.");
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
  const result = await model.embedContent(queryText);
  if (!result.embedding || !result.embedding.values) {
    throw new Error("Failed to retrieve embedding values from Gemini API");
  }
  return result.embedding.values;
}

