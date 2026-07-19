"use server";

import { createClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getEffectiveGeminiApiKey } from "@/lib/actions/key.actions";
import type { ActionResult } from "@/types/app.types";

export interface ChatMessage {
  role: "vc" | "founder";
  content: string;
  agentId?: string;
  agentName?: string;
  agentAvatar?: string;
  agentRole?: string;
  sentiment?: "bullish" | "skeptical" | "bearish";
}

export interface SyndicateMember {
  id: string;
  name: string;
  role: string;
  focus: string;
  avatar: string;
  tone: string;
  bgClass: string;
}

export const SYNDICATE_MEMBERS: SyndicateMember[] = [
  {
    id: "gp_elena",
    name: "Elena Rostova",
    role: "General Partner",
    focus: "PMF & Scaling",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
    tone: "Strategic, demanding, focuses on clear user acquisition channels and market size.",
    bgClass: "border-blue-500/25 bg-blue-500/10 text-blue-400"
  },
  {
    id: "finance_marcus",
    name: "Marcus Sterling",
    role: "Managing Director",
    focus: "Capital Efficiency",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80",
    tone: "Analytical, numbers-obsessed, tracks margins, runway, pricing model, and CAC/LTV.",
    bgClass: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
  },
  {
    id: "tech_evelyn",
    name: "Dr. Evelyn Thorne",
    role: "Technical Partner",
    focus: "Defensibility & Tech",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80",
    tone: "Academic, technically rigorous, questions database scaling, unique IP, and model dependencies.",
    bgClass: "border-purple-500/25 bg-purple-500/10 text-purple-400"
  },
  {
    id: "gtm_jared",
    name: "Jared Vance",
    role: "GTM Growth Partner",
    focus: "Distribution & Growth",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80",
    tone: "Energetic, sales-oriented, questions enterprise sales cycles, virality loops, and marketing.",
    bgClass: "border-pink-500/25 bg-pink-500/10 text-pink-400"
  },
  {
    id: "critic_silas",
    name: "Silas Vance",
    role: "Skeptical Investor",
    focus: "Risk & Blindspots",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
    tone: "Blunt, cynical, looks for fatal business model flaws, direct competitor threats, and execution traps.",
    bgClass: "border-amber-500/25 bg-amber-500/10 text-amber-400"
  }
];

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

export interface CompetitorCoordinate {
  name: string;
  x: number;
  y: number;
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
