"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ActionResult } from "@/types/app.types";
import { logSecurityEvent } from "./security.actions";

export interface UserKeysState {
  hasGeminiKey: boolean;
  hasOpenaiKey: boolean;
}

export async function getUserKeysState(): Promise<ActionResult<UserKeysState>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const { data, error } = await (supabase as any)
      .from("user_api_keys")
      .select("gemini_api_key, openai_api_key")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;

    return {
      data: {
        hasGeminiKey: !!data?.gemini_api_key || !!process.env.GEMINI_API_KEY,
        hasOpenaiKey: !!data?.openai_api_key || !!process.env.OPENAI_API_KEY,
      },
      error: null,
    };
  } catch (error: any) {
    console.error("getUserKeysState error:", error);
    return { data: null, error: error.message };
  }
}

export async function saveUserKeys(formData: FormData): Promise<ActionResult<UserKeysState>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const geminiKey = (formData.get("gemini_api_key") as string || "").trim();
    const openaiKey = (formData.get("openai_api_key") as string || "").trim();

    // Fetch existing first to see if we do insert or update, or upsert
    const { data: existing } = await (supabase as any)
      .from("user_api_keys")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    const finalGeminiKey = geminiKey ? geminiKey : (existing?.gemini_api_key || null);
    const finalOpenaiKey = openaiKey ? openaiKey : (existing?.openai_api_key || null);

    const payload = {
      user_id: user.id,
      gemini_api_key: finalGeminiKey,
      openai_api_key: finalOpenaiKey,
      updated_at: new Date().toISOString(),
    };

    let queryError;
    if (existing) {
      const { error } = await (supabase as any)
        .from("user_api_keys")
        .update(payload)
        .eq("user_id", user.id);
      queryError = error;
    } else {
      const { error } = await (supabase as any)
        .from("user_api_keys")
        .insert(payload);
      queryError = error;
    }

    if (queryError) throw queryError;

    // Log the security event
    await logSecurityEvent(
      user.id,
      "API Keys Updated",
      "User successfully updated their AI credentials (Gemini/OpenAI API keys)"
    );

    revalidatePath("/dashboard/settings");
    return {
      data: {
        hasGeminiKey: !!finalGeminiKey,
        hasOpenaiKey: !!finalOpenaiKey,
      },
      error: null,
    };
  } catch (error: any) {
    console.error("saveUserKeys error:", error);
    return { data: null, error: error.message };
  }
}


export async function getEffectiveGeminiApiKey(userId?: string): Promise<string | null> {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;

  try {
    const supabase = await createClient();
    let effectiveId = userId;
    if (!effectiveId) {
      const { data: { user } } = await supabase.auth.getUser();
      effectiveId = user?.id;
    }
    if (!effectiveId) return null;

    const queryBuilder = (supabase as any).from("user_api_keys");
    if (!queryBuilder || typeof queryBuilder.select !== "function") return null;

    const { data } = await queryBuilder
      .select("gemini_api_key")
      .eq("user_id", effectiveId)
      .maybeSingle();

    return data?.gemini_api_key || null;
  } catch (e) {
    console.error("Failed to fetch user Gemini key:", e);
    return null;
  }
}

export async function getEffectiveOpenAiApiKey(userId?: string): Promise<string | null> {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;

  try {
    const supabase = await createClient();
    let effectiveId = userId;
    if (!effectiveId) {
      const { data: { user } } = await supabase.auth.getUser();
      effectiveId = user?.id;
    }
    if (!effectiveId) return null;

    const queryBuilder = (supabase as any).from("user_api_keys");
    if (!queryBuilder || typeof queryBuilder.select !== "function") return null;

    const { data } = await queryBuilder
      .select("openai_api_key")
      .eq("user_id", effectiveId)
      .maybeSingle();

    return data?.openai_api_key || null;
  } catch (e) {
    console.error("Failed to fetch user OpenAI key:", e);
    return null;
  }
}

export async function validateGeminiApiKey(apiKey: string): Promise<{ success: boolean; error: string | null }> {
  try {
    if (!apiKey) return { success: false, error: "API Key cannot be empty" };
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent("Respond with 'ok'.");
    const text = result.response.text().trim();
    if (text) {
      return { success: true, error: null };
    }
    return { success: false, error: "Empty response received from API" };
  } catch (e: any) {
    console.error("Gemini API Key validation error:", e);
    return { success: false, error: e.message || "Invalid API Key" };
  }
}

export async function validateOpenAiApiKey(apiKey: string): Promise<{ success: boolean; error: string | null }> {
  try {
    if (!apiKey) return { success: false, error: "API Key cannot be empty" };
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: "Respond with 'ok'." }],
        max_tokens: 5,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { success: false, error: data.error?.message || "Invalid API Key" };
    }
    if (data.choices?.[0]?.message?.content) {
      return { success: true, error: null };
    }
    return { success: false, error: "Empty response received from API" };
  } catch (e: any) {
    console.error("OpenAI API Key validation error:", e);
    return { success: false, error: e.message || "Invalid API Key" };
  }
}
