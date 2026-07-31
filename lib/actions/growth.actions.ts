"use server";

import { revalidatePath } from "next/cache";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { platformIntelligenceService, assetRepository } from "@/src/config/dependencies";
import { findOrCreateThread } from "@/lib/queries/message.queries";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { createNotification } from "@/lib/actions/notification.actions";
import type { ActionResult } from "@/types/app.types";
import { z } from "zod";
import type { GrowthFormState } from "@/lib/actions/growth.form-state";
import { generateOpenAIText, hasOpenAIKey, type OpenAIGenerationOptions } from "@/lib/ai/openai";

function startOfWeek(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function logGrowthEvent(
  supabase: Awaited<ReturnType<typeof createClient>>,
  profileId: string,
  eventType: string,
  entityType?: string,
  entityId?: string,
  metadata?: Record<string, unknown>
) {
  try {
    await (supabase as any).from("growth_events").insert({
      profile_id: profileId,
      event_type: eventType,
      entity_type: entityType || null,
      entity_id: entityId || null,
      metadata: metadata || {},
    });
  } catch {
    // Non-blocking analytics logging
  }
}

const buildLogInputSchema = z.object({
  title: z.string().min(3).max(160),
  body: z.string().min(10).max(5000),
  stage: z.enum(["idea", "mvp", "users", "revenue", "scale", "fundraising", "hiring"]).default("mvp"),
  startup_id: z.string().uuid().optional().or(z.literal("")),
  metric_name: z.string().max(60).optional().or(z.literal("")),
  metric_value: z.string().optional().or(z.literal("")),
});

const warmIntroInputSchema = z.object({
  connector_id: z.string().uuid(),
  target_profile_id: z.string().uuid(),
  message: z.string().min(20).max(1000),
});

const aiToolInputSchema = z.object({
  tool: z.string().min(2).max(80),
  context: z.string().min(20).max(5000),
});

async function generateAiTextWithFallback(
  prompt: string,
  system?: string,
  options: OpenAIGenerationOptions = {},
  tool?: string,
  context?: string
) {
  // Resolve user-specific keys
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userKeys = user ? await import("@/lib/actions/key.actions") : null;
  const userGeminiKey = user && userKeys ? await userKeys.getEffectiveGeminiApiKey(user.id) : null;
  const userOpenAiKey = user && userKeys ? await userKeys.getEffectiveOpenAiApiKey(user.id) : null;

  if (hasOpenAIKey(userOpenAiKey)) {
    return generateOpenAIText(prompt, system, { apiKey: userOpenAiKey, tier: "low", ...options });
  }

  const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;

  if (!apiKey) {
    // 1. Explicit tool and context provided
    if (tool && context) {
      const { generateHeuristicAsset } = await import("@/lib/ai/heuristics");
      return generateHeuristicAsset(tool, context);
    }
    
    // 2. Intercept Document Refinements
    if (prompt.includes("refinement request:") || prompt.includes("Refinement request:")) {
      const { generateHeuristicRefinement } = await import("@/lib/ai/heuristics");
      
      const instructionMatch = prompt.match(/(?:refinement request|Refinement request)\s*:\s*([\s\S]+)/i);
      const instruction = instructionMatch ? instructionMatch[1].trim() : "";
      
      const currentContentMatch = prompt.match(/(?:Current Content|current content)\s*:\s*([\s\S]+?)(?=(?:refinement request|Refinement request)\s*:)/i);
      const currentContent = currentContentMatch ? currentContentMatch[1].trim() : "";

      const toolMatch = prompt.match(/(?:document of type|document type)\s*([^\n\t\r]+?)(?=\s+titled)/i);
      const docTool = toolMatch ? toolMatch[1].trim() : "";

      return generateHeuristicRefinement(currentContent, instruction, docTool);
    }

    // 3. Intercept Outreach Messages
    if (prompt.includes("Outreach Message") || prompt.includes("outreach message") || prompt.includes("Recipient Name:")) {
      const { generateHeuristicOutreach } = await import("@/lib/ai/heuristics");
      return generateHeuristicOutreach(prompt);
    }

    return "AI sandbox active. Configure your Gemini API Key in the settings page to unlock live LLM generations.";
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

const distributionCampaignInputSchema = z.object({
  title: z.string().min(3).max(160),
  content_angle: z.string().min(10).max(1200),
  channels: z.array(z.string().min(2).max(40)).min(1),
  startup_id: z.string().uuid().optional().or(z.literal("")),
});

const roadmapItemInputSchema = z.object({
  startup_id: z.string().uuid(),
  title: z.string().min(3).max(160),
  description: z.string().max(1200).optional().or(z.literal("")),
  status: z.enum(["planned", "in_progress", "done", "blocked"]).default("planned"),
  target_date: z.string().optional().or(z.literal("")),
});

function computeFounderScore(input: {
  launchesCount: number;
  hires: number;
  endorsements: number;
  collaborations: number;
  openSourcePoints: number;
  buildStreakDays: number;
  recentActivityDays7?: number;   // activities in last 7 days
  recentActivityDays30?: number;  // activities in last 30 days
  totalActivityDays90?: number;   // activities in last 90 days
  githubCommitsCount?: number;
  linearTicketsCompleted?: number;
  stripeRevenueUsd?: number;
  revenueGrowthRate?: number;
}) {
  const githubCommits = input.githubCommitsCount ?? 0;
  const linearTickets = input.linearTicketsCompleted ?? 0;
  const stripeRevenue = input.stripeRevenueUsd ?? 0;
  const revenueGrowth = input.revenueGrowthRate ?? 0;

  // Velocity subscore: 2.5 per streak day, 0.2 per commit, 0.5 per resolved ticket
  const velocity =
    input.buildStreakDays * 2.5 +
    githubCommits * 0.2 +
    linearTickets * 0.5;

  // Retention subscore: 12 per collaboration, 30 per successful hire, 15 per endorsement
  const retention =
    input.collaborations * 12 +
    input.hires * 30 +
    input.endorsements * 15;

  // Capital Efficiency subscore: 100 per growth rate percent, 0.005 per Stripe USD
  const capitalEfficiency =
    revenueGrowth * 100 +
    stripeRevenue * 0.005;

  // Total Score: 40% Velocity, 30% Retention, 30% Capital Efficiency
  const score = 0.4 * velocity + 0.3 * retention + 0.3 * capitalEfficiency;

  return Math.round(score * 100) / 100;
}

export async function refreshFounderScore(): Promise<ActionResult<{ score: number }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const supabase = await createClient();
  const now = new Date();
  const date7 = new Date(); date7.setDate(now.getDate() - 7);
  const date30 = new Date(); date30.setDate(now.getDate() - 30);
  const date90 = new Date(); date90.setDate(now.getDate() - 90);

  // Fetch telemetry columns first
  const { data: telemetryRow } = await supabase
    .from("founder_scores")
    .select("github_commits_count, linear_tickets_completed, stripe_revenue_usd, revenue_growth_rate")
    .eq("profile_id", user.id)
    .maybeSingle();

  const githubCommitsCount = (telemetryRow as any)?.github_commits_count ?? 0;
  const linearTicketsCompleted = (telemetryRow as any)?.linear_tickets_completed ?? 0;
  const stripeRevenueUsd = Number((telemetryRow as any)?.stripe_revenue_usd ?? 0);
  const revenueGrowthRate = Number((telemetryRow as any)?.revenue_growth_rate ?? 0);

  const [launches, hires, endorsements, collaborations, streak, logs7, logs30, logs90] = await Promise.all([
    supabase.from("launches").select("id", { count: "exact", head: true }).eq("founder_id", user.id),
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "accepted")
      .in(
        "job_id",
        (
          await supabase.from("jobs").select("id").in(
            "startup_id",
            (await supabase.from("startup_members").select("startup_id").eq("profile_id", user.id)).data?.map((r: any) => r.startup_id) || ["00000000-0000-0000-0000-000000000000"]
          )
        ).data?.map((r: any) => r.id) || ["00000000-0000-0000-0000-000000000000"]
      ),
    supabase.from("founder_endorsements").select("id", { count: "exact", head: true }).eq("endorsed_id", user.id),
    supabase
      .from("connections")
      .select("id", { count: "exact", head: true })
      .eq("status", "accepted")
      .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`),
    supabase.from("build_logs").select("created_at").eq("profile_id", user.id).order("created_at", { ascending: false }).limit(30),
    supabase.from("build_logs").select("id", { count: "exact", head: true }).eq("profile_id", user.id).gte("created_at", date7.toISOString()),
    supabase.from("build_logs").select("id", { count: "exact", head: true }).eq("profile_id", user.id).gte("created_at", date30.toISOString()),
    supabase.from("build_logs").select("id", { count: "exact", head: true }).eq("profile_id", user.id).gte("created_at", date90.toISOString()),
  ]);

  const dates = (streak.data || []).map((row: any) => new Date(row.created_at).toDateString());
  let buildStreakDays = 0;
  let cursor = new Date();
  const set = new Set(dates);
  while (set.has(cursor.toDateString())) {
    buildStreakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  const score = computeFounderScore({
    launchesCount: launches.count || 0,
    hires: hires.count || 0,
    endorsements: endorsements.count || 0,
    collaborations: collaborations.count || 0,
    openSourcePoints: 0,
    buildStreakDays,
    recentActivityDays7: logs7.count || 0,
    recentActivityDays30: logs30.count || 0,
    totalActivityDays90: logs90.count || 0,
    githubCommitsCount,
    linearTicketsCompleted,
    stripeRevenueUsd,
    revenueGrowthRate,
  });

  await (supabase as any).from("founder_scores").upsert({
    profile_id: user.id,
    score,
    launches_count: launches.count || 0,
    successful_hires_count: hires.count || 0,
    endorsements_count: endorsements.count || 0,
    collaborations_count: collaborations.count || 0,
    open_source_points: 0,
    build_streak_days: buildStreakDays,
    github_commits_count: githubCommitsCount,
    linear_tickets_completed: linearTicketsCompleted,
    stripe_revenue_usd: stripeRevenueUsd,
    revenue_growth_rate: revenueGrowthRate,
  });

  await (supabase as any).from("founder_score_events").insert({
    profile_id: user.id,
    source: "activity",
    points: score,
    metadata: { refreshed_at: new Date().toISOString() },
  });
  await logGrowthEvent(supabase, user.id, "founder_score_refreshed", "profile", user.id, { score });

  revalidatePath("/dashboard/founder-score");
  revalidatePath("/dashboard/leaderboards");
  return { data: { score }, error: null };
}

export async function addBuildLog(formData: FormData): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const raw = {
    title: String(formData.get("title") || "").trim(),
    body: String(formData.get("body") || "").trim(),
    stage: String(formData.get("stage") || "mvp").trim(),
    startup_id: String(formData.get("startup_id") || "").trim(),
    metric_name: String(formData.get("metric_name") || "").trim(),
    metric_value: String(formData.get("metric_value") || "").trim(),
  };
  const parsed = buildLogInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0]?.message || "Invalid build log input" };
  }

  const title = parsed.data.title;
  const body = parsed.data.body;
  const stage = parsed.data.stage;
  const startupId = parsed.data.startup_id || null;
  const metricName = parsed.data.metric_name || null;
  const metricValueRaw = parsed.data.metric_value;
  const metricValue = metricValueRaw ? Number(metricValueRaw) : null;

  const supabase = await createClient();
  const { error } = await (supabase as any).from("build_logs").insert({
    profile_id: user.id,
    startup_id: startupId,
    title,
    body,
    stage,
    metric_name: metricName,
    metric_value: Number.isFinite(metricValue as number) ? metricValue : null,
    visibility: "public",
  });

  if (error) return { data: null, error: error.message };

  // Trigger notifications for followers of the builder
  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, username, avatar_url")
      .eq("id", user.id)
      .single();

    const { data: followers } = await supabase
      .from("follows")
      .select("follower_id")
      .eq("following_founder_id", user.id);

    if (followers && followers.length > 0) {
      const { createNotifications } = await import("@/lib/actions/notification.actions");
      await createNotifications(
        followers.map((f: any) => ({
          recipient_id: f.follower_id,
          type: "build_log_update",
          payload: {
            actor_name: profile?.full_name,
            actor_username: profile?.username,
            actor_avatar: profile?.avatar_url,
            title: title,
          },
        }))
      );
    }
  } catch (err) {
    console.error("Failed to generate build_log_update notifications:", err);
  }

  await logGrowthEvent(supabase, user.id, "build_log_created", "build_log", undefined, {
    stage,
    has_metric: Boolean(metricName),
  });
  await refreshFounderScore();

  revalidatePath("/dashboard/build-log");
  revalidatePath("/dashboard/feed");
  return { data: { ok: true }, error: null };
}

export async function endorseFounder(formData: FormData): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const endorsedId = String(formData.get("endorsed_id") || "").trim();
  const skillTag = String(formData.get("skill_tag") || "").trim() || null;
  const note = String(formData.get("note") || "").trim() || null;

  if (!endorsedId) return { data: null, error: "Founder is required" };

  const supabase = await createClient();
  const { error } = await (supabase as any).from("founder_endorsements").insert({
    endorser_id: user.id,
    endorsed_id: endorsedId,
    skill_tag: skillTag,
    note,
  });

  if (error) return { data: null, error: error.message };
  await logGrowthEvent(supabase, user.id, "founder_endorsed", "profile", endorsedId, { skillTag });

  revalidatePath("/dashboard/founders");
  return { data: { ok: true }, error: null };
}

export async function requestWarmIntro(formData: FormData): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const raw = {
    connector_id: String(formData.get("connector_id") || "").trim(),
    target_profile_id: String(formData.get("target_profile_id") || "").trim(),
    message: String(formData.get("message") || "").trim(),
  };
  const parsed = warmIntroInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0]?.message || "Invalid intro request" };
  }
  const connectorId = parsed.data.connector_id;
  const targetProfileId = parsed.data.target_profile_id;
  const message = parsed.data.message;

  const supabase = await createClient();
  const { error } = await (supabase as any).from("warm_intros").insert({
    requester_id: user.id,
    connector_id: connectorId,
    target_profile_id: targetProfileId,
    message,
  });

  if (error) return { data: null, error: error.message };
  await logGrowthEvent(supabase, user.id, "warm_intro_requested", "profile", targetProfileId, {
    connectorId,
  });
  revalidatePath("/dashboard/warm-intros");
  return { data: { ok: true }, error: null };
}

export async function updateMatchStatus(id: string, status: "accepted" | "dismissed" | "contacted") {
  const user = await getCurrentUser();
  if (!user) return;

  const supabase = await createClient();
  await (supabase as any).from("match_recommendations").update({ status }).eq("id", id).eq("profile_id", user.id);
  await logGrowthEvent(supabase, user.id, "match_status_updated", "match", id, { status });
  revalidatePath("/dashboard/matches");
}

export async function correctMatch(id: string, feedback: string) {
  const user = await getCurrentUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = await createClient();
  // Update match status to dismissed and append feedback to reasons to inform future AI context
  const { data: match } = await (supabase as any).from("match_recommendations").select("reasons").eq("id", id).single();
  const oldReasons = match?.reasons || [];
  
  await (supabase as any).from("match_recommendations").update({ 
    status: "dismissed",
    reasons: [...oldReasons, `User Correction: ${feedback}`]
  }).eq("id", id).eq("profile_id", user.id);

  await logGrowthEvent(supabase, user.id, "match_corrected", "match", id, { feedback });
  revalidatePath("/dashboard/matches");
  return { ok: true };
}

export async function joinChallenge(challengeId: string): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const supabase = await createClient();
  const { error } = await (supabase as any).from("challenge_entries").insert({
    challenge_id: challengeId,
    profile_id: user.id,
  });

  if (error) return { data: null, error: error.message };
  await logGrowthEvent(supabase, user.id, "challenge_joined", "challenge", challengeId);
  revalidatePath("/dashboard/challenges");
  return { data: { ok: true }, error: null };
}

export async function generateAiFounderAsset(formData: FormData): Promise<ActionResult<{ output: string; assetId: string }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const supabase = await createClient();
  // Enforce Builder billing tier limits (3 documents max)
  const { data: profile } = await supabase
    .from("profiles")
    .select("billing_tier")
    .eq("id", user.id)
    .single();

  const billingTier = (profile as any)?.billing_tier || "builder";
  if (billingTier === "builder") {
    const { count, error: countError } = await supabase
      .from("founder_assets")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", user.id);

    if (countError) {
      console.error("Failed to check asset limit:", countError);
    } else if (count !== null && count >= 3) {
      return { 
        data: null, 
        error: "LIMIT_REACHED: AI Workspace document limit (3 documents) reached for Builder tier. Please upgrade to unlock unlimited documents!" 
      };
    }
  }

  const raw = {
    tool: String(formData.get("tool") || "").trim(),
    context: String(formData.get("context") || "").trim(),
  };
  const parsed = aiToolInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0]?.message || "Invalid AI request" };
  }
  const tool = parsed.data.tool;
  const context = parsed.data.context;

  const prompt = `You are a startup operator AI. Generate a high-signal ${tool} output.
Context:\n${context}\n\nRequirements:\n- practical\n- concise\n- execution-focused\n- include bullet points and next 3 steps`;

  const output = await generateAiTextWithFallback(prompt, "You are a concise startup operator AI.", {
    maxOutputTokens: 900,
  }, tool, context);

  const title = `${tool.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")} (${new Date().toLocaleDateString()})`;

  const asset = await assetRepository.createAsset({
    profile_id: user.id,
    startup_id: null,
    tool,
    title,
    context,
    output,
    is_public: false,
  });

  revalidatePath("/dashboard/ai-tools");
  return { data: { output, assetId: asset.id }, error: null };
}

export async function createDistributionCampaign(formData: FormData): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const rawChannels = String(formData.get("channels") || "");
  const raw = {
    title: String(formData.get("title") || "").trim(),
    content_angle: String(formData.get("content_angle") || "").trim(),
    channels: rawChannels
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean),
    startup_id: String(formData.get("startup_id") || "").trim(),
  };
  const parsed = distributionCampaignInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0]?.message || "Invalid campaign input" };
  }

  const supabase = await createClient();
  const { error } = await (supabase as any).from("distribution_campaigns").insert({
    profile_id: user.id,
    startup_id: parsed.data.startup_id || null,
    title: parsed.data.title,
    content_angle: parsed.data.content_angle,
    channels: parsed.data.channels,
    status: "draft",
  });

  if (error) return { data: null, error: error.message };
  await logGrowthEvent(supabase, user.id, "distribution_campaign_created", "campaign");
  revalidatePath("/dashboard/distribution");
  return { data: { ok: true }, error: null };
}

