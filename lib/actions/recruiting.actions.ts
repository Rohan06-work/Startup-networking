"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getEffectiveGeminiApiKey } from "@/lib/actions/key.actions";
import type { ActionResult } from "@/types/app.types";
import { 
  calculateProofOfWorkScore, 
  analyzeSkillGap, 
  estimateCultureFit 
} from "@/src/domain/services/HiringWedgeService";

function tokenize(text: string): string[] {
  const stopWords = new Set(["a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in", "is", "it", "of", "on", "or", "that", "the", "to", "with"]);
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#\s-]/g, " ")
    .split(/[\s-/]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 1 && !stopWords.has(token));
}

function jaccardSimilarity(setA: Set<string>, setB: Set<string>): number {
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersectionSize = 0;
  for (const item of setA) {
    if (setB.has(item)) intersectionSize++;
  }
  return intersectionSize / (setA.size + setB.size - intersectionSize);
}

export async function updatePipelineStage(
  pipelineId: string,
  stage: 'shortlisted' | 'outreach_sent' | 'interviewing' | 'rejected' | 'hired'
): Promise<ActionResult<{ ok: true }>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const { error } = await (supabase as any)
      .from("candidate_pipeline")
      .update({ stage, updated_at: new Date().toISOString() })
      .eq("id", pipelineId);

    if (error) throw error;

    revalidatePath("/dashboard/recruiting");
    return { data: { ok: true }, error: null };
  } catch (error: any) {
    console.error("updatePipelineStage error:", error);
    return { data: null, error: error.message };
  }
}

export async function getAiOutreachDraft(
  pipelineId: string,
  tone: "casual" | "technical" | "direct" = "casual",
  customNotes?: string
): Promise<ActionResult<{ draft: string }>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    // Fetch pipeline details including startup, job and candidate
    const { data: row, error: fetchError } = await (supabase as any)
      .from("candidate_pipeline")
      .select(`
        *,
        startup:startups(*),
        job:jobs(*),
        candidate:profiles(*)
      `)
      .eq("id", pipelineId)
      .single();

    if (fetchError || !row) {
      throw new Error(fetchError?.message || "Pipeline row not found");
    }

    const startupName = row.startup?.name || "our startup";
    const jobTitle = row.job?.title || "Founding Engineer";
    const jobDescription = row.job?.description || "";
    const candidateName = row.candidate?.full_name || "there";
    const candidateRole = row.candidate?.role || "Developer";
    const candidateBio = row.candidate?.bio || "";
    const candidateAvailability = row.candidate?.availability_mode || [];

    const prompt = `
      You are an elite startup founder recruiting talent for your venture.
      Startup Name: ${startupName}
      Job Title: ${jobTitle}
      Job Description: ${jobDescription}

      Candidate Details:
      - Name: ${candidateName}
      - Background Role: ${candidateRole}
      - Bio: ${candidateBio}
      - Availability: ${candidateAvailability.join(", ") || "Active"}

      Outreach requirements:
      - Write a highly compelling, personalized outreach message (under 120 words) to invite them to chat about joining your startup.
      - Style/Tone: ${
        tone === "casual" 
          ? "Hyper-casual, founder-to-founder, warm, friendly" 
          : tone === "technical" 
            ? "Highly technical, developer-centric, focused on code quality and metrics" 
            : "Direct, professional, outcome-focused, venture-led"
      }.
      ${customNotes ? `- Custom elements to highlight: ${customNotes}` : ""}

      Mention how their specific background aligns with the ${jobTitle} role at ${startupName}. Keep it warm, developer-friendly, and execution-focused. Do not use generic placeholders.
    `;

    // Resolve key
    const geminiApiKey = await getEffectiveGeminiApiKey(user.id);
    const apiKey = geminiApiKey || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Local Heuristic Outreach Pitch
      const cleanName = candidateName.split(" ")[0];
      const availabilityPhrase = candidateAvailability.length > 0 
        ? `I saw you're open to ${candidateAvailability.slice(0, 2).join(" / ")} roles`
        : `I saw your active profile on StartupSync`;

      let heuristicDraft = "";
      if (tone === "casual") {
        heuristicDraft = `Hi ${cleanName},

I'm the founder of ${startupName}, and I came across your profile on StartupSync. I was really impressed by your background as a ${candidateRole} and your focus on build momentum.

We are currently expanding the team and hiring for a ${jobTitle}. Given your experience (${availabilityPhrase}), I think you'd be a fantastic fit to help us build out our product architecture. ${customNotes ? `Specifically, we are focusing on: ${customNotes}.` : ""}

I'd love to hop on a quick 10-minute call to tell you more about our vision for ${startupName} and see if there is alignment. Let me know if you're open to it!

Best,
Founder @ ${startupName}`;
      } else if (tone === "technical") {
        heuristicDraft = `Hey ${cleanName},

I'm building ${startupName} and saw your profile. Your experience as a ${candidateRole} with strong git consistency stood out.

We're looking for a ${jobTitle} to join us and lead our tech stack. I'd love to talk code, system design, and share details on what we're deploying. ${customNotes ? `We are currently optimizing for: ${customNotes}.` : ""}

Let me know if you're open to a brief chat this week.

Cheers,
Founder @ ${startupName}`;
      } else {
        heuristicDraft = `Dear ${cleanName},

I am the founder of ${startupName}, and I am writing to you regarding our open ${jobTitle} opportunity. Your profile as a ${candidateRole} aligns closely with the technical capabilities we require.

${customNotes ? `Focus area: ${customNotes}.` : `We are looking for builders who want to create high-signal impact.`}

I would welcome the opportunity to discuss how your background matches our business objectives. Please let me know your availability for a brief call.

Sincerely,
Founder @ ${startupName}`;
      }

      return { data: { draft: heuristicDraft }, error: null };
    }

    // Call Gemini
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const draft = result.response.text().trim();

    return { data: { draft }, error: null };
  } catch (error: any) {
    console.error("getAiOutreachDraft error:", error);
    return { data: null, error: error.message };
  }
}

