"use server";

import { createClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { platformIntelligenceService } from "@/src/config/dependencies";
import { getEffectiveGeminiApiKey, getEffectiveOpenAiApiKey } from "@/lib/actions/key.actions";
import { generateOpenAIJson, generateOpenAIText, hasOpenAIKey, stripJsonFence } from "@/lib/ai/openai";
import { calculatePercentile, getTierBadge } from "@/src/domain/services/HiringWedgeService";
import { generateQueryEmbedding } from "@/lib/ai/embeddings";
import type { SynergyReport } from "@/types/synergy.types";

export interface MatchmakerResponse {
  success: boolean;
  matches: Array<{
    id: string;
    full_name: string | null;
    username: string | null;
    avatar_url: string | null;
    bio: string | null;
    role: string | null;
    location: string | null;
    synergyScore: number;
    reasons: string[];
    aiAnalysis: string;
    suggestedIntro: string;
    tier?: {
      tier: string;
      emoji: string;
      label: string;
    } | null;
    personality_type?: string | null;
    personality_scores?: any | null;
  }>;
  error?: string;
}

export async function queryAiMatchmaker(userQuery: string): Promise<MatchmakerResponse> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, matches: [], error: "Not authenticated" };

  try {
    // 1. Fetch current user's profile and tags
    const { data: currentUser } = await supabase
      .from("profiles")
      .select(`
        *,
        tags:profile_tags!profile_id(
          tag:tags(*)
        )
      `)
      .eq("id", user.id)
      .single();

    if (!currentUser) return { success: false, matches: [], error: "User profile not found" };

    // Enforce Builder billing tier limits (3 queries max)
    const billingTier = (currentUser as any)?.billing_tier || "builder";
    if (billingTier === "builder") {
      const { count, error: countError } = await supabase
        .from("ai_usage_logs")
        .select("id", { count: "exact", head: true })
        .eq("profile_id", user.id)
        .eq("tool_name", "matchmaker");

      if (countError) {
        console.error("Failed to check matchmaker limit:", countError);
      } else if (count !== null && count >= 3) {
        return { 
          success: false, 
          matches: [], 
          error: "LIMIT_REACHED: AI Matchmaker limit (3 queries) reached for Builder tier. Please upgrade to unlock unlimited queries!" 
        };
      }

      // Log this search query
      await (supabase as any).from("ai_usage_logs").insert({
        profile_id: user.id,
        tool_name: "matchmaker",
      });
    }

    const currentUserSignal = {
      id: currentUser.id,
      role: (currentUser.role as any) || "candidate",
      bio: currentUser.bio,
      location: currentUser.location,
      open_to_connect: currentUser.open_to_connect ?? true,
      full_name: currentUser.full_name,
      tags: (currentUser.tags || []).map((t: any) => t.tag?.name).filter(Boolean),
    };

    // 2. Fetch candidates from DB (Try pgvector semantic matching, with fallback)
    let candidates: any[] = [];
    let isSemantic = false;

    try {
      const queryEmbedding = await generateQueryEmbedding(user.id, userQuery);
      const vectorString = `[${queryEmbedding.join(",")}]`;
      const { data: vectorCandidates, error: vectorError } = await supabase.rpc("match_profiles", {
        query_embedding: vectorString,
        match_threshold: -1.0, // match all for local scoring and filtering
        match_count: 50,
      });

      if (!vectorError && vectorCandidates && vectorCandidates.length > 0) {
        const candidateIds = vectorCandidates.map((c: any) => c.id);
        const { data: hydrated } = await supabase
          .from("profiles")
          .select(`
            *,
            tags:profile_tags!profile_id(
              tag:tags(*)
            ),
            founder_scores(score)
          `)
          .in("id", candidateIds);

        if (hydrated) {
          candidates = vectorCandidates
            .map((vc: any) => {
              const h = hydrated.find((x: any) => x.id === vc.id);
              if (!h) return null;
              return {
                ...h,
                similarity: vc.similarity,
              };
            })
            .filter(Boolean)
            .filter((x: any) => x.id !== user.id);
          isSemantic = true;
        }
      } else if (vectorError) {
        console.error("Supabase match_profiles RPC failed:", vectorError.message);
      }
    } catch (e) {
      console.warn("Skipping semantic search; falling back to heuristic query. Error:", e);
    }

    if (!isSemantic) {
      const { data: rawCandidates } = await supabase
        .from("profiles")
        .select(`
          *,
          tags:profile_tags!profile_id(
            tag:tags(*)
          ),
          founder_scores(score)
        `)
        .neq("id", user.id)
        .limit(80);
      candidates = rawCandidates || [];
    }

    if (!candidates || candidates.length === 0) {
      return { success: true, matches: [] };
    }

    const { data: allScoresData } = await supabase
      .from("founder_scores")
      .select("score");
    const allScores = (allScoresData || []).map((s) => s.score);

    // 3. Pre-score all candidates using local PlatformIntelligenceService
    const scoredCandidates = candidates.map((c: any) => {
      const candidateSignal = {
        id: c.id,
        role: (c.role as any) || "candidate",
        bio: c.bio,
        location: c.location,
        open_to_connect: c.open_to_connect ?? true,
        full_name: c.full_name,
        tags: (c.tags || []).map((t: any) => t.tag?.name).filter(Boolean),
      };

      const scoreResult = platformIntelligenceService.scoreFounderMatch(currentUserSignal, candidateSignal);
      
      // Calculate personality compatibility if scores exist
      let personalityCompatibility = 0.5; // baseline
      let hasPersonalityData = false;
      if (currentUser.personality_scores && c.personality_scores) {
        const uS = currentUser.personality_scores as any;
        const cS = c.personality_scores as any;
        const diffRisk = Math.abs((uS.risk_tolerance ?? 0.5) - (cS.risk_tolerance ?? 0.5));
        const diffPace = Math.abs((uS.execution_pace ?? 0.5) - (cS.execution_pace ?? 0.5));
        const diffComm = Math.abs((uS.communication_style ?? 0.5) - (cS.communication_style ?? 0.5));
        
        personalityCompatibility = 1 - (diffRisk + diffPace + diffComm) / 3;
        hasPersonalityData = true;
      }

      const baseScore = scoreResult.score;
      const finalScore = hasPersonalityData 
        ? Math.round((baseScore * 0.65 + personalityCompatibility * 0.35) * 100)
        : Math.round(baseScore * 100);

      const scoreVal = Array.isArray(c.founder_scores)
        ? (c.founder_scores[0]?.score ?? 0)
        : ((c.founder_scores as any)?.score ?? 0);
      const percentile = calculatePercentile(scoreVal, allScores);
      const tierBadge = getTierBadge(percentile);

      const matchReasons = [...scoreResult.reasons];
      if (hasPersonalityData && personalityCompatibility > 0.75) {
        matchReasons.push("Work-Style Aligned");
      }

      return {
        profile: c,
        signal: candidateSignal,
        score: finalScore,
        reasons: matchReasons,
        tier: tierBadge,
      };
    });

    // 4. Sort and filter candidates
    // Sort by search query keyword matching or score
    const queryWords = userQuery.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    const textScored = scoredCandidates.map((item) => {
      let textMatchScore = 0;
      const searchableText = `${item.profile.full_name} ${item.profile.bio} ${item.profile.location} ${item.profile.role} ${item.signal.tags.join(" ")}`.toLowerCase();
      
      queryWords.forEach((word) => {
        if (searchableText.includes(word)) {
          textMatchScore += 15;
        }
      });

      // Boost score by similarity if semantic search is used
      const similarityBoost = item.profile.similarity !== undefined
        ? Math.round(item.profile.similarity * 50)
        : 0;

      return { ...item, sortingScore: item.score + textMatchScore + similarityBoost };
    });

    const topMatches = textScored
      .sort((a, b) => b.sortingScore - a.sortingScore)
      .slice(0, 3); // Take top 3 for Gemini enrichment

    // 5. Ask AI to explain the match and write a warm intro pitch
    const openaiKey = await getEffectiveOpenAiApiKey(user.id);
    const geminiKey = await getEffectiveGeminiApiKey(user.id);

    const enrichedMatches = await Promise.all(
      topMatches.map(async (match) => {
        let aiAnalysis = `Highly compatible match based on roles (${currentUser.role} & ${match.profile.role}) and shared tags.`;
        let suggestedIntro = `Hi ${match.profile.full_name?.split(" ")[0] || "there"}, I saw your profile on StartupSync. I am currently working as a ${currentUser.role} and noticed our mutual interests. Let's connect!`;

        const uScores = currentUser.personality_scores as any;
        const cScores = match.profile.personality_scores as any;
        const personalityContext = uScores && cScores 
          ? `User A Personality Type: ${currentUser.personality_type || "Unknown"} (Scores - Risk: ${uScores.risk_tolerance}, Speed: ${uScores.execution_pace}, Comm: ${uScores.communication_style})
             User B Personality Type: ${match.profile.personality_type || "Unknown"} (Scores - Risk: ${cScores.risk_tolerance}, Speed: ${cScores.execution_pace}, Comm: ${cScores.communication_style})`
          : "Personality assessments not completed yet.";

        const prompt = `
          You are an AI Matchmaker on StartupSync, a network for founders and developers.
          We are matching:
          User A (Current User):
          - Name: ${currentUser.full_name}
          - Role: ${currentUser.role}
          - Bio: ${currentUser.bio}
          - Tags: ${currentUserSignal.tags.join(", ")}
          - Location: ${currentUser.location}

          User B (Match Candidate):
          - Name: ${match.profile.full_name}
          - Role: ${match.profile.role}
          - Bio: ${match.profile.bio}
          - Tags: ${match.signal.tags.join(", ")}
          - Location: ${match.profile.location}

          Work Style / Personality Context:
          ${personalityContext}

          User query/goals: "${userQuery}"

          Provide a response in strict JSON format:
          {
            "analysis": "A 1-2 sentence explanation of why they are an outstanding match, highlighting any interesting work style synergy (e.g. Speedrun builder + methodical architect complement).",
            "intro": "A short, engaging, personalized warm introduction message (under 300 characters) that User A can send to User B to connect."
          }
        `;

        if (hasOpenAIKey(openaiKey)) {
          try {
            const parsed = await generateOpenAIJson<{ analysis: string; intro: string }>(
              prompt,
              "You are an AI Matchmaker on StartupSync. Return JSON only.",
              {
                apiKey: openaiKey,
                tier: "balanced",
                maxOutputTokens: 505,
              }
            );
            if (parsed.analysis) aiAnalysis = parsed.analysis;
            if (parsed.intro) suggestedIntro = parsed.intro;
          } catch (e) {
            console.error("OpenAI matchmaking enrichment error:", e);
          }
        } else if (geminiKey) {
          try {
            const genAI = new GoogleGenerativeAI(geminiKey);
            const model = genAI.getGenerativeModel({
              model: "gemini-1.5-flash",
              generationConfig: { responseMimeType: "application/json" }
            });
            const result = await model.generateContent(prompt);
            const text = result.response.text();
            // Clean markdown blocks if any
            const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
            const parsed = JSON.parse(cleaned);
            if (parsed.analysis) aiAnalysis = parsed.analysis;
            if (parsed.intro) suggestedIntro = parsed.intro;
          } catch (e) {
            console.error("Gemini matchmaking enrichment error:", e);
          }
        } else {
          // Local fallback rich generator (heavily dynamic and value-adding)
          const commonSkills = match.signal.tags.filter((t: string) => currentUserSignal.tags.includes(t));
          const skillPhrase = commonSkills.length > 0 
            ? `shared expertise in ${commonSkills.slice(0, 3).join(", ")}` 
            : `complementary backgrounds as a ${currentUser.role} and a ${match.profile.role}`;
          
          aiAnalysis = `Fits your query for "${userQuery}" due to matching profiles as a ${match.profile.role} in ${match.profile.location || "Remote"} with ${skillPhrase}.`;
          suggestedIntro = `Hey ${match.profile.full_name?.split(" ")[0] || "there"}, I'm ${currentUser.full_name?.split(" ")[0] || "a builder"} on StartupSync. I noticed your profile and our ${skillPhrase}. I'd love to connect and share notes on building in this space!`;
        }

        return {
          id: match.profile.id,
          full_name: match.profile.full_name,
          username: match.profile.username,
          avatar_url: match.profile.avatar_url,
          bio: match.profile.bio,
          role: match.profile.role,
          location: match.profile.location,
          synergyScore: match.score,
          reasons: match.reasons,
          aiAnalysis,
          suggestedIntro,
          tier: match.tier,
          personality_type: match.profile.personality_type,
          personality_scores: match.profile.personality_scores,
        };
      })
    );

    return {
      success: true,
      matches: enrichedMatches,
    };
  } catch (error: any) {
    console.error("AI Matchmaker Error:", error);
    return {
      success: false,
      matches: [],
      error: error.message || "Failed to search matches",
    };
  }
}