export async function createRoadmapItem(formData: FormData): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const raw = {
    startup_id: String(formData.get("startup_id") || "").trim(),
    title: String(formData.get("title") || "").trim(),
    description: String(formData.get("description") || "").trim(),
    status: String(formData.get("status") || "planned").trim(),
    target_date: String(formData.get("target_date") || "").trim(),
  };
  const parsed = roadmapItemInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0]?.message || "Invalid roadmap item input" };
  }

  const supabase = await createClient();
  const { error } = await (supabase as any).from("startup_roadmap_items").insert({
    startup_id: parsed.data.startup_id,
    owner_id: user.id,
    title: parsed.data.title,
    description: parsed.data.description || null,
    status: parsed.data.status,
    target_date: parsed.data.target_date || null,
  });

  if (error) return { data: null, error: error.message };
  await logGrowthEvent(supabase, user.id, "roadmap_item_created", "roadmap_item", undefined, {
    startup_id: parsed.data.startup_id,
    status: parsed.data.status,
  });
  revalidatePath("/dashboard/roadmap");
  return { data: { ok: true }, error: null };
}

export async function generateWeeklyIntroSuggestions(): Promise<ActionResult<{ created: number }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const supabase = await createClient();
  const weekStart = startOfWeek().toISOString().slice(0, 10);

  const { data: matches, error } = await supabase
    .from("match_recommendations")
    .select("id, target_profile_id, reasons, score")
    .eq("profile_id", user.id)
    .eq("status", "new")
    .not("target_profile_id", "is", null)
    .order("score", { ascending: false })
    .limit(5);

  if (error) return { data: null, error: error.message };
  const matchRows = (matches as any[]) || [];
  if (matchRows.length === 0) {
    return { data: { created: 0 }, error: null };
  }

  let created = 0;
  for (const match of matchRows) {
    const insert = await (supabase as any).from("weekly_intro_suggestions").upsert(
      {
        profile_id: user.id,
        target_profile_id: match.target_profile_id,
        source_match_id: match.id,
        reason: Array.isArray(match.reasons) && match.reasons.length > 0 ? match.reasons[0] : "High fit match this week",
        week_start: weekStart,
        status: "new",
      },
      { onConflict: "profile_id,target_profile_id,week_start" }
    );
    if (!insert.error) created += 1;
  }

  await logGrowthEvent(supabase, user.id, "weekly_intro_suggestions_generated", "profile", user.id, { created, weekStart });
  revalidatePath("/dashboard/warm-intros");
  revalidatePath("/dashboard/insights");
  return { data: { created }, error: null };
}