export async function shortlistCandidateAction(
  startupId: string,
  jobId: string | null,
  candidateId: string
): Promise<ActionResult<{ id: string }>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    // Verify user owns or is a member of the startup
    const { data: startup } = await supabase
      .from("startups")
      .select("owner_id")
      .eq("id", startupId)
      .single();

    if (!startup) {
      return { data: null, error: "Startup not found" };
    }

    const { data: membership } = await supabase
      .from("startup_members")
      .select("role")
      .eq("startup_id", startupId)
      .eq("profile_id", user.id)
      .maybeSingle();

    if (startup.owner_id !== user.id && !membership) {
      return { data: null, error: "Not authorized to manage this startup's pipeline" };
    }

    // Insert candidate into pipeline
    const { data, error } = await (supabase as any)
      .from("candidate_pipeline")
      .upsert(
        {
          startup_id: startupId,
          job_id: jobId || null,
          candidate_id: candidateId,
          stage: "shortlisted",
          match_score: 0.85, // Default baseline match score
        },
        { onConflict: "startup_id,candidate_id,job_id" }
      )
      .select("id")
      .single();

    if (error) throw error;

    revalidatePath("/dashboard/recruiting");
    return { data: { id: (data as any).id }, error: null };
  } catch (error: any) {
    console.error("shortlistCandidateAction error:", error);
    return { data: null, error: error.message };
  }
}

