"use server";

import { revalidatePath } from "next/cache";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/app.types";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getEffectiveGeminiApiKey } from "@/lib/actions/key.actions";
import { getCurrentUser } from "./auth.actions";

export async function createCircleAction(formData: FormData): Promise<ActionResult<{ slug: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const name = formData.get("name") as string;
  const description = formData.get("description") as string || "";
  const niche = formData.get("niche") as string || "General";
  const isPrivate = formData.get("is_private") === "true";

  if (!name || name.trim().length < 3) {
    return { data: null, error: "Circle name must be at least 3 characters long." };
  }

  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const slugSuffix = Math.random().toString(36).substring(2, 6);
  const slug = `${baseSlug}-${slugSuffix}`;

  try {
    // 1. Insert circle
    const { data: circle, error: circleError } = await (supabase as any)
      .from("circles")
      .insert({
        name: name.trim(),
        slug,
        description: description.trim(),
        niche: niche.trim(),
        is_private: isPrivate,
        owner_id: user.id,
      })
      .select("id, slug")
      .single();

    if (circleError) {
      return { data: null, error: circleError.message };
    }

    // 2. Add owner as member
    const { error: memberError } = await (supabase as any)
      .from("circle_members")
      .insert({
        circle_id: circle.id,
        profile_id: user.id,
        role: "owner"
      });

    if (memberError) {
      // Clean up circle if member insert fails
      await (supabase as any).from("circles").delete().eq("id", circle.id);
      return { data: null, error: memberError.message };
    }

    revalidatePath("/dashboard/communities");
    return { data: { slug: circle.slug }, error: null };
  } catch (err: any) {
    return { data: null, error: err?.message || "Failed to create circle." };
  }
}

export async function joinCircleAction(circleId: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { error } = await (supabase as any)
      .from("circle_members")
      .insert({
        circle_id: circleId,
        profile_id: user.id,
        role: "member"
      });

    if (error) return { data: null, error: error.message };

    revalidatePath("/dashboard/communities");
    return { data: null, error: null };
  } catch (err: any) {
    return { data: null, error: err?.message || "Failed to join circle." };
  }
}

export async function leaveCircleAction(circleId: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { error } = await (supabase as any)
      .from("circle_members")
      .delete()
      .eq("circle_id", circleId)
      .eq("profile_id", user.id);

    if (error) return { data: null, error: error.message };

    revalidatePath("/dashboard/communities");
    return { data: null, error: null };
  } catch (err: any) {
    return { data: null, error: err?.message || "Failed to leave circle." };
  }
}

export async function triggerCircleAiFacilitator(
  channelId: string,
  userMessage: string
): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const adminClient = await createAdminClient();

    // 1. Fetch channel and deduce Circle
    const { data: channel } = await adminClient
      .from("channels")
      .select("slug, name, description")
      .eq("id", channelId)
      .single();

    if (!channel) return { data: null, error: "Channel not found" };

    const circleId = channel.slug.replace("circle-", "");
    const { data: circle } = await adminClient
      .from("circles")
      .select("name, niche, description")
      .eq("id", circleId)
      .single();

    const circleName = circle?.name || channel.name;
    const circleNiche = circle?.niche || "General Startup Discussion";
    const circleDesc = circle?.description || channel.description;

    // 2. Fetch last 10 messages from this channel for context
    const { data: recentMessages } = await adminClient
      .from("channel_messages")
      .select(`
        content,
        sender:profiles(full_name, username, role)
      `)
      .eq("channel_id", channelId)
      .order("created_at", { ascending: false })
      .limit(10);

    const messageHistory = (recentMessages || [])
      .reverse()
      .map((m: any) => `${m.sender?.full_name || m.sender?.username || "Founder"} (${m.sender?.role || "Builder"}): ${m.content}`)
      .join("\n");

    // 3. Formulate the prompt
    const prompt = `
      You are the AI Co-builder Facilitator for the startup circle/community "${circleName}".
      This community focus/niche is "${circleNiche}".
      Niche Description: "${circleDesc}"

      Here is the recent chat history in the circle:
      ${messageHistory}

      The user just tagged you with the message:
      "${userMessage}"

      Write a high-signal response to the user.
      Rules:
      1. Provide strategic, technical, or product feedback. Be brief and to the point.
      2. Limit your answer to under 450 characters.
      3. Format it cleanly in markdown. Do not include user avatars or meta fields in your text.
    `;

    // 4. Get Gemini Key
    const userGeminiKey = await getEffectiveGeminiApiKey(user.id);
    const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;

    let aiResponse = "I'm the Circle AI Facilitator. I'd love to help you build! Set up a valid Gemini API key to trigger dynamic AI feedback.";

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        aiResponse = result.response.text().trim();
      } catch (err: any) {
        console.error("Gemini facilitator generation error:", err);
      }
    }

    // 5. Ensure AI Assistant Profile exists
    const aiAssistantId = "00000000-0000-0000-0000-000000000000";
    const { data: hasAiProfile } = await adminClient
      .from("profiles")
      .select("id")
      .eq("id", aiAssistantId)
      .maybeSingle();

    if (!hasAiProfile) {
      await adminClient.from("profiles").insert({
        id: aiAssistantId,
        username: "ai_facilitator",
        full_name: "Circle AI Facilitator",
        role: "AI Copilot",
        bio: "AI system helper facilitating co-builder discussions.",
        avatar_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&q=80",
        open_to_connect: true,
      });
    }

    // 6. Ensure AI Assistant is a member of the channel
    const { data: hasChannelMember } = await adminClient
      .from("channel_members")
      .select("channel_id")
      .eq("channel_id", channelId)
      .eq("profile_id", aiAssistantId)
      .maybeSingle();

    if (!hasChannelMember) {
      await adminClient.from("channel_members").insert({
        channel_id: channelId,
        profile_id: aiAssistantId,
        role: "member",
      });
    }

    // 7. Insert AI message
    await adminClient.from("channel_messages").insert({
      channel_id: channelId,
      sender_id: aiAssistantId,
      content: aiResponse,
    });

    return { data: { ok: true }, error: null };
  } catch (err: any) {
    console.error("AI Facilitator failed:", err);
    return { data: null, error: err.message || "Failed to trigger AI response" };
  }
}