export async function updateWeeklyIntroSuggestionStatus(
  suggestionId: string,
  status: "contacted" | "dismissed"
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  const supabase = await createClient();
  await (supabase as any)
    .from("weekly_intro_suggestions")
    .update({ status })
    .eq("id", suggestionId)
    .eq("profile_id", user.id);
  await logGrowthEvent(supabase, user.id, "weekly_intro_suggestion_updated", "weekly_intro_suggestion", suggestionId, { status });
  revalidatePath("/dashboard/insights");
}

export async function addBuildLogWithState(
  _prevState: GrowthFormState,
  formData: FormData
): Promise<GrowthFormState> {
  const result = await addBuildLog(formData);
  if (result.error) return { status: "error", message: result.error };
  return { status: "success", message: "Build log published." };
}

export async function requestWarmIntroWithState(
  _prevState: GrowthFormState,
  formData: FormData
): Promise<GrowthFormState> {
  const result = await requestWarmIntro(formData);
  if (result.error) return { status: "error", message: result.error };
  return { status: "success", message: "Warm intro requested." };
}

export async function generateAiFounderAssetWithState(
  _prevState: GrowthFormState,
  formData: FormData
): Promise<GrowthFormState> {
  const result = await generateAiFounderAsset(formData);
  if (result.error || !result.data) return { status: "error", message: result.error || "Generation failed" };
  return {
    status: "success",
    message: "Generated successfully.",
    output: result.data.output,
    assetId: result.data.assetId,
  };
}