export async function getProfileMomentum(userId: string): Promise<string[]> {
  const supabase = await createClient();
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  try {
    const [postsRes, commentsRes] = await Promise.all([
      supabase
        .from("posts")
        .select("created_at")
        .eq("author_id", userId)
        .gte("created_at", oneYearAgo.toISOString()),
      supabase
        .from("comments")
        .select("created_at")
        .eq("author_id", userId)
        .gte("created_at", oneYearAgo.toISOString()),
    ]);

    const postDates = (postsRes.data || []).map((p) => p.created_at).filter(Boolean) as string[];
    const commentDates = (commentsRes.data || []).map((c) => c.created_at).filter(Boolean) as string[];

    return [...postDates, ...commentDates];
  } catch (error) {
    console.error("Error fetching profile momentum:", error);
    return [];
  }
}

export async function generateNetworkInsights(): Promise<{ data: { digest: string } | null; error: string | null }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 7);

    // 1. Fetch last 7 days of connections
    const { count: connCount } = await supabase
      .from("connections")
      .select("id", { count: "exact", head: true })
      .eq("status", "accepted")
      .gte("created_at", sevenDaysAgo.toISOString())
      .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`);

    // 2. Fetch messages in last 7 days
    const { count: messageCount } = await supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("sender_id", user.id)
      .gte("created_at", sevenDaysAgo.toISOString());

    // 3. Fetch build logs published in last 7 days
    const { count: logCount } = await supabase
      .from("build_logs")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", user.id)
      .gte("created_at", sevenDaysAgo.toISOString());

    // 4. Fetch top match this week
    const { data: topMatches } = await supabase
      .from("match_recommendations")
      .select(`
        score,
        target_profile:profiles!target_profile_id(full_name, role)
      `)
      .eq("profile_id", user.id)
      .order("score", { ascending: false })
      .limit(1);

    const topMatchName = (topMatches?.[0] as any)?.target_profile?.full_name || null;
    const topMatchRole = (topMatches?.[0] as any)?.target_profile?.role || null;

    const openaiKey = await getEffectiveOpenAiApiKey(user.id);
    const geminiKey = await getEffectiveGeminiApiKey(user.id);
    let digest = "";

    const prompt = `
      You are a professional network coach.
      Summarize this user's network activity in the last 7 days on StartupSync in a beautiful, encouraging markdown digest:
      - New Connections added: ${connCount || 0}
      - Messages sent: ${messageCount || 0}
      - Build logs published: ${logCount || 0}
      - Top Match of the week: ${topMatchName ? `${topMatchName} (Role: ${topMatchRole})` : "None"}

      Format the output beautifully with markdown headings, lists, bullet points, and an inspiring quote/tip at the end. Keep it under 250 words.
    `;

    if (hasOpenAIKey(openaiKey)) {
      try {
        digest = await generateOpenAIText(
          prompt,
          "You are a professional network coach. Generate encouraging markdown digest under 250 words.",
          {
            apiKey: openaiKey,
            tier: "balanced",
            maxOutputTokens: 600,
          }
        );
      } catch {
        // Fall back to deterministic DB-backed digest when external AI quota is unavailable
      }
    } else if (geminiKey) {
      try {
        const genAI = new GoogleGenerativeAI(geminiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        digest = result.response.text();
      } catch {
        // Fall back to deterministic DB-backed digest cleanly
      }
    }

    if (!digest) {
      digest = `
