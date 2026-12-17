"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "./auth.actions";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getEffectiveGeminiApiKey } from "@/lib/actions/key.actions";
import type { ActionResult } from "@/types/app.types";
import { z } from "zod";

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

import { transitionIntro } from "@/lib/introductions/state-machine";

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
      .select("requester_id, connector_id, target_profile_id, status")
      .eq("id", introId)
      .single();

    if (!intro) return { data: null, error: "Intro request not found" };

    const isConnector = user.id === (intro as any).connector_id;
    const isTarget = user.id === (intro as any).target_profile_id;
    const isRequester = user.id === (intro as any).requester_id;

    if (!isConnector && !isTarget && !isRequester) {
      return { data: null, error: "Not authorized to update status" };
    }

    if ((newStatus === "connector_approved" || newStatus === "passed") && !isConnector) {
      return { data: null, error: "Only the assigned connector can approve or pass this step." };
    }

    if (newStatus === "target_approved" || newStatus === "connected" || newStatus === "declined") {
      const actor = isTarget ? "target" : "initiator";
      const event = newStatus === "declined" ? "decline" : "accept";
      const check = transitionIntro("requested", event, actor);
      if (!check.allowed) {
        return { data: null, error: check.reason || "Recipient confirmation is required." };
      }
    }

    if (newStatus === "completed") {
      const currentStatus = String((intro as any).status || "");
      if (currentStatus !== "target_approved" && currentStatus !== "connected") {
        return { data: null, error: "Introduction must be accepted before marking completed." };
      }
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

const bountySchema = z.object({
  startup_id: z.string().uuid(),
  job_id: z.string().uuid().optional().or(z.literal("")),
  description: z.string().min(10).max(1000),
  reward_amount: z.number().int().min(0).default(0),
});

export async function createWarmIntroBounty(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const raw = {
    startup_id: formData.get("startup_id"),
    job_id: formData.get("job_id"),
    description: formData.get("description"),
    reward_amount: Number(formData.get("reward_amount") || "0"),
  };

  const parsed = bountySchema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();

  // Verify user owns or is a member of the startup
  const { data: startup } = await supabase
    .from("startups")
    .select("owner_id")
    .eq("id", parsed.data.startup_id)
    .single();

  if (!startup) {
    return { data: null, error: "Startup not found" };
  }

  if (startup.owner_id !== user.id) {
    const { data: membership } = await supabase
      .from("startup_members")
      .select("role")
      .eq("startup_id", parsed.data.startup_id)
      .eq("profile_id", user.id)
      .maybeSingle();

    if (!membership) {
      return { data: null, error: "Not authorized to create bounties for this startup" };
    }
  }

  const { data, error } = await supabase
    .from("warm_intro_bounties")
    .insert({
      startup_id: parsed.data.startup_id,
      job_id: parsed.data.job_id || null,
      description: parsed.data.description,
      reward_amount: parsed.data.reward_amount,
      status: "open",
    })
    .select("id")
    .single();

  if (error) {
    console.error("createWarmIntroBounty error:", error);
    return { data: null, error: error.message };
  }

  revalidatePath("/dashboard/warm-intros");
  return { data: { id: (data as any).id }, error: null };
}

const referralSchema = z.object({
  bounty_id: z.string().uuid(),
  target_profile_id: z.string().uuid(),
  message: z.string().min(10).max(1000),
});

export async function submitWarmIntroReferral(
  formData: FormData
): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const raw = {
    bounty_id: formData.get("bounty_id"),
    target_profile_id: formData.get("target_profile_id"),
    message: formData.get("message"),
  };

  const parsed = referralSchema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();

  // Get bounty and the startup owner ID (who is the requester of the intro)
  const { data: bounty } = await supabase
    .from("warm_intro_bounties")
    .select("*, startup:startups(owner_id)")
    .eq("id", parsed.data.bounty_id)
    .single();

  if (!bounty) {
    return { data: null, error: "Bounty not found" };
  }

  const requesterId = (bounty as any).startup?.owner_id;
  if (!requesterId) {
    return { data: null, error: "Startup owner not found" };
  }

  if (requesterId === user.id) {
    return { data: null, error: "You cannot fulfill your own bounty" };
  }

  // Insert warm intro request
  const { error } = await supabase.from("warm_intros").insert({
    requester_id: requesterId,
    connector_id: user.id,
    target_profile_id: parsed.data.target_profile_id,
    message: parsed.data.message,
    status: "requested",
    metadata: { bountyId: parsed.data.bounty_id },
  });

  if (error) {
    console.error("submitWarmIntroReferral error:", error);
    return { data: null, error: error.message };
  }

  // Notify the startup owner
  const { createNotification } = await import("@/lib/actions/notification.actions");
  await createNotification({
    recipient_id: requesterId,
    type: "match_suggestion",
    payload: {
      excerpt: `A connector has offered an introduction to fulfill your warm intro bounty!`,
    },
  });

  revalidatePath("/dashboard/warm-intros");
  return { data: { ok: true }, error: null };
}