export async function scoutCandidatesAction(
  startupId: string,
  jobId: string | null,
  searchQuery: string
): Promise<ActionResult<{ candidates: any[] }>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    // Verify user owns or is a member of the startup
    const { data: startup } = await supabase
      .from("startups")
      .select("owner_id")
      .eq("id", startupId)
      .single();

    if (!startup) return { data: null, error: "Startup not found" };

    const { data: membership } = await supabase
      .from("startup_members")
      .select("role")
      .eq("startup_id", startupId)
      .eq("profile_id", user.id)
      .maybeSingle();

    if (startup.owner_id !== user.id && !membership) {
      return { data: null, error: "Not authorized" };
    }

    // Get job details if provided
    let jobTags: string[] = [];
    let jobTitle = "";
    let jobDescription = "";
    if (jobId) {
      const { data: job } = await supabase
        .from("jobs")
        .select("*, job_tags(tags(name))")
        .eq("id", jobId)
        .single();
      if (job) {
        jobTitle = job.title;
        jobDescription = job.description || "";
        jobTags = (job.job_tags as any)?.map((jt: any) => jt.tags?.name).filter(Boolean) || [];
      }
    }

    // Get candidate profiles
    const { data: rawCandidates, error: fetchError } = await supabase
      .from("profiles")
      .select(`
        *,
        profile_tags(tags(name)),
        founder_scores(
          score, rank_label, build_streak_days, launches_count, 
          successful_hires_count, endorsements_count, collaborations_count, open_source_points
        )
      `)
      .eq("role", "candidate");

    if (fetchError) throw fetchError;

    // Filter and score candidates
    const scored = (rawCandidates || []).map((c: any) => {
      const tags = c.profile_tags?.map((pt: any) => pt.tags?.name).filter(Boolean) || [];
      const fs = Array.isArray(c.founder_scores) ? (c.founder_scores[0] || {}) : (c.founder_scores || {});
      
      const powInput = {
        role: "candidate" as const,
        launchesCount: fs.launches_count || 0,
        successfulHiresCount: fs.successful_hires_count || 0,
        endorsementsCount: fs.endorsements_count || 0,
        collaborationsCount: fs.collaborations_count || 0,
        buildStreakDays: fs.build_streak_days || 0,
        openSourcePoints: fs.open_source_points || 0,
      };
      
      const powScore = calculateProofOfWorkScore(powInput);

      // Sourcing queries and token search
      const candidateText = `${c.full_name || ""} ${c.bio || ""} ${tags.join(" ")}`.toLowerCase();
      
      let querySim = 0;
      if (searchQuery) {
        const queryTokens = new Set(tokenize(searchQuery));
        const candTokens = new Set(tokenize(candidateText));
        querySim = jaccardSimilarity(queryTokens, candTokens);
      }

      let jobSim = 0;
      if (jobId && jobDescription) {
        const jobTokens = new Set(tokenize(`${jobTitle} ${jobDescription}`));
        const candTokens = new Set(tokenize(`${c.bio || ""} ${tags.join(" ")}`));
        jobSim = jaccardSimilarity(jobTokens, candTokens);
      }

      // Base weight matches
      let finalScore = 0.55;
      if (searchQuery && jobId) {
        finalScore = 0.4 * querySim + 0.4 * jobSim + 0.2 * (powScore.score / 250);
      } else if (searchQuery) {
        finalScore = 0.7 * querySim + 0.3 * (powScore.score / 250);
      } else if (jobId) {
        finalScore = 0.7 * jobSim + 0.3 * (powScore.score / 250);
      } else {
        finalScore = powScore.score / 250;
      }

      // Adjust match percentage
      const matchPercentage = Math.round(Math.min(99, Math.max(60, (finalScore * 80) + 55)));

      return {
        id: c.id,
        full_name: c.full_name,
        avatar_url: c.avatar_url,
        username: c.username,
        bio: c.bio,
        role: c.role,
        availability_mode: c.availability_mode || [],
        tags,
        powScore,
        matchScore: matchPercentage,
        buildStreak: fs.build_streak_days || 0,
      };
    });

    // Sort by match score descending, then by pow score
    scored.sort((a: any, b: any) => b.matchScore - a.matchScore || b.powScore.score - a.powScore.score);

    // If a search query is provided and candidates have zero overlap, we can filter out extremely low matches
    const filtered = searchQuery 
      ? scored.filter((c: any) => c.matchScore > 62)
      : scored;

    return { data: { candidates: filtered.slice(0, 10) }, error: null };
  } catch (error: any) {
    console.error("scoutCandidatesAction error:", error);
    return { data: null, error: error.message };
  }
}

