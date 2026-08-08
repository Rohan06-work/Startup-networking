"use server";

import { createClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getEffectiveGeminiApiKey } from "@/lib/actions/key.actions";
import type { ActionResult } from "@/types/app.types";
import { SYNDICATE_MEMBERS } from "@/lib/data/pitch-simulator.data";

// Re-export types only (not the const) so consumers can import types from here
export type { ChatMessage, SyndicateMember, CompetitorCoordinate } from "@/lib/data/pitch-simulator.data";

/**
 * Initiates an AI VC Pitch Simulation for a validated pitch idea.
 * Uses Google Generative AI (Gemini) to generate tough, incisive opening questions from an AI VC Syndicate.
 *
 * @param validationId - The ID of the pitch validation entry in `pitch_validations`
 * @returns An ActionResult containing the initial syndicate chat message history
 */
export async function initiatePitchSimulation(validationId: string): Promise<ActionResult<{ chat: import("@/lib/data/pitch-simulator.data").ChatMessage[] }>> {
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

    type ChatMessage = import("@/lib/data/pitch-simulator.data").ChatMessage;
    const chatHistory = (validation as any).simulator_chat as ChatMessage[] || [];
    if (chatHistory.length > 0) {
      return { data: { chat: chatHistory }, error: null };
    }

    // Generate opening question using the Syndicate GP Elena Rostova
    const prompt = `
      You are Elena Rostova (General Partner), a member of an elite AI VC Investor Syndicate.
      You are listening to a pitch:
      Startup Name: ${validation.idea_name}
      Tagline: ${validation.tagline || ""}
      Industry: ${validation.industry || ""}
      Description: ${validation.description}

      Ask the founder one hard, incisive opening question tailored to your focus: PMF, customer persona, and acquisition channels. Be tough but professional. Keep it under 3 sentences.
      Return your response in strict JSON format:
      {
        "agentId": "gp_elena",
        "question": "The opening question text..."
      }
    `;

    const userGeminiKey = await getEffectiveGeminiApiKey(user.id);
    const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;

    let agentId = "gp_elena";
    let openingQuestion = `Hi, thanks for sharing ${validation.idea_name}. Who is your exact customer persona and how do you plan to acquire your first 50 users without paid advertising?`;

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
        const parsed = JSON.parse(cleaned);
        if (parsed.agentId) agentId = parsed.agentId;
        if (parsed.question) openingQuestion = parsed.question;
      } catch (err) {
        console.error("Gemini opening question generation error:", err);
      }
    }

    const activeAgent = SYNDICATE_MEMBERS.find(m => m.id === agentId) || SYNDICATE_MEMBERS[0];
    const firstMsg: ChatMessage = { 
      role: "vc", 
      content: openingQuestion,
      agentId: activeAgent.id,
      agentName: activeAgent.name,
      agentAvatar: activeAgent.avatar,
      agentRole: activeAgent.role,
      sentiment: "skeptical"
    };
    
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

