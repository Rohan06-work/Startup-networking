"use server";

import { createClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getEffectiveGeminiApiKey } from "@/lib/actions/key.actions";
import type { ActionResult } from "@/types/app.types";

interface ChatMessage {
  role: "vc" | "founder";
  content: string;
}

export async function initiatePitchSimulation(validationId: string): Promise<ActionResult<{ chat: ChatMessage[] }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data: validation } = await supabase
      .from("pitch_validations")
      .select("idea_name, tagline, description, industry, simulator_chat")
      .eq("id", validationId)
      .single();

    if (!validation) return { data: null, error: "Validation not found" };

    const chatHistory = (validation as any).simulator_chat as ChatMessage[] || [];
    if (chatHistory.length > 0) {
      return { data: { chat: chatHistory }, error: null };
    }

    // Generate opening question
    const prompt = `
      You are an elite VC partner listening to a pitch:
      Startup Name: ${validation.idea_name}
      Tagline: ${validation.tagline || ""}
      Industry: ${validation.industry || ""}
      Description: ${validation.description}

      Ask the founder one hard, incisive opening question about their business model, customer acquisition, or defensibility. Be tough but professional. Keep it under 3 sentences.
    `;

    const userGeminiKey = await getEffectiveGeminiApiKey(user.id);
    const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;

    let openingQuestion = `Hi, thanks for sharing ${validation.idea_name}. Who is your exact customer persona and how do you plan to acquire your first 50 users without paid advertising?`;

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        openingQuestion = result.response.text().trim();
      } catch (err) {
        console.error("Gemini opening question generation error:", err);
      }
    }

    const firstMsg: ChatMessage = { role: "vc", content: openingQuestion };
    const newChat = [firstMsg];

    const { error: updateError } = await supabase
      .from("pitch_validations")
      .update({ simulator_chat: newChat as any })
      .eq("id", validationId);

    if (updateError) throw updateError;

    return { data: { chat: newChat }, error: null };
  } catch (error: any) {
    console.error("Failed to initiate pitch simulation:", error);
    return { data: null, error: error.message || "Failed to start simulation" };
  }
}

export async function submitSimulatorAnswer(validationId: string, answer: string): Promise<ActionResult<{ chat: ChatMessage[] }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data: validation } = await supabase
      .from("pitch_validations")
      .select("idea_name, tagline, description, industry, simulator_chat, viability_score, pmf_score")
      .eq("id", validationId)
      .single();

    if (!validation) return { data: null, error: "Validation not found" };

    const chatHistory = (validation as any).simulator_chat as ChatMessage[] || [];
    const updatedChat: ChatMessage[] = [...chatHistory, { role: "founder", content: answer }];

    // Compile chat context
    const chatTranscript = updatedChat
      .map((msg) => `${msg.role === "vc" ? "VC Partner" : "Founder"}: ${msg.content}`)
      .join("\n");

    const prompt = `
      You are an elite VC partner conducting a pitch meeting.
      Startup Details:
      - Name: ${validation.idea_name}
      - Description: ${validation.description}
      - Viability Score: ${validation.viability_score}
      - PMF Score: ${validation.pmf_score}

      Meeting Transcript:
      ${chatTranscript}

      Requirements for your response:
      1. Critique the founder's last answer constructively but rigorously. Identify if they skipped answering or deflected a concern (maintain objection memory).
      2. If they deflected or did not resolve an earlier concern, politely bring them back to it: "Going back to my previous point about..."
      3. Ask ONE follow-up question.
      4. Keep your entire response under 4 sentences.
    `;

    const userGeminiKey = await getEffectiveGeminiApiKey(user.id);
    const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;

    let vcResponse = "Understood. That is a logical approach. However, what is your unfair distribution advantage that prevents competitors from copying you immediately?";

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        vcResponse = result.response.text().trim();
      } catch (err) {
        console.error("Gemini VC response generation error:", err);
      }
    }

    const finalChat: ChatMessage[] = [...updatedChat, { role: "vc", content: vcResponse }];

    const { error: updateError } = await supabase
      .from("pitch_validations")
      .update({ simulator_chat: finalChat as any })
      .eq("id", validationId);

    if (updateError) throw updateError;

    return { data: { chat: finalChat }, error: null };
  } catch (error: any) {
    console.error("Failed to submit simulator answer:", error);
    return { data: null, error: error.message || "Failed to process response" };
  }
}

export interface CompetitorCoordinate {
  name: string;
  x: number; // 0 to 100 (e.g. low to high price)
  y: number; // 0 to 100 (e.g. low to high performance / customizability)
  description: string;
}

export async function generateMarketMap(validationId: string): Promise<ActionResult<{ competitors: CompetitorCoordinate[] }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data: validation } = await supabase
      .from("pitch_validations")
      .select("idea_name, tagline, description, industry")
      .eq("id", validationId)
      .single();

    if (!validation) return { data: null, error: "Validation not found" };

    const prompt = `
      You are an expert market analyst.
      Analyze this startup concept:
      Startup Name: ${validation.idea_name}
      Tagline: ${validation.tagline || ""}
      Industry: ${validation.industry || ""}
      Description: ${validation.description}

      Identify 3 direct or indirect competitors. Map them plus the user's startup onto a 2D market landscape coordinate system (0 to 100 scale).
      The X axis is "Price/Accessibility" (0 = Expensive/Enterprise, 100 = Free/Self-Serve).
      The Y axis is "Feature Richness/Power" (0 = Simple/Niche, 100 = Advanced/All-in-One).

      Return your output strictly as a JSON array matching this format (no markdown blocks, no text):
      [
        { "name": "Competitor 1 Name", "x": 30, "y": 70, "description": "Short competitor description." },
        { "name": "${validation.idea_name}", "x": 80, "y": 90, "description": "Your product: competitive positioning statement." }
      ]
    `;

    const userGeminiKey = await getEffectiveGeminiApiKey(user.id);
    const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;

    let competitors: CompetitorCoordinate[] = [
      { name: "Legacy Inc.", x: 20, y: 80, description: "Established enterprise vendor. Expensive and heavy setup." },
      { name: "SaaS Lite", x: 75, y: 35, description: "Budget-friendly starter tool. Lacks advanced integrations." },
      { name: validation.idea_name, x: 80, y: 70, description: "Your startup: democratizing advanced capabilities in this sector." }
    ];

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: "gemini-1.5-flash",
          generationConfig: { responseMimeType: "application/json" }
        });
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
        competitors = JSON.parse(cleaned);
      } catch (err) {
        console.error("Gemini market map generation error:", err);
      }
    }

    return { data: { competitors }, error: null };
  } catch (error: any) {
    console.error("Failed to generate market map:", error);
    return { data: null, error: error.message || "Failed to generate market map" };
  }
}