export async function getCandidateAnalysisAction(
  candidateId: string,
  jobId: string | null
): Promise<ActionResult<{ analysis: string }>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    // Fetch candidate profile details
    const { data: candidate, error: fetchError } = await supabase
      .from("profiles")
      .select(`
        *,
        profile_tags(tags(name)),
        founder_scores(*)
      `)
      .eq("id", candidateId)
      .single();

    if (fetchError || !candidate) {
      throw new Error(fetchError?.message || "Candidate not found");
    }

    const candAny = candidate as any;
    const candidateName = candAny.full_name || "Candidate";
    const candidateBio = candAny.bio || "";
    const candidateTags = candAny.profile_tags?.map((pt: any) => pt.tags?.name).filter(Boolean) || [];
    const fs = Array.isArray(candAny.founder_scores) ? (candAny.founder_scores[0] || {}) : (candAny.founder_scores || {});
    const availability = candAny.availability_mode || [];

    // Fetch job details if provided
    let jobTitle = "General Startup Role";
    let jobDescription = "A role demanding general technical execution, founding momentum, and collaboration.";
    let jobTags: string[] = [];
    if (jobId) {
      const { data: job } = await supabase
        .from("jobs")
        .select("*, job_tags(tags(name))")
        .eq("id", jobId)
        .single();
      if (job) {
        jobTitle = job.title;
        jobDescription = job.description || "";
        jobTags = (job.job_tags as any)?.map((jt: any) => jt.tags?.name).filter(Boolean) || [];
      }
    }

    const skillGap = analyzeSkillGap(candidateTags, jobTags);
    const remotePreference = candAny.location?.toLowerCase().includes("remote") ? "remote" : "any";
    const cultureFit = estimateCultureFit(
      { bio: candidateBio, tags: candidateTags, remotePreference },
      { description: jobDescription, tags: jobTags, stage: "seed" }
    );

    // Call Gemini for high-signal analysis
    const prompt = `
      You are an elite AI technical recruiter. Analyze the following candidate for the role:
      
      Job Title: ${jobTitle}
      Job Description: ${jobDescription}
      Required Skills: ${jobTags.join(", ") || "General"}

      Candidate: ${candidateName}
      Bio: ${candidateBio}
      Tech Stack/Skills: ${candidateTags.join(", ") || "General"}
      Availability: ${availability.join(", ") || "Active"}
      Telemetry:
      - Build Streak: ${fs.build_streak_days || 0} days
      - Open Source Points: ${fs.open_source_points || 0}
      - Releases/Launches: ${fs.launches_count || 0}

      Heuristic overlap matches:
      - Matched Skills: ${skillGap.matched.join(", ") || "None"}
      - Missing Skills: ${skillGap.missing.join(", ") || "None"}
      - Bonus Skills: ${skillGap.bonus.join(", ") || "None"}
      - Estimated Culture Fit: ${Math.round(cultureFit.score * 100)}%

      Write a short, highly professional, bulleted candidate assessment. 
      You MUST return your response in the following markdown layout:

      ### Score Breakdown
      - **Skill Match**: [e.g. 8/10] — [brief detail]
      - **Telemetry & Output**: [e.g. 9/10] — [brief detail]
      - **Culture & Growth Stage**: [e.g. 7/10] — [brief detail]

      ### Key Strengths
      - [bullet point]
      - [bullet point]

      ### Gaps & Risks
      - [bullet point]
      - [bullet point]

      ### Tailored Interview Questions
      1. [Specific question about their background/tech]
      2. [Question exploring gaps or weaknesses]
      3. [Zero-to-one or streak-related consistency question]
    `;

    const geminiApiKey = await getEffectiveGeminiApiKey(user.id);
    const apiKey = geminiApiKey || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Heuristic Fallback assessment
      const matchedPhrase = skillGap.matched.length > 0 
        ? `Proven experience in ${skillGap.matched.slice(0, 3).join(", ")}.`
        : `Strong general background.`;
      const gapPhrase = skillGap.missing.length > 0
        ? `No explicit mention of ${skillGap.missing.slice(0, 3).join(", ")}.`
        : `High skill alignment, minor context adjustments.`;
      
      const heuristicAnalysis = `### Score Breakdown
- **Skill Match**: ${Math.round(skillGap.gapScore * 10)}/10 — Candidate matches key job tags.
- **Telemetry & Output**: ${fs.build_streak_days > 15 ? "9/10" : "7/10"} — Streak of ${fs.build_streak_days || 0} days shows consistency.
- **Culture & Growth Stage**: ${Math.round(cultureFit.score * 10)}/10 — Remote and stage profile overlap.

### Key Strengths
- **Tech Alignment**: ${matchedPhrase}
- **Proof of Work**: Active streak and community points show execution mindset.

### Gaps & Risks
- **Skill Gap**: ${gapPhrase}
- **Stage Familiarity**: Needs to verify zero-to-one builder capability.

### Tailored Interview Questions
1. How have you used ${candidateTags[0] || "your favorite technology"} in a fast-paced environment to ship high-quality products?
2. Looking at the requirements for ${jobTitle}, how would you approach building up your competency in ${skillGap.missing[0] || "system design"}?
3. Tell me about a time you had to push through a long, grinding building phase (similar to your active build streak). How did you stay consistent?`;

      return { data: { analysis: heuristicAnalysis }, error: null };
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const analysis = result.response.text().trim();

    return { data: { analysis }, error: null };
  } catch (error: any) {
    console.error("getCandidateAnalysisAction error:", error);
    return { data: null, error: error.message };
  }
}