export async function submitSimulatorAnswer(validationId: string, answer: string): Promise<ActionResult<{ chat: import("@/lib/data/pitch-simulator.data").ChatMessage[] }>> {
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

    type ChatMessage = import("@/lib/data/pitch-simulator.data").ChatMessage;
    const chatHistory = (validation as any).simulator_chat as ChatMessage[] || [];
    
    // Create new message for the founder
    const updatedChat: ChatMessage[] = [...chatHistory, { role: "founder", content: answer }];

    // Compile chat transcript for the AI syndicate
    const chatTranscript = updatedChat
      .map((msg) => `${msg.role === "vc" ? `${msg.agentName} (${msg.agentRole})` : "Founder"}: ${msg.content}`)
      .join("\n");

    const lastVcMsg = chatHistory.findLast(msg => msg.role === "vc");
    const lastAgentName = lastVcMsg?.agentName || "Elena Rostova";
    const lastAgentId = lastVcMsg?.agentId || "gp_elena";

    const prompt = `
      You are a panel of 5 specialized VC partner agents conducting a pitch meeting.
      Startup Details:
      - Name: ${validation.idea_name}
      - Description: ${validation.description}

      The Syndicate Members are:
      1. gp_elena (Elena Rostova - General Partner): Focuses on Product-Market Fit, customer acquisition, and market size.
      2. finance_marcus (Marcus Sterling - Managing Director): Focuses on capital efficiency, margins, pricing models, and cash runway.
      3. tech_evelyn (Dr. Evelyn Thorne - Technical Partner): Focuses on technical defensibility, unique IP, database architecture, and performance.
      4. gtm_jared (Jared Vance - GTM Growth Partner): Focuses on distribution, sales cycles, customer acquisition costs, and marketing hooks.
      5. critic_silas (Silas Vance - Skeptical Investor): Focuses on competitor threat, execution traps, and business model flaws.

      Meeting Transcript:
      ${chatTranscript}

      Your task is to:
      1. Grade the founder's last answer from the perspective of ${lastAgentName} (agentId: ${lastAgentId}). Return their updated sentiment towards the pitch: "bullish" (satisfactory/metrics-based), "skeptical" (average/vague), or "bearish" (deflected/poor response).
      2. Determine the next Syndicate Member to ask a question. They can interject dynamically based on the conversation flow (e.g. tech questions trigger Evelyn, distribution questions trigger Jared).
      3. Generate the response for the selected next Syndicate Member. They must address the founder, critique their answer, and ask ONE hard follow-up question. Maintain objection memory. Keep the response under 4 sentences.

      Return your response in strict JSON format:
      {
        "previousAgentSentiment": "bullish" | "skeptical" | "bearish",
        "nextAgentId": "gp_elena" | "finance_marcus" | "tech_evelyn" | "gtm_jared" | "critic_silas",
        "response": "Critique and next question here...",
        "nextAgentSentiment": "bullish" | "skeptical" | "bearish"
      }
    `;

    const userGeminiKey = await getEffectiveGeminiApiKey(user.id);
    const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;

    let previousAgentSentiment: "bullish" | "skeptical" | "bearish" = "skeptical";
    let nextAgentId = "finance_marcus";
    let vcResponse = "Understood. That is a logical approach. However, what is your unfair distribution advantage that prevents competitors from copying you immediately?";
    let nextAgentSentiment: "bullish" | "skeptical" | "bearish" = "skeptical";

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
        const parsed = JSON.parse(cleaned);
        
        if (parsed.previousAgentSentiment) previousAgentSentiment = parsed.previousAgentSentiment;
        if (parsed.nextAgentId) nextAgentId = parsed.nextAgentId;
        if (parsed.response) vcResponse = parsed.response;
        if (parsed.nextAgentSentiment) nextAgentSentiment = parsed.nextAgentSentiment;
      } catch (err) {
        console.error("Gemini VC response generation error:", err);
      }
    }

    // Update the sentiment of the last VC message in the local array
    const lastVcIndex = updatedChat.findLastIndex(msg => msg.role === "vc");
    if (lastVcIndex !== -1) {
      updatedChat[lastVcIndex] = {
        ...updatedChat[lastVcIndex],
        sentiment: previousAgentSentiment
      };
    }

    // Append the next VC message
    const activeAgent = SYNDICATE_MEMBERS.find(m => m.id === nextAgentId) || SYNDICATE_MEMBERS[1];
    const finalChat: ChatMessage[] = [
      ...updatedChat,
      {
        role: "vc",
        content: vcResponse,
        agentId: activeAgent.id,
        agentName: activeAgent.name,
        agentAvatar: activeAgent.avatar,
        agentRole: activeAgent.role,
        sentiment: nextAgentSentiment
      }
    ];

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

export async function generateMarketMap(validationId: string): Promise<ActionResult<{ competitors: import("@/lib/data/pitch-simulator.data").CompetitorCoordinate[] }>> {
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

    type CompetitorCoordinate = import("@/lib/data/pitch-simulator.data").CompetitorCoordinate;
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