### 📈 Your Weekly Network Digest

Here is your network activity for the last 7 days:
- **New Connections**: ${connCount || 0} builders joined your network
- **Conversations**: You sent ${messageCount || 0} messages this week
- **Shipped**: You published ${logCount || 0} build logs to showcase your progress
- **Match of the Week**: ${topMatchName ? `**${topMatchName}** (${topMatchRole})` : "No new matches scored yet"}

> **Builder Tip**: Publishing build logs increases your matchmaking visibility by 3x. Keep sharing your daily progress to attract complementary co-founders!
      `;
    }

    return { data: { digest }, error: null };
  } catch (error: any) {
    console.error("generateNetworkInsights error:", error);
    return { data: null, error: error.message };
  }
}

export async function suggestProfileImprovements(): Promise<{ data: { suggestions: string[] } | null; error: string | null }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select(`
        *,
        tags:profile_tags!profile_id(
          tag:tags(*)
        )
      `)
      .eq("id", user.id)
      .single();

    if (!profile) return { data: null, error: "Profile not found" };

    const tags = (profile.tags as any[])?.map((t: any) => t.tag?.name).filter(Boolean) || [];
    const suggestions: string[] = [];

    if (!profile.bio) {
      suggestions.push("Add a bio describing what you're building to help matches understand your objectives.");
    } else if (profile.bio.length < 50) {
      suggestions.push("Your bio is very brief. Expand it to 50+ words to tell your story and attract better matches.");
    }

    if (tags.length === 0) {
      suggestions.push("Add at least 3 skill tags to improve matchmaking accuracy by ~40%.");
    } else if (tags.length < 3) {
      suggestions.push("Add more skill tags (aim for 3-5) to better showcase your expertise.");
    }

    if (!profile.linkedin_url && !profile.website) {
      suggestions.push("Add your LinkedIn profile or personal website URL to increase connection acceptance rate by 2.3x.");
    }

    // Check last build log date
    const { data: lastLog } = await supabase
      .from("build_logs")
      .select("created_at")
      .eq("profile_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1);

    if (!lastLog || lastLog.length === 0 || !lastLog[0].created_at) {
      suggestions.push("You haven't posted a build log yet! Publish your first update to show others you are actively building.");
    } else {
      const lastDate = new Date(lastLog[0].created_at);
      const diffTime = Math.abs(new Date().getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > 14) {
        suggestions.push(`It's been ${diffDays} days since your last build log update. Posting weekly updates attracts 3x more connections.`);
      }
    }

    if (suggestions.length === 0) {
      suggestions.push("Your profile is fully complete! Keep posting build logs to maintain active traction.");
    }

    return { data: { suggestions }, error: null };
  } catch (error: any) {
    console.error("suggestProfileImprovements error:", error);
    return { data: null, error: error.message };
  }
}