export async function scoreApplications(applications: any[]): Promise<any[]> {
  return (applications || []).map((app: any) => {
    const applicant = app.applicant;
    const job = app.job;

    const tags = applicant?.profile_tags?.map((pt: any) => pt.tags?.name).filter(Boolean) || [];
    const fs = Array.isArray(applicant?.founder_scores) 
      ? (applicant.founder_scores[0] || {}) 
      : (applicant?.founder_scores || {});

    const powInput = {
      role: "candidate" as const,
      launchesCount: fs.launches_count || 0,
      successfulHiresCount: fs.successful_hires_count || 0,
      endorsementsCount: fs.endorsements_count || 0,
      collaborationsCount: fs.collaborations_count || 0,
      buildStreakDays: fs.build_streak_days || 0,
      openSourcePoints: fs.open_source_points || 0,
    };
    const powScore = calculateProofOfWorkScore(powInput);

    // Similarity between applicant's bio + tags and job details
    const candidateText = `${applicant?.full_name || ""} ${applicant?.bio || ""} ${tags.join(" ")}`.toLowerCase();
    const jobTagsList = job?.job_tags?.map((jt: any) => jt.tags?.name).filter(Boolean) || [];
    const jobText = `${job?.title || ""} ${job?.description || ""} ${jobTagsList.join(" ")}`.toLowerCase();

    let tagOverlap = 0;
    if (tags.length > 0 && jobTagsList.length > 0) {
      const queryTokens = new Set(tokenize(jobText));
      const candTokens = new Set(tokenize(candidateText));
      tagOverlap = jaccardSimilarity(queryTokens, candTokens);
    }

    const finalScore = 0.6 * tagOverlap + 0.4 * (powScore.score / 250);
    const matchPercentage = Math.round(Math.min(99, Math.max(60, (finalScore * 80) + 55)));

    return {
      ...app,
      matchScore: matchPercentage,
      powScore,
      buildStreak: fs.build_streak_days || 0,
      launchesCount: fs.launches_count || 0,
      openSourcePoints: fs.open_source_points || 0,
      applicantTags: tags,
    };
  });
}