export async function createDistributionCampaignWithState(
  _prevState: GrowthFormState,
  formData: FormData
): Promise<GrowthFormState> {
  const result = await createDistributionCampaign(formData);
  if (result.error) return { status: "error", message: result.error };
  return { status: "success", message: "Distribution campaign created." };
}

export async function createRoadmapItemWithState(
  _prevState: GrowthFormState,
  formData: FormData
): Promise<GrowthFormState> {
  const result = await createRoadmapItem(formData);
  if (result.error) return { status: "error", message: result.error };
  return { status: "success", message: "Roadmap item added." };
}

export async function generateWeeklyIntroSuggestionsWithState(
  _prevState: GrowthFormState
): Promise<GrowthFormState> {
  const result = await generateWeeklyIntroSuggestions();
  if (result.error || !result.data) {
    return { status: "error", message: result.error || "Could not generate suggestions" };
  }
  return {
    status: "success",
    message:
      result.data.created > 0
        ? `Generated ${result.data.created} weekly intro suggestions.`
        : "No eligible matches available this week.",
  };
}

export async function regenerateMatchesForUser(
  userId: string
): Promise<{ success: boolean; createdCount: number; error: string | null }> {
  try {
    const adminSupabase = await createAdminClient();

    // 1. Fetch current user's profile and tags
    const { data: userProfileRaw, error: userError } = await adminSupabase
      .from("profiles")
      .select(`
        *,
        tags:profile_tags!profile_id(
          tag:tags(*)
        )
      `)
      .eq("id", userId)
      .single();

    if (userError || !userProfileRaw) {
      return { success: false, createdCount: 0, error: userError?.message || "Profile not found" };
    }

    const userProfile = userProfileRaw as any;
    const userTags = (userProfile.tags as any[])?.map((t: any) => t.tag?.name).filter(Boolean) || [];
    const userSignal = {
      id: userProfile.id,
      role: userProfile.role as "founder" | "investor" | "candidate",
      bio: userProfile.bio,
      location: userProfile.location,
      open_to_connect: userProfile.open_to_connect ?? true,
      full_name: userProfile.full_name,
      website: userProfile.website,
      linkedin_url: userProfile.linkedin_url,
      twitter_handle: userProfile.twitter_handle,
      tags: userTags,
    };

    // 2. Fetch all other profiles in the database
    const { data: otherProfilesRaw, error: othersError } = await adminSupabase
      .from("profiles")
      .select(`
        *,
        tags:profile_tags!profile_id(
          tag:tags(*)
        )
      `)
      .neq("id", userId);

    if (othersError) {
      return { success: false, createdCount: 0, error: othersError.message };
    }

    const otherProfiles = (otherProfilesRaw as any[]) || [];

    // 3. Fetch all published startups
    const { data: startupsRaw, error: startupsError } = await adminSupabase
      .from("startups")
      .select(`
        *,
        tags:startup_tags!startup_id(
          tag:tags(*)
        )
      `)
      .neq("owner_id", userId)
      .eq("is_published", true);

    if (startupsError) {
      return { success: false, createdCount: 0, error: startupsError.message };
    }

    const startups = (startupsRaw as any[]) || [];

    // 4. Score all other profiles
    const profileMatches = (otherProfiles || []).map((other: any) => {
      const otherTags = (other.tags as any[])?.map((t: any) => t.tag?.name).filter(Boolean) || [];
      const otherSignal = {
        id: other.id,
        role: other.role as "founder" | "investor" | "candidate",
        bio: other.bio,
        location: other.location,
        open_to_connect: other.open_to_connect ?? true,
        full_name: other.full_name,
        website: other.website,
        linkedin_url: other.linkedin_url,
        twitter_handle: other.twitter_handle,
        tags: otherTags,
      };

      const fitResult = platformIntelligenceService.scoreFounderMatch(userSignal, otherSignal);

      // Determine match type
      let match_type = "founder_founder";
      if (userSignal.role === "founder" && otherSignal.role === "candidate") {
        match_type = "founder_talent";
      } else if (userSignal.role === "candidate" && otherSignal.role === "founder") {
        match_type = "founder_talent";
      } else if (userSignal.role === "founder" && otherSignal.role === "investor") {
        match_type = "founder_investor";
      } else if (userSignal.role === "investor" && otherSignal.role === "founder") {
        match_type = "founder_investor";
      }

      return {
        profile_id: userId,
        target_profile_id: other.id,
        target_startup_id: null,
        match_type,
        score: fitResult.score * 100,
        reasons: fitResult.reasons,
        status: "new" as const,
      };
    });

    // 5. Score all startups
    const startupMatches = (startups || []).map((startup: any) => {
      const startupTags = (startup.tags as any[])?.map((t: any) => t.tag?.name).filter(Boolean) || [];
      const startupSignal = {
        id: startup.id,
        name: startup.name,
        tagline: startup.tagline,
        description: startup.description,
        industry: startup.industry,
        stage: startup.stage as "idea" | "pre-seed" | "seed" | "series-a" | "series-b" | "growth" | null,
        location: startup.location || null,
        tags: startupTags,
        open_jobs_count: 0,
        member_count: 1,
        is_published: startup.is_published,
      };

      const fitResult = platformIntelligenceService.scoreStartupMatch(userSignal, startupSignal);

      let match_type = "startup_talent";
      if (userSignal.role === "founder") {
        match_type = "startup_advisor";
      }

      return {
        profile_id: userId,
        target_profile_id: null,
        target_startup_id: startup.id,
        match_type,
        score: fitResult.score * 100,
        reasons: fitResult.reasons,
        status: "new" as const,
      };
    });

    // 6. Combine and sort all matches by score descending with diversity constraint
    const combinedMatches = [...profileMatches, ...startupMatches].filter((m) => m.score > 25);
    const allMatches = applyDiversityConstraint(combinedMatches, 15);

    // 7. Clear out existing 'new' matches to avoid duplicates
    await adminSupabase
      .from("match_recommendations")
      .delete()
      .eq("profile_id", userId)
      .eq("status", "new");

    // 8. Insert new recommendations
    if (allMatches.length > 0) {
      const { error: insertError } = await (adminSupabase as any)
        .from("match_recommendations")
        .insert(allMatches);

      if (insertError) {
        return { success: false, createdCount: 0, error: insertError.message };
      }
    }

    // 9. Log growth event
    await logGrowthEvent(adminSupabase as any, userId, "matches_regenerated", "profile", userId, { count: allMatches.length });

    return { success: true, createdCount: allMatches.length, error: null };
  } catch (err: any) {
    console.error("Match regeneration failed:", err);
    return { success: false, createdCount: 0, error: err.message || "Unknown error occurred" };
  }
}