export async function searchProfilesSemantically(userQuery: string): Promise<{ data: any[] | null; error: string | null }> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    if (!userQuery.trim() || userQuery.length < 3) return { data: [], error: null };

    const queryEmbedding = await generateQueryEmbedding(user.id, userQuery);
    const vectorString = `[${queryEmbedding.join(",")}]`;
    const { data: matches, error } = await supabase.rpc("match_profiles", {
      query_embedding: vectorString,
      match_threshold: 0.25, // Decent matching threshold for command searches
      match_count: 5,
    });

    if (error) throw error;
    return { data: matches || [], error: null };
  } catch (err: any) {
    console.error("searchProfilesSemantically error:", err);
    return { data: null, error: err.message || "Semantic search failed" };
  }
}

export async function runSynergySimulation(
  partnerId: string,
  templateId: string
): Promise<{ data: SynergyReport | null; error: string | null }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data: me } = await supabase
      .from("profiles")
      .select("*, tags:profile_tags!profile_id(tag:tags(*))")
      .eq("id", user.id)
      .single();

    const { data: partner } = await supabase
      .from("profiles")
      .select("*, tags:profile_tags!profile_id(tag:tags(*))")
      .eq("id", partnerId)
      .single();

    if (!me || !partner) {
      return { data: null, error: "Could not retrieve user or partner profiles." };
    }

    const myName = me.full_name || me.username || "Builder A";
    const myRole = me.role || "Founder";
    const myBio = me.bio || "";
    const mySkills = (me.tags || []).map((t: any) => t.tag?.name).filter(Boolean);

    const partnerName = partner.full_name || partner.username || "Builder B";
    const partnerRole = partner.role || "Builder";
    const partnerBio = partner.bio || "";
    const partnerSkills = (partner.tags || []).map((t: any) => t.tag?.name).filter(Boolean);

    let templateName = "7-Day Landing Page & Validation Sprint";
    let templateContext = "Focuses on landing page setup, waitlists, customer copy, and basic social launching.";
    if (templateId === "mvp_speedrun") {
      templateName = "14-Day MVP Prototype speedrun";
      templateContext = "Focuses on rapid operational code prototype, database schemas, and Stripe integration.";
    } else if (templateId === "customer_discovery") {
      templateName = "5-Day Customer Discovery Sprint";
      templateContext = "Focuses on product discovery interviews, user persona outline, and feedback logs.";
    }

    const prompt = `
      Perform a deep co-founder compatibility and synergy analysis between:
      
      Founder A:
      - Name: ${myName}
      - Role: ${myRole}
      - Bio: ${myBio}
      - Skills: ${mySkills.join(", ")}

      Founder B:
      - Name: ${partnerName}
      - Role: ${partnerRole}
      - Bio: ${partnerBio}
      - Skills: ${partnerSkills.join(", ")}

      Collaboration Context:
      - Template Sprint Type: ${templateName}
      - Focus Area: ${templateContext}

      Perform the following tasks:
      1. Calculate a compatibilityScore from 50 to 100 representing how well they complement each other.
      2. Identify a list of "complementarySkills" (up to 4 items) mapping which skill is possessed by whom, and explaining the synergy benefit of combining these.
      3. Identify up to 2 "potentialFrictions" based on differences in roles, skills, or style.
      4. Write 3 personalized "icebreakerPrompts" to help them kick off their chat for this specific sprint template.
      5. Generate a "sprintRoadmap" of 3 to 4 milestones with title, description, and daysFromNow (e.g. Day 1, Day 3, Day 5, etc.) aligned with the sprint type.

      Return the result strictly as a valid JSON object in this format:
      {
        "compatibilityScore": 88,
        "complementarySkills": [
          { "skill": "React", "possessedBy": "${myName}", "synergyBenefit": "Enables rapid frontend UI iteration." }
        ],
        "potentialFrictions": [
          "Friction reason here"
        ],
        "icebreakerPrompts": [
          "Icebreaker prompt text here"
        ],
        "sprintRoadmap": [
          { "title": "...", "description": "...", "daysFromNow": 1 }
        ]
      }
    `;

    const geminiApiKey = await getEffectiveGeminiApiKey(user.id);
    const openAiApiKey = await getEffectiveOpenAiApiKey(user.id);

    let report: SynergyReport;

    if (hasOpenAIKey(openAiApiKey)) {
      report = await generateOpenAIJson<SynergyReport>(
        prompt,
        "You analyze founder compatibility and generate detailed JSON synergy reports.",
        { apiKey: openAiApiKey, tier: "low", maxOutputTokens: 1000 }
      );
    } else if (geminiApiKey || process.env.GEMINI_API_KEY) {
      const apiKey = geminiApiKey || process.env.GEMINI_API_KEY;
      const genAI = new GoogleGenerativeAI(apiKey!);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      const cleanText = stripJsonFence((await result.response).text().trim());
      report = JSON.parse(cleanText);
    } else {
      report = getLocalFallbackReport(myName, partnerName, mySkills, partnerSkills, templateId);
    }

    return { data: report, error: null };
  } catch (error: any) {
    console.error("runSynergySimulation error:", error);
    return { data: null, error: error.message };
  }
}

