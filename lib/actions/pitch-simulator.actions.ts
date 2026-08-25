"use server";

import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/app.types";
import { SYNDICATE_MEMBERS } from "@/lib/data/pitch-simulator.data";
import type { CoachingSession } from "@/lib/data/pitch-simulator.data";
import type { Json } from "@/types/database.types";
import {
  createLocalMarketMap,
  evaluateInvestorAnswer,
  getOpeningInvestorQuestion,
  getSyndicateMember,
  computeInvestmentLikelihood,
} from "@/lib/ai/local-pitch-coach";

// Re-export types only (not the const) so consumers can import types from here
export type { ChatMessage, SyndicateMember, CompetitorCoordinate } from "@/lib/data/pitch-simulator.data";

const DEFAULT_SESSION: CoachingSession = {
  round: 0,
  askedQuestionIds: [],
  unresolvedObjections: [],
  perAgentSentiment: {
    gp_elena: "skeptical",
    finance_marcus: "skeptical",
    tech_evelyn: "skeptical",
    gtm_jared: "skeptical",
    critic_silas: "skeptical",
  },
};

type ChatMessage = import("@/lib/data/pitch-simulator.data").ChatMessage;

function createDefaultSession(): CoachingSession {
  return {
    ...DEFAULT_SESSION,
    askedQuestionIds: [],
    unresolvedObjections: [],
    perAgentSentiment: { ...DEFAULT_SESSION.perAgentSentiment },
  };
}

function isRecord(value: unknown): value is { [key: string]: Json | undefined } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseChatHistory(value: Json | null): ChatMessage[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((message) => {
    if (!isRecord(message) || (message.role !== "vc" && message.role !== "founder") || typeof message.content !== "string") {
      return [];
    }

    return [{
      role: message.role,
      content: message.content,
      ...(typeof message.agentId === "string" ? { agentId: message.agentId } : {}),
      ...(typeof message.agentName === "string" ? { agentName: message.agentName } : {}),
      ...(typeof message.agentAvatar === "string" ? { agentAvatar: message.agentAvatar } : {}),
      ...(typeof message.agentRole === "string" ? { agentRole: message.agentRole } : {}),
      ...(message.sentiment === "bullish" || message.sentiment === "skeptical" || message.sentiment === "bearish" ? { sentiment: message.sentiment } : {}),
      ...(typeof message.coachingTip === "string" ? { coachingTip: message.coachingTip } : {}),
      ...(message.answerQuality === "excellent" || message.answerQuality === "good" || message.answerQuality === "weak" || message.answerQuality === "deflected" ? { answerQuality: message.answerQuality } : {}),
    }];
  });
}

function parseSession(value: Json | null): CoachingSession | null {
  if (!isRecord(value) || typeof value.round !== "number" || !Array.isArray(value.askedQuestionIds) || !Array.isArray(value.unresolvedObjections) || !isRecord(value.perAgentSentiment)) {
    return null;
  }

  const sentiment = value.perAgentSentiment;
  if (!Object.values(sentiment).every((entry) => entry === "bullish" || entry === "skeptical" || entry === "bearish")) {
    return null;
  }

  return {
    round: value.round,
    askedQuestionIds: value.askedQuestionIds.filter((id): id is string => typeof id === "string"),
    unresolvedObjections: value.unresolvedObjections.flatMap((objection) => {
      if (!isRecord(objection) || typeof objection.agentId !== "string" || typeof objection.objectionText !== "string" || typeof objection.raisedAtRound !== "number") return [];
      return [{ agentId: objection.agentId, objectionText: objection.objectionText, raisedAtRound: objection.raisedAtRound }];
    }),
    perAgentSentiment: sentiment as CoachingSession["perAgentSentiment"],
  };
}

function toJson(value: ChatMessage[] | CoachingSession): Json {
  return JSON.parse(JSON.stringify(value)) as Json;
}