export async function regenerateMyMatches(): Promise<ActionResult<{ created: number }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const result = await regenerateMatchesForUser(user.id);
  if (!result.success) {
    return { data: null, error: result.error || "Calibrate failed" };
  }

  revalidatePath("/dashboard/matches");
  revalidatePath("/dashboard");
  return { data: { created: result.createdCount }, error: null };
}

export async function updateAiFounderAsset(
  id: string,
  title: string,
  output: string
): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    await assetRepository.updateAsset(id, { title, output });
    revalidatePath("/dashboard/ai-tools");
    return { data: { ok: true }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || "Failed to update asset" };
  }
}

export async function toggleAiFounderAssetPublic(
  id: string,
  isPublic: boolean
): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    await assetRepository.updateAsset(id, { is_public: isPublic });
    revalidatePath("/dashboard/ai-tools");
    return { data: { ok: true }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || "Failed to update asset visibility" };
  }
}

export async function deleteAiFounderAsset(id: string): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    await assetRepository.deleteAsset(id);
    revalidatePath("/dashboard/ai-tools");
    return { data: { ok: true }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || "Failed to delete asset" };
  }
}

export async function refineAiFounderAsset(
  id: string,
  instruction: string
): Promise<ActionResult<{ output: string }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const asset = await assetRepository.getAssetById(id);
    if (!asset || asset.profile_id !== user.id) {
      return { data: null, error: "Asset not found" };
    }

    const prompt = `You are a startup operator AI. We have a document of type ${asset.tool} titled "${asset.title}".
Current Content:
${asset.output}

Refinement request: ${instruction}

Update the content while preserving the core context and format. Return the updated markdown text. Do not add any introductory or concluding text, only return the updated document content.`;

    const newOutput = await generateAiTextWithFallback(prompt, "You are a concise startup operator AI.", {
      maxOutputTokens: 900,
    });

    await assetRepository.updateAsset(id, { output: newOutput });
    revalidatePath("/dashboard/ai-tools");
    return { data: { output: newOutput }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || "Refinement failed" };
  }
}

export async function draftAiOutreachMessage(matchId: string): Promise<ActionResult<{ draft: string }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const supabase = (await createClient()) as any;
    
    // 1. Fetch match
    const { data: match, error: matchError } = await supabase
      .from("match_recommendations")
      .select("*")
      .eq("id", matchId)
      .eq("profile_id", user.id)
      .single();

    if (matchError || !match) return { data: null, error: "Match not found" };
    if (!match.target_profile_id) return { data: null, error: "Target profile not found for outreach" };

    // 2. Fetch matched profile
    const { data: targetProfile, error: targetError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", match.target_profile_id)
      .single();

    if (targetError || !targetProfile) return { data: null, error: "Target profile not found" };

    // 3. Fetch tags for both profiles
    const [senderTagsRes, targetTagsRes] = await Promise.all([
      supabase.from("profile_tags").select("tag_id, tags(name)").eq("profile_id", user.id),
      supabase.from("profile_tags").select("tag_id, tags(name)").eq("profile_id", match.target_profile_id),
    ]);

    const senderTags = (senderTagsRes.data || []).map((t: any) => t.tags?.name).filter(Boolean);
    const targetTags = (targetTagsRes.data || []).map((t: any) => t.tags?.name).filter(Boolean);

    // 4. Generate outreach via AI provider
    const prompt = `You are an elite cofounder matching assistant. Draft a hyper-personalized, compelling outreach message.
Sender Name: ${user.full_name || user.username}
Sender Bio: ${user.bio || "None"}
Sender Skills: ${senderTags.join(", ") || "None"}

Recipient Name: ${targetProfile.full_name || targetProfile.username}
Recipient Bio: ${targetProfile.bio || "None"}
Recipient Skills: ${targetTags.join(", ") || "None"}

Synergy Fit Reasons: ${Array.isArray(match.reasons) ? match.reasons.join(", ") : "Complementary expertise"}
Match Type: ${match.match_type}

Requirements:
- Keep it under 80 words.
- Sound natural, friendly, non-generic, and developer-friendly.
- Mention how your skills or interests align or match.
- Ask a soft question about their current focus to kick off the thread.`;

    const draft = (
      await generateAiTextWithFallback(prompt, "You draft short, warm networking messages.", {
        maxOutputTokens: 250,
      })
    ).trim();

    return { data: { draft }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || "Failed to draft outreach" };
  }
}

