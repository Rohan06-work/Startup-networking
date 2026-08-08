import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's profile and billing tier
    const { data: profile, error: profileErr } = await supabase
      .from("profiles")
      .select("billing_tier, username, full_name")
      .eq("id", user.id)
      .single();

    if (profileErr || !profile) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 });
    }

    const billingTier = profile.billing_tier || "builder";
    const { messages } = await req.json();

    if (!Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid messages format" }, { status: 400 });
    }

    // Log the AI tool usage
    await supabase.from("ai_usage_logs").insert({
      profile_id: user.id,
      tool_name: "dashboard_assistant",
    });

    // Check daily rate limits based on tier
    // Builder: 10 queries, Founder: 100 queries, Recruiter: Unlimited/500 queries
    const today = new Date().toISOString().split("T")[0];
    const { count, error: countError } = await supabase
      .from("ai_usage_logs")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", user.id)
      .eq("tool_name", "dashboard_assistant")
      .gte("created_at", today);

    const limits: { [key: string]: number } = {
      builder: 10,
      founder: 100,
      recruiter: 500,
    };

    const limit = limits[billingTier] || 10;
    if (count !== null && count > limit) {
      return NextResponse.json(
        { error: `Daily limit reached for tier '${billingTier}'. Upgrade your plan for more queries.` },
        { status: 429 }
      );
    }

    // Tailor system instructions based on billing tier
    let systemPrompt = `You are SyncHub AI, an advanced virtual assistant helping ${profile.full_name || profile.username || "User"} on their startup journey.
Current User Profile:
- Full Name: ${profile.full_name || "N/A"}
- Username: ${profile.username || "N/A"}
- Subscription Plan: ${billingTier.toUpperCase()}

Instructions by Plan:
`;

    if (billingTier === "builder") {
      systemPrompt += `
- You are a helpful assistant for basic queries.
- Help the user navigate the platform features (founding a startup, browsing matches, viewing active events).
- Keep your answers helpful but concise.
- Politely suggest upgrading to FOUNDER or RECRUITER plans to unlock advanced startup similarity search and candidate matchmaking.
`;
    } else if (billingTier === "founder") {
      systemPrompt += `
- You are a premium startup growth & co-founder search assistant.
- Provide strategic startup fundraising advice, pitch improvements, and co-founder matchmaking frameworks.
- Provide recommendations on building a team, validation of concepts, and leveraging platform resources.
- Help them construct excellent responses for matches.
`;
    } else if (billingTier === "recruiter") {
      systemPrompt += `
- You are a specialized talent acquisition assistant.
- Focus on helping recruiters build a startup team, query candidate characteristics, draft warm recruiting outreach messages, and perform sourcing analytics.
`;
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "OpenAI API key not configured on server" }, { status: 500 });
    }

    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!openaiResponse.ok) {
      const errorText = await openaiResponse.text();
      console.error("OpenAI request failed:", errorText);
      return NextResponse.json({ error: "Failed to fetch response from OpenAI" }, { status: 502 });
    }

    const data = await openaiResponse.json();
    const assistantMessage = data.choices?.[0]?.message;

    return NextResponse.json({ message: assistantMessage });
  } catch (error: any) {
    console.error("Dashboard assistant API error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
