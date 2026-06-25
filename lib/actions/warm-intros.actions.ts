"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "./auth.actions";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getEffectiveGeminiApiKey } from "@/lib/actions/key.actions";
import type { ActionResult } from "@/types/app.types";

export async function draftForwardableEmail(
  introId: string,
  requesterId: string,
  targetId: string
): Promise<ActionResult<{ draft: string }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const supabase = await createClient();

  try {
    const [reqProfile, targetProfile] = await Promise.all([
      supabase.from("profiles").select("full_name, role, bio").eq("id", requesterId).single(),
      supabase.from("profiles").select("full_name, role, bio").eq("id", targetId).single(),
    ]);

    if (!reqProfile.data || !targetProfile.data) {
      return { data: null, error: "Requester or target profile not found" };
    }

    const prompt = `
      You are an expert executive connector and startup advisor.
      Draft a professional 3-sentence double opt-in "forwardable email" from the perspective of a connector presenting a requester to a target.
      
      Requester:
      - Name: ${reqProfile.data.full_name}
      - Role: ${reqProfile.data.role}
      - Bio: ${reqProfile.data.bio || "No details provided"}

      Target:
      - Name: ${targetProfile.data.full_name}
      - Role: ${targetProfile.data.role}
      - Bio: ${targetProfile.data.bio || "No details provided"}

      Rules:
      1. Write in the third person. Make it extremely crisp, engaging, and easy to read.
      2. Frame it as: "I wanted to connect you with [Requester] who is building/focusing on [Role/Bio]. They are keen to share notes with you on [Target's field]."
      3. Keep it under 400 characters.
    `;

    const userGeminiKey = await getEffectiveGeminiApiKey(user.id);
    const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;

    let draft = `Hi ${targetProfile.data.full_name?.split(" ")[0] || "there"},\n\nI wanted to introduce you to ${reqProfile.data.full_name}, a ${reqProfile.data.role} who is actively building in this space. They noticed your profile on StartupSync and would love to connect and share notes on engineering and growth.\n\nLet me know if you are open to this connection!`;

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        draft = result.response.text().trim();
      } catch (err) {
        console.error("Gemini forwardable draft error:", err);
      }
    }

    // Save draft into metadata
    const { data: intro } = await supabase.from("warm_intros").select("metadata").eq("id", introId).single();
    const meta = (intro as any)?.metadata || {};
    
    await supabase
      .from("warm_intros")
      .update({
        metadata: { ...meta, forwardableDraft: draft },
      })
      .eq("id", introId);

    revalidatePath("/dashboard/warm-intros");
    return { data: { draft }, error: null };
  } catch (err: any) {
    console.error("Failed to draft forwardable email:", err);
    return { data: null, error: err.message || "Failed to draft email" };
  }
}

export async function updateIntroStatus(
  introId: string,
  newStatus: "connector_approved" | "target_approved" | "connected" | "passed" | "declined" | "completed"
): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const supabase = await createClient();

  try {
    const { data: intro } = await supabase
      .from("warm_intros")
      .select("requester_id, connector_id, target_profile_id")
      .eq("id", introId)
      .single();

    if (!intro) return { data: null, error: "Intro request not found" };

    const roleOk =
      user.id === (intro as any).connector_id ||
      user.id === (intro as any).target_profile_id ||
      user.id === (intro as any).requester_id;

    if (!roleOk) {
      return { data: null, error: "Not authorized to update status" };
    }

    const { error: updateError } = await supabase
      .from("warm_intros")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", introId);

    if (updateError) throw updateError;

    // Send notifications based on new status
    const { createNotification } = await import("@/lib/actions/notification.actions");
    if (newStatus === "connector_approved") {
      await createNotification({
        recipient_id: (intro as any).target_profile_id,
        type: "match_suggestion", // reuse or general type
        payload: {
          excerpt: `A warm intro has been requested and approved by the connector. Please review connection request.`,
        },
      });
    } else if (newStatus === "target_approved" || newStatus === "connected") {
      await createNotification({
        recipient_id: (intro as any).requester_id,
        type: "match_suggestion",
        payload: {
          excerpt: `Congratulations! Your warm intro to target has been accepted and connected.`,
        },
      });
    }

    revalidatePath("/dashboard/warm-intros");
    return { data: { ok: true }, error: null };
  } catch (err: any) {
    console.error("Failed to update intro status:", err);
    return { data: null, error: err.message || "Failed to update intro status" };
  }
}