export async function sendAiOutreachMessage(
  matchId: string,
  customMessage: string
): Promise<ActionResult<{ threadId: string }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const supabase = (await createClient()) as any;
    
    // 1. Fetch match
    const { data: match, error: matchError } = await supabase
      .from("match_recommendations")
      .select("*")
      .eq("id", matchId)
      .eq("profile_id", user.id)
      .single();

    if (matchError || !match) return { data: null, error: "Match not found" };
    if (!match.target_profile_id) return { data: null, error: "Target profile not found" };

    const targetUserId = match.target_profile_id;

    // 2. Accept connection in match table
    await supabase
      .from("match_recommendations")
      .update({ status: "accepted" })
      .eq("id", matchId);

    // Also insert connection if not exists
    const { data: existingConnection } = await supabase
      .from("connections")
      .select("id")
      .or(`and(requester_id.eq.${user.id},addressee_id.eq.${targetUserId}),and(requester_id.eq.${targetUserId},addressee_id.eq.${user.id})`)
      .maybeSingle();

    if (!existingConnection) {
      await supabase.from("connections").insert({
        requester_id: user.id,
        addressee_id: targetUserId,
        status: "accepted",
      });
    }

    // 3. Find or Create conversation thread
    const threadId = await findOrCreateThread(user.id, targetUserId);

    // 4. Send message
    const adminSupabase = await createAdminClient();
    const { error: msgErr } = await (adminSupabase as any).from("messages").insert({
      thread_id: threadId,
      sender_id: user.id,
      body: customMessage,
    });

    if (msgErr) return { data: null, error: msgErr.message };

    // 5. Update thread updated_at
    await (adminSupabase as any)
      .from("message_threads")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", threadId);

    // 6. Create Notification
    const { data: senderProfile } = await supabase
      .from("profiles")
      .select("full_name, username, avatar_url")
      .eq("id", user.id)
      .single();

    const notificationError = await createNotification({
      recipient_id: targetUserId,
      type: "new_message",
      payload: {
        actor_name: senderProfile?.full_name,
        actor_username: senderProfile?.username,
        actor_avatar: senderProfile?.avatar_url,
        thread_id: threadId,
      },
    });
    if (notificationError) return { data: null, error: notificationError };

    revalidatePath("/dashboard/matches");
    revalidatePath("/dashboard/messages");
    revalidatePath(`/dashboard/messages/${threadId}`);
    return { data: { threadId }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || "Failed to establish connection" };
  }
}

export async function updateRoadmapItemStatus(
  itemId: string,
  status: 'planned' | 'in_progress' | 'done' | 'blocked'
): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const supabase = await createClient();

    // Verify ownership of the roadmap item
    const { data: item, error: fetchError } = await supabase
      .from("startup_roadmap_items")
      .select("owner_id")
      .eq("id", itemId)
      .single();

    if (fetchError || !item) {
      return { data: null, error: "Roadmap item not found" };
    }

    if (item.owner_id !== user.id) {
      return { data: null, error: "Not authorized" };
    }

    const { error } = await supabase
      .from("startup_roadmap_items")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", itemId);

    if (error) throw error;

    revalidatePath("/dashboard/roadmap");
    return { data: { ok: true }, error: null };
  } catch (error: any) {
    console.error("updateRoadmapItemStatus error:", error);
    return { data: null, error: error.message };
  }
}

export async function deleteRoadmapItem(
  itemId: string
): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const supabase = await createClient();

    // Verify ownership of the roadmap item
    const { data: item, error: fetchError } = await supabase
      .from("startup_roadmap_items")
      .select("owner_id")
      .eq("id", itemId)
      .single();

    if (fetchError || !item) {
      return { data: null, error: "Roadmap item not found" };
    }

    if (item.owner_id !== user.id) {
      return { data: null, error: "Not authorized" };
    }

    const { error } = await supabase
      .from("startup_roadmap_items")
      .delete()
      .eq("id", itemId);

    if (error) throw error;

    revalidatePath("/dashboard/roadmap");
    return { data: { ok: true }, error: null };
  } catch (error: any) {
    console.error("deleteRoadmapItem error:", error);
    return { data: null, error: error.message };
  }
}

function applyDiversityConstraint(
  matches: Array<{ match_type: string; score: number; [key: string]: any }>,
  limit: number
): typeof matches {
  const byType = new Map<string, typeof matches>();
  for (const m of matches) {
    const arr = byType.get(m.match_type) || [];
    arr.push(m);
    byType.set(m.match_type, arr);
  }
  
  const result: typeof matches = [];
  const types = [...byType.keys()];
  let round = 0;
  
  while (result.length < limit) {
    let added = false;
    for (const type of types) {
      const arr = byType.get(type)!;
      if (round < arr.length) {
        result.push(arr[round]);
        added = true;
        if (result.length >= limit) break;
      }
    }
    if (!added) break;
    round++;
  }
  
  return result.sort((a, b) => b.score - a.score);
}