function getValidationLoadError(error: { message: string }): string {
  if (error.message.includes("simulator_session")) {
    return "Pitch simulator database setup is incomplete. Apply the latest Supabase migration and try again.";
  }

  console.error("Failed to load pitch validation:", error);
  return "Unable to load this pitch validation. Please try again.";
}

/**
 * Initiates an AI VC Pitch Simulation for a validated pitch idea.
 * Uses the local coaching engine to generate a varied, context-specific
 * opening question from Elena Rostova (GP).
 */
export async function initiatePitchSimulation(
  validationId: string
): Promise<ActionResult<{ chat: import("@/lib/data/pitch-simulator.data").ChatMessage[]; session: CoachingSession; investmentLikelihood: number }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data: validation, error: validationError } = await supabase
      .from("pitch_validations")
      .select("idea_name, tagline, description, industry, simulator_chat, simulator_session")
      .eq("id", validationId)
      .eq("profile_id", user.id)
      .single();

    if (validationError) return { data: null, error: getValidationLoadError(validationError) };
    if (!validation) return { data: null, error: "Validation not found" };

    const chatHistory = parseChatHistory(validation.simulator_chat);
    const existingSession = parseSession(validation.simulator_session);

    // Return existing session if it has messages
    if (chatHistory.length > 0 && existingSession) {
      const investmentLikelihood = computeInvestmentLikelihood(existingSession.perAgentSentiment);
      return { data: { chat: chatHistory, session: existingSession, investmentLikelihood }, error: null };
    }

    // Generate a varied opening question from Elena
    const opening = getOpeningInvestorQuestion(
      {
        ideaName: validation.idea_name,
        tagline: validation.tagline,
        industry: validation.industry,
        description: validation.description,
      },
      SYNDICATE_MEMBERS
    );

    const activeAgent = getSyndicateMember(opening.agentId, SYNDICATE_MEMBERS);
    const firstMsg: ChatMessage = {
      role: "vc",
      content: opening.question,
      agentId: activeAgent.id,
      agentName: activeAgent.name,
      agentAvatar: activeAgent.avatar,
      agentRole: activeAgent.role,
      sentiment: "skeptical",
      coachingTip: "💡 Tip: Answer with specific evidence — customer names, metrics, or a recent conversation. Generalities signal unvalidated assumptions.",
    };

    const newChat: ChatMessage[] = [firstMsg];
    const initialSession: CoachingSession = {
      ...DEFAULT_SESSION,
      round: 1,
      askedQuestionIds: [opening.questionId],
    };

    const { error: updateError } = await supabase
      .from("pitch_validations")
      .update({
        simulator_chat: toJson(newChat),
        simulator_session: toJson(initialSession),
      })
      .eq("id", validationId)
      .eq("profile_id", user.id);

    if (updateError) throw updateError;

    return { data: { chat: newChat, session: initialSession, investmentLikelihood: 30 }, error: null };
  } catch (error: any) {
    console.error("Failed to initiate pitch simulation:", error);
    return { data: null, error: error.message || "Failed to start simulation" };
  }
}

/**
 * Processes a founder's answer, runs it through the rich agent brain,
 * and returns the updated chat history with the next VC response.
 */