export async function getIncomingApplicationsAction(
  startupId: string
): Promise<ActionResult<{ applications: any[] }>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    // Verify startup ownership or membership
    const { data: startup } = await supabase
      .from("startups")
      .select("owner_id")
      .eq("id", startupId)
      .single();

    if (!startup) return { data: null, error: "Startup not found" };

    const { data: membership } = await supabase
      .from("startup_members")
      .select("role")
      .eq("startup_id", startupId)
      .eq("profile_id", user.id)
      .maybeSingle();

    if (startup.owner_id !== user.id && !membership) {
      return { data: null, error: "Not authorized" };
    }

    // Fetch pending applications for this startup's jobs
    const { data: jobs } = await supabase
      .from("jobs")
      .select("id")
      .eq("startup_id", startupId);

    const jobIds = (jobs ?? []).map((j: any) => j.id);
    if (jobIds.length === 0) return { data: { applications: [] }, error: null };

    const { data: applications, error: appsError } = await (supabase as any)
      .from("applications")
      .select(`
        *,
        applicant:profiles(
          *,
          profile_tags(tags(name)),
          founder_scores(
            score, rank_label, build_streak_days, launches_count, 
            successful_hires_count, endorsements_count, collaborations_count, open_source_points
          )
        ),
        job:jobs(
          *,
          job_tags(tags(name))
        )
      `)
      .in("job_id", jobIds)
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (appsError) throw appsError;

    return { data: { applications: await scoreApplications(applications || []) }, error: null };
  } catch (error: any) {
    console.error("getIncomingApplicationsAction error:", error);
    return { data: null, error: error.message };
  }
}

export async function processApplicationAction(
  applicationId: string,
  action: "shortlist" | "reject"
): Promise<ActionResult<{ ok: true }>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    // Get application details to check ownership
    const { data: app, error: appError } = await (supabase as any)
      .from("applications")
      .select(`
        *,
        job:jobs(*)
      `)
      .eq("id", applicationId)
      .single();

    if (appError || !app) return { data: null, error: "Application not found" };

    const startupId = app.job?.startup_id;
    if (!startupId) return { data: null, error: "Associated startup not found" };

    // Verify startup ownership or membership
    const { data: startup } = await supabase
      .from("startups")
      .select("owner_id")
      .eq("id", startupId)
      .single();

    if (!startup) return { data: null, error: "Startup not found" };

    const { data: membership } = await supabase
      .from("startup_members")
      .select("role")
      .eq("startup_id", startupId)
      .eq("profile_id", user.id)
      .maybeSingle();

    if (startup.owner_id !== user.id && !membership) {
      return { data: null, error: "Not authorized" };
    }

    if (action === "reject") {
      const { error } = await (supabase as any)
        .from("applications")
        .update({ status: "rejected", updated_at: new Date().toISOString() })
        .eq("id", applicationId);
      if (error) throw error;
    } else if (action === "shortlist") {
      // 1. Update application status
      const { error: appUpdateErr } = await (supabase as any)
        .from("applications")
        .update({ status: "shortlisted", updated_at: new Date().toISOString() })
        .eq("id", applicationId);
      if (appUpdateErr) throw appUpdateErr;

      // 2. Insert into candidate_pipeline
      const { error: pipelineErr } = await (supabase as any)
        .from("candidate_pipeline")
        .upsert(
          {
            startup_id: startupId,
            job_id: app.job_id,
            candidate_id: app.applicant_id,
            stage: "shortlisted",
            match_score: 0.85, // Default baseline match score
            notes: `Applied directly with cover letter: ${app.cover_letter ? app.cover_letter.slice(0, 100) : ""}...`,
          },
          { onConflict: "startup_id,candidate_id,job_id" }
        );
      if (pipelineErr) throw pipelineErr;
    }

    revalidatePath("/dashboard/recruiting");
    return { data: { ok: true }, error: null };
  } catch (error: any) {
    console.error("processApplicationAction error:", error);
    return { data: null, error: error.message };
  }
}