function getLocalFallbackReport(
  myName: string,
  partnerName: string,
  mySkills: string[],
  partnerSkills: string[],
  templateId: string
): SynergyReport {
  let score = 75;
  const overlaps = mySkills.filter(s => partnerSkills.includes(s));
  const diffMe = mySkills.filter(s => !partnerSkills.includes(s));
  const diffPartner = partnerSkills.filter(s => !mySkills.includes(s));

  if (diffMe.length > 0 && diffPartner.length > 0) score += 12;
  if (overlaps.length > 0) score += 5;
  score = Math.min(97, score);

  const complementarySkills: any[] = [];
  diffMe.slice(0, 2).forEach(skill => {
    complementarySkills.push({
      skill,
      possessedBy: myName,
      synergyBenefit: `Adds strong expertise in ${skill} to the joint project, accelerating development.`
    });
  });
  diffPartner.slice(0, 2).forEach(skill => {
    complementarySkills.push({
      skill,
      possessedBy: partnerName,
      synergyBenefit: `Brings complementary capability in ${skill}, balancing the team's operational strengths.`
    });
  });

  if (complementarySkills.length === 0) {
    complementarySkills.push({
      skill: "Product Direction",
      possessedBy: myName,
      synergyBenefit: "Aligns roadmap vision with high-level user constraints."
    });
  }

  const potentialFrictions = [
    `Clear task allocation needed for skill overlaps like ${overlaps.slice(0, 2).join(", ") || "execution speed"}.`,
    "Agree on communication cadence to avoid asynchronous alignment drag."
  ];

  const icebreakerPrompts = [
    `"Hey ${partnerName}, saw we have complementary skills in ${diffMe[0] || "execution"} and ${diffPartner[0] || "discovery"}. Shall we speedrun a sprint together?"`,
    `"What's your primary motivation for building the ${templateId.replace("_", " ")} project? Let's align scopes!"`,
    `"Hey, let's sync up on how we can tackle the Day 1 milestone together and make quick decisions."`
  ];

  let sprintRoadmap = [];
  if (templateId === "mvp_speedrun") {
    sprintRoadmap = [
      { title: "Day 3: DB Models & User Onboarding Protection", description: "Design tables, relationships, and secure auth layers.", daysFromNow: 3 },
      { title: "Day 7: Single Core Application Value Completed", description: "Implement the primary software workflow solving the core user pain point.", daysFromNow: 7 },
      { title: "Day 11: Stripe Payment Gateway Hookup", description: "Configure client checkouts, webhooks, and active tier gates.", daysFromNow: 11 },
      { title: "Day 14: Walkthrough & Public Launch Sweep", description: "Record demo and request feedback from community.", daysFromNow: 14 }
    ];
  } else if (templateId === "customer_discovery") {
    sprintRoadmap = [
      { title: "Day 1: PRD Summary & Scope Limits", description: "Draft core scope limits and target profile details.", daysFromNow: 1 },
      { title: "Day 3: Target Personas & Customer Forms", description: "Write questions for developer and founder interviews.", daysFromNow: 3 },
      { title: "Day 5: Run 3 Interviews & Log Feedback", description: "Transcribe results and extract features list.", daysFromNow: 5 }
    ];
  } else {
    sprintRoadmap = [
      { title: "Day 1: Setup Repository & Basic Layout", description: "Initialize Git repository, configure tailwind styles, and agree on tech stack.", daysFromNow: 1 },
      { title: "Day 3: Write Conversion Copy & Hero Layout", description: "Draft primary headings, features lists, and visual mockups.", daysFromNow: 3 },
      { title: "Day 5: Form Submissions & Database Hookup", description: "Wire forms to Supabase tables and verify success toasts.", daysFromNow: 5 },
      { title: "Day 7: Public Launch & Traction Logging", description: "Post to networks feed and track first 50 signups.", daysFromNow: 7 }
    ];
  }

  return {
    compatibilityScore: score,
    complementarySkills,
    potentialFrictions,
    icebreakerPrompts,
    sprintRoadmap
  };
}