export async function submitSimulatorAnswer(
  validationId: string,
  answer: string
): Promise<ActionResult<{ chat: import("@/lib/data/pitch-simulator.data").ChatMessage[]; session: CoachingSession; investmentLikelihood: number }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data: validation, error: validationError } = await supabase
      .from("pitch_validations")
      .select("idea_name, tagline, description, industry, simulator_chat, simulator_session, viability_score, pmf_score")
      .eq("id", validationId)
      .eq("profile_id", user.id)
      .single();

    if (validationError) return { data: null, error: getValidationLoadError(validationError) };
    if (!validation) return { data: null, error: "Validation not found" };

    const chatHistory = parseChatHistory(validation.simulator_chat);
    const session = parseSession(validation.simulator_session) ?? createDefaultSession();

    // Append founder's answer optimistically
    const updatedChat: ChatMessage[] = [...chatHistory, { role: "founder", content: answer }];

    // Collect all previous founder answers for contradiction detection
    const previousFounderAnswers = chatHistory.filter((m) => m.role === "founder").map((m) => m.content);

    // Determine which agent spoke last
    const lastVcMsg = chatHistory.findLast((msg) => msg.role === "vc");
    const lastAgentId = lastVcMsg?.agentId || "gp_elena";

    // Run the full evaluation engine
    const evalResult = evaluateInvestorAnswer(
      {
        ideaName: validation.idea_name,
        tagline: validation.tagline,
        industry: validation.industry,
        description: validation.description,
      },
      lastAgentId,
      answer,
      session,
      previousFounderAnswers,
      SYNDICATE_MEMBERS
    );

    const {
      previousAgentSentiment,
      answerQuality,
      nextAgentId,
      nextAgentSentiment,
      response: vcResponse,
      coachingTip,
      updatedSession,
      investmentLikelihood,
    } = evalResult;

    // Retroactively update the sentiment of the agent who just received the answer
    const lastVcIndex = updatedChat.findLastIndex((msg) => msg.role === "vc");
    if (lastVcIndex !== -1) {
      updatedChat[lastVcIndex] = {
        ...updatedChat[lastVcIndex],
        sentiment: previousAgentSentiment,
      };
    }

    // Also annotate the founder's answer with quality grade
    const founderIndex = updatedChat.findLastIndex((msg) => msg.role === "founder");
    if (founderIndex !== -1) {
      updatedChat[founderIndex] = {
        ...updatedChat[founderIndex],
        answerQuality,
      };
    }

    // Append the next VC's response
    const activeAgent = getSyndicateMember(nextAgentId, SYNDICATE_MEMBERS);
    const finalChat: ChatMessage[] = [
      ...updatedChat,
      {
        role: "vc",
        content: vcResponse,
        agentId: activeAgent.id,
        agentName: activeAgent.name,
        agentAvatar: activeAgent.avatar,
        agentRole: activeAgent.role,
        sentiment: nextAgentSentiment,
        coachingTip,
      },
    ];

    // Persist updated chat and session to DB
    const { error: updateError } = await supabase
      .from("pitch_validations")
      .update({
        simulator_chat: toJson(finalChat),
        simulator_session: toJson(updatedSession),
      })
      .eq("id", validationId)
      .eq("profile_id", user.id);

    if (updateError) throw updateError;

    return { data: { chat: finalChat, session: updatedSession, investmentLikelihood }, error: null };
  } catch (error: any) {
    console.error("Failed to submit simulator answer:", error);
    return { data: null, error: error.message || "Failed to process response" };
  }
}

/**
 * Resets the simulator chat and session for a fresh run on the same validation.
 */
export async function resetPitchSimulation(
  validationId: string
): Promise<ActionResult<{ success: boolean }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { error } = await supabase
      .from("pitch_validations")
      .update({ simulator_chat: [], simulator_session: null })
      .eq("id", validationId)
      .eq("profile_id", user.id);

    if (error) throw error;
    return { data: { success: true }, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
}

/**
 * Generates a market positioning map for the pitch.
 */
export async function generateMarketMap(
  validationId: string
): Promise<ActionResult<{ competitors: import("@/lib/data/pitch-simulator.data").CompetitorCoordinate[] }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data: validation, error: validationError } = await supabase
      .from("pitch_validations")
      .select("idea_name, tagline, description, industry")
      .eq("id", validationId)
      .eq("profile_id", user.id)
      .single();

    if (validationError) return { data: null, error: getValidationLoadError(validationError) };
    if (!validation) return { data: null, error: "Validation not found" };

    const competitors = createLocalMarketMap({
      ideaName: validation.idea_name,
      tagline: validation.tagline,
      industry: validation.industry,
      description: validation.description,
    });

    return { data: { competitors }, error: null };
  } catch (error: any) {
    console.error("Failed to generate market map:", error);
    return { data: null, error: error.message || "Failed to generate market map" };
  }
}