export async function getFounderInsights(): Promise<ActionResult<{
  buildStreak: number;
  streakPercentile: string;
  networkGrowthRate: number;
  engagementMultiplier: number;
  insights: string[];
}>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const supabase = await createClient();

    // 1. Fetch user's build streak and all scores for percentile
    const { data: scoresData } = await supabase
      .from("founder_scores")
      .select("profile_id, score, build_streak_days");

    const allScores = scoresData?.map(s => s.score) || [];
    const userScoreRow = scoresData?.find(s => s.profile_id === user.id) || { score: 0, build_streak_days: 0 };
    const userScore = userScoreRow.score;
    const buildStreak = userScoreRow.build_streak_days;

    // Calculate percentile
    let percentileVal = 100;
    if (allScores.length > 0) {
      const below = allScores.filter(s => s < userScore).length;
      const equal = allScores.filter(s => s === userScore).length;
      percentileVal = Math.round(((below + 0.5 * equal) / allScores.length) * 100);
    }
    const streakPercentile = `top ${Math.max(1, 100 - percentileVal)}%`;

    // 2. Count connections in last 30 days vs previous 30 days
    const now = new Date();
    const date30 = new Date(); date30.setDate(now.getDate() - 30);
    const date60 = new Date(); date60.setDate(now.getDate() - 60);

    const { count: connRecent } = await supabase
      .from("connections")
      .select("id", { count: "exact", head: true })
      .eq("status", "accepted")
      .gte("created_at", date30.toISOString())
      .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`);

    const { count: connPrev } = await supabase
      .from("connections")
      .select("id", { count: "exact", head: true })
      .eq("status", "accepted")
      .lt("created_at", date30.toISOString())
      .gte("created_at", date60.toISOString())
      .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`);

    const recentCount = connRecent || 0;
    const prevCount = connPrev || 0;
    let networkGrowthRate = 0;
    if (prevCount > 0) {
      networkGrowthRate = Math.round(((recentCount - prevCount) / prevCount) * 100);
    } else if (recentCount > 0) {
      networkGrowthRate = 100;
    }

    // 3. Count engagement on user posts vs platform average
    const { data: userPosts } = await supabase
      .from("posts")
      .select("likes_count, comments_count")
      .eq("author_id", user.id)
      .limit(10);

    const { data: allPosts } = await supabase
      .from("posts")
      .select("likes_count, comments_count")
      .limit(100);

    const calcAvgEngagement = (postsArr: any[]) => {
      if (!postsArr || postsArr.length === 0) return 0;
      const sum = postsArr.reduce((s, p) => s + (p.likes_count ?? 0) + (p.comments_count ?? 0) * 2, 0);
      return sum / postsArr.length;
    };

    const userAvg = calcAvgEngagement(userPosts || []);
    const platformAvg = calcAvgEngagement(allPosts || []);
    const engagementMultiplier = platformAvg === 0 ? 1 : Math.round((userAvg / platformAvg) * 10) / 10;

    // 4. Generate insights
    const insights: string[] = [];
    if (buildStreak > 0) {
      insights.push(`Your build streak is ${buildStreak} days — putting you in the ${streakPercentile} of active founders!`);
    } else {
      insights.push("You haven't posted a build log recently. Start a streak to increase your network visibility!");
    }

    if (networkGrowthRate > 0) {
      insights.push(`Your network connections grew by ${networkGrowthRate}% in the last 30 days.`);
    } else if (recentCount > 0) {
      insights.push(`You added ${recentCount} new connection${recentCount > 1 ? 's' : ''} to your network this month.`);
    } else {
      insights.push("Your network growth was quiet this month. Try sending out intro messages to recommended matches.");
    }

    if (engagementMultiplier > 1.2) {
      insights.push(`Your posts receive ${engagementMultiplier}x more engagement than the platform average.`);
    }

    // Day of week activity insight
    const { data: buildLogs } = await supabase
      .from("build_logs")
      .select("created_at")
      .eq("profile_id", user.id)
      .limit(50);

    if (buildLogs && buildLogs.length > 0) {
      const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const dayCounts = new Array(7).fill(0);
      for (const log of buildLogs) {
        if (log.created_at) {
          const d = new Date(log.created_at).getDay();
          dayCounts[d]++;
        }
      }
      let maxDayIdx = 0;
      let maxCount = 0;
      for (let i = 0; i < 7; i++) {
        if (dayCounts[i] > maxCount) {
          maxCount = dayCounts[i];
          maxDayIdx = i;
        }
      }
      insights.push(`You've been most active on ${days[maxDayIdx]}s.`);
    }

    return {
      data: {
        buildStreak,
        streakPercentile,
        networkGrowthRate,
        engagementMultiplier,
        insights
      },
      error: null
    };
  } catch (error: any) {
    console.error("getFounderInsights error:", error);
    return { data: null, error: error.message };
  }
}

export async function getLiveOpportunities(): Promise<ActionResult<{
  hackathons: Array<{ title: string; url: string; tagline: string; prize: string; date: string }>;
  hnStories: Array<{ title: string; url: string; points: number; author: string; comments: number; date: string }>;
}>> {
  try {
    let hackathons: any[] = [];
    try {
      const devpostRes = await fetch("https://devpost.com/api/hackathons?status%5B%5D=open&per_page=10", {
        headers: { "Accept": "application/json" },
        next: { revalidate: 3600 }
      });
      if (devpostRes.ok) {
        const devpostData = await devpostRes.json();
        hackathons = (devpostData.hackathons || []).map((h: any) => ({
          title: h.title,
          url: h.url,
          tagline: h.tagline,
          prize: h.prizes_total || "N/A",
          date: h.submission_period_dates || "Active",
        }));
      }
    } catch (e) {
      console.error("Failed to fetch Devpost hackathons, using fallback:", e);
    }

    if (hackathons.length === 0) {
      hackathons = [
        {
          title: "Google Gemini API Global Hackathon",
          url: "https://google-gemini.devpost.com/",
          tagline: "Build next-generation multimodal applications using Gemini 1.5 & 2.5 Flash",
          prize: "$100,000",
          date: "Ongoing - Aug 2026",
        },
        {
          title: "AWS AI Agent Hackathon",
          url: "https://aws-agent-hackathon.devpost.com/",
          tagline: "Build next-gen AI Agents using Amazon Bedrock and AWS services",
          prize: "$50,000",
          date: "Active",
        },
        {
          title: "Meta Llama 3 Hackathon",
          url: "https://llama3-hackathon.devpost.com/",
          tagline: "Unleash open-source LLMs to solve complex local problems",
          prize: "$75,000",
          date: "Upcoming",
        }
      ];
    }

    let hnStories: any[] = [];
    try {
      const hnRes = await fetch("https://hn.algolia.com/api/v1/search?query=startup&tags=story&hitsPerPage=10", {
        next: { revalidate: 1800 }
      });
      if (hnRes.ok) {
        const hnData = await hnRes.json();
        hnStories = (hnData.hits || []).map((hit: any) => ({
          title: hit.title,
          url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
          points: hit.points || 0,
          author: hit.author || "anonymous",
          comments: hit.num_comments || 0,
          date: hit.created_at,
        }));
      }
    } catch (e) {
      console.error("Failed to fetch Hacker News stories:", e);
    }

    if (hnStories.length < 5) {
      try {
        const devToRes = await fetch("https://dev.to/api/articles?tag=startup&per_page=10", {
          next: { revalidate: 1800 }
        });
        if (devToRes.ok) {
          const devToData = await devToRes.json();
          const devToStories = (devToData || []).map((art: any) => ({
            title: art.title,
            url: art.url,
            points: art.public_reactions_count || 0,
            author: art.user?.username || art.user?.name || "dev.to",
            comments: art.comments_count || 0,
            date: art.published_at,
          }));
          hnStories = [...hnStories, ...devToStories].slice(0, 10);
        }
      } catch (e) {
        console.error("Failed to fetch Dev.to articles:", e);
      }
    }

    return {
      data: {
        hackathons,
        hnStories,
      },
      error: null
    };
  } catch (error: any) {
    console.error("getLiveOpportunities error:", error);
    return { data: null, error: error.message };
  }
}

