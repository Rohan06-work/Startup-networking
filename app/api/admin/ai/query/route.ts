import { NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Admin Verification
    const normalizeEmail = (value: string) => {
      const normalized = value.trim().toLowerCase();
      const [local, domain] = normalized.split("@");
      if (!local || !domain) return normalized;
      if (domain === "gmail.com" || domain === "googlemail.com") {
        const localNoPlus = local.split("+")[0].replace(/\./g, "");
        return `${localNoPlus}@gmail.com`;
      }
      return normalized;
    };

    const adminEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((email) => normalizeEmail(email))
      .filter(Boolean);
    const currentEmail = normalizeEmail(user.email || "");
    const isAdmin = adminEmails.length > 0 && adminEmails.includes(currentEmail);

    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { messages } = await req.json();

    if (!Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid messages format" }, { status: 400 });
    }

    const adminClient = await createAdminClient();

    // Fetch context data to feed the admin prompt
    const [
      flagsRes,
      pendingStartupsRes,
      draftJobsRes,
      systemIssuesRes,
      recentUsersRes,
    ] = await Promise.all([
      adminClient.from("feature_flags").select("*").order("key"),
      adminClient.from("startups").select("id, name, is_published, created_at").eq("is_published", false).order("created_at", { ascending: false }).limit(5),
      adminClient.from("jobs").select("id, title, status, created_at").eq("status", "draft").order("created_at", { ascending: false }).limit(5),
      adminClient.from("system_issues").select("*").order("created_at", { ascending: false }).limit(5),
      adminClient.from("profiles").select("id, username, full_name, role, billing_tier, created_at").order("created_at", { ascending: false }).limit(5),
    ]);

    // Format current database state info
    const dbContext = {
      featureFlags: flagsRes.data || [],
      pendingStartups: pendingStartupsRes.data || [],
      draftJobs: draftJobsRes.data || [],
      recentIssues: systemIssuesRes.data || [],
      recentUsers: recentUsersRes.data || [],
    };

    const systemPrompt = `You are the SyncHub Admin Platform Intelligence Assistant.
You have access to current platform status to answer administrative, codebase, and analytical queries.

Current System Database Snapshot:
${JSON.stringify(dbContext, null, 2)}

Codebase Architecture Summary:
- This is a Next.js App Router project leveraging Supabase auth, DB, and storage.
- Key pages:
  * Admin page: app/(dashboard)/dashboard/admin/page.tsx
  * User dashboard page: app/(dashboard)/dashboard/page.tsx
  * Supabase migrations: supabase/migrations/
- Styling: Tailwind CSS configured in tailwind.config.ts

Instructions:
1. Help the admin analyze user growth, feature flags, system issues, and pending verification queues.
2. If asked about codebase structure, explain how Next.js routes are organized.
3. Suggest interactive actions. E.g., if the admin wants to approve a startup or activate a flag, explain how to do it in the panel or offer a prompt template for confirmation.
4. Keep output formats clean, professional, and structured (tables, lists, highlight code/JSON block snippets).
`;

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
        temperature: 0.2, // Lower temperature for more analytical/factual answers
        max_tokens: 1500,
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
    console.error("Admin assistant API error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