export async function syncTelemetry(
  integrationType: "github" | "stripe" | "linear" | "figma" | "posthog",
  metrics: {
    githubCommitsCount?: number;
    linearTicketsCompleted?: number;
    stripeRevenueUsd?: number;
    revenueGrowthRate?: number;
    figmaScreenshotsCount?: number;
  }
): Promise<ActionResult<{ score: number }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const supabase = await createClient();

  // 1. Fetch current scores
  const { data: scoreRow } = await supabase
    .from("founder_scores")
    .select("*")
    .eq("profile_id", user.id)
    .maybeSingle();

  const currentCommits = (scoreRow as any)?.github_commits_count ?? 0;
  const currentTickets = (scoreRow as any)?.linear_tickets_completed ?? 0;
  const currentRevenue = Number((scoreRow as any)?.stripe_revenue_usd ?? 0);
  const currentGrowth = Number((scoreRow as any)?.revenue_growth_rate ?? 0);

  const nextCommits = currentCommits + (metrics.githubCommitsCount ?? 0);
  const nextTickets = currentTickets + (metrics.linearTicketsCompleted ?? 0);
  const nextRevenue = currentRevenue + (metrics.stripeRevenueUsd ?? 0);
  const nextGrowth = metrics.revenueGrowthRate !== undefined ? metrics.revenueGrowthRate : currentGrowth;

  // Update in founder_scores table first so refreshFounderScore selects the new values
  await (supabase as any).from("founder_scores").upsert({
    profile_id: user.id,
    github_commits_count: nextCommits,
    linear_tickets_completed: nextTickets,
    stripe_revenue_usd: nextRevenue,
    revenue_growth_rate: nextGrowth,
    score: (scoreRow as any)?.score ?? 0,
    launches_count: (scoreRow as any)?.launches_count ?? 0,
    successful_hires_count: (scoreRow as any)?.successful_hires_count ?? 0,
    endorsements_count: (scoreRow as any)?.endorsements_count ?? 0,
    collaborations_count: (scoreRow as any)?.collaborations_count ?? 0,
    open_source_points: (scoreRow as any)?.open_source_points ?? 0,
    build_streak_days: (scoreRow as any)?.build_streak_days ?? 0,
  });

  // 2. Refresh score
  const refreshRes = await refreshFounderScore();
  if (refreshRes.error || !refreshRes.data) {
    return { data: null, error: refreshRes.error || "Failed to refresh score" };
  }

  // 3. Insert an automated telemetry build log on the feed
  let logTitle = "";
  let logBody = "";
  let logStage = "mvp";

  if (integrationType === "github" && metrics.githubCommitsCount) {
    logTitle = `Pushed ${metrics.githubCommitsCount} commits to GitHub`;
    logBody = `Automated telemetry sync: Codebase velocity update. Successfully synced ${metrics.githubCommitsCount} commits to the main repository branches. Total commits now: ${nextCommits}.`;
    logStage = "users";
  } else if (integrationType === "stripe" && metrics.stripeRevenueUsd) {
    logTitle = `Crossed Stripe milestone: +$${metrics.stripeRevenueUsd}`;
    logBody = `Automated telemetry sync: Revenue milestone update. Account registered a transaction of $${metrics.stripeRevenueUsd} USD. Total Stripe revenue: $${nextRevenue} USD. Growth rate updated to ${nextGrowth}%.`;
    logStage = "revenue";
  } else if (integrationType === "linear" && metrics.linearTicketsCompleted) {
    logTitle = `Resolved ${metrics.linearTicketsCompleted} tickets on Linear`;
    logBody = `Automated telemetry sync: Project management update. Completed ${metrics.linearTicketsCompleted} development sprints and backlog items. Total completed tickets: ${nextTickets}.`;
    logStage = "users";
  } else if (integrationType === "figma" && metrics.figmaScreenshotsCount) {
    logTitle = `Published ${metrics.figmaScreenshotsCount} design frames on Figma`;
    logBody = `Automated telemetry sync: Design layout update. Synced new asset frames and interface screens to the project layout workspace.`;
    logStage = "idea";
  } else {
    logTitle = `Telemetry Sync: Active Integration`;
    logBody = `Synced metrics for ${integrationType} integration in background operational workflow.`;
  }

  // 3. Create the telemetry signature for PostCard to parse
  let poeTag = `[PoE:${integrationType}`;
  if (integrationType === "github") {
    poeTag += `:${metrics.githubCommitsCount}:${nextCommits}`;
  } else if (integrationType === "stripe") {
    poeTag += `:${metrics.stripeRevenueUsd}:${nextGrowth}:${nextRevenue}`;
  } else if (integrationType === "linear") {
    poeTag += `:${metrics.linearTicketsCompleted}:${nextTickets}`;
  } else if (integrationType === "figma") {
    poeTag += `:${metrics.figmaScreenshotsCount}`;
  }
  poeTag += "] ";

  await (supabase as any).from("build_logs").insert({
    profile_id: user.id,
    title: logTitle,
    body: logBody,
    stage: logStage,
    metric_name: integrationType,
    metric_value: metrics.githubCommitsCount || metrics.stripeRevenueUsd || metrics.linearTicketsCompleted || null,
    visibility: "public",
  });

  // Insert into social feed posts table
  await supabase.from("posts").insert({
    author_id: user.id,
    content: `${poeTag}${logTitle}\n\n${logBody}`,
    type: "update",
    is_public: true,
  });

  revalidatePath("/dashboard/feed");
  revalidatePath("/dashboard/founder-score");

  return { data: { score: refreshRes.data.score }, error: null };
}

export async function getTelemetryIntegrations() {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await (supabase as any)
    .from("telemetry_integrations")
    .select("*")
    .eq("profile_id", user.id)
    .maybeSingle();
  return data || null;
}

export async function saveTelemetryIntegrations(formData: FormData): Promise<ActionResult<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const github_repo = String(formData.get("github_repo") || "").trim();
  const linear_project_id = String(formData.get("linear_project_id") || "").trim();
  const stripe_account_id = String(formData.get("stripe_account_id") || "").trim();
  const figma_file_id = String(formData.get("figma_file_id") || "").trim();
  const posthog_project_id = String(formData.get("posthog_project_id") || "").trim();
  const is_active = formData.get("is_active") === "true" || formData.get("is_active") === "on";

  const supabase = await createClient();
  const { error } = await (supabase as any)
    .from("telemetry_integrations")
    .upsert({
      profile_id: user.id,
      github_repo: github_repo || null,
      linear_project_id: linear_project_id || null,
      stripe_account_id: stripe_account_id || null,
      figma_file_id: figma_file_id || null,
      posthog_project_id: posthog_project_id || null,
      is_active,
    }, { onConflict: "profile_id" });

  if (error) return { data: null, error: error.message };

  revalidatePath("/dashboard/settings");
  return { data: { ok: true }, error: null };
}


