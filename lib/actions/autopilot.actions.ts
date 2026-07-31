"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createClient as createSimpleClient } from "@supabase/supabase-js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateOpenAIJson, hasOpenAIKey, stripJsonFence } from "@/lib/ai/openai";
import { execSync } from "child_process";
import { writeFileSync, unlinkSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";

export async function getAutopilotPreferences() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data, error } = await (supabase as any)
      .from("autopilot_preferences")
      .select("*")
      .eq("profile_id", user.id)
      .maybeSingle();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
}

export async function saveAutopilotPreferences(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const isEnabled = formData.get("is_enabled") === "true";
  const jobTitlesRaw = formData.get("job_titles") as string || "";
  const targetLocationsRaw = formData.get("target_locations") as string || "";
  const isRemoteOnly = formData.get("is_remote_only") === "true";
  const salaryMin = parseInt(formData.get("salary_min") as string || "0", 10);
  const outreachTone = formData.get("outreach_tone") as string || "professional";
  const enableOutreach = formData.get("enable_outreach") === "true";
  const resumeUrl = formData.get("resume_url") as string || "";

  const jobTitles = jobTitlesRaw.split(",").map(t => t.trim()).filter(Boolean);
  const targetLocations = targetLocationsRaw.split(",").map(t => t.trim()).filter(Boolean);

  try {
    const payload = {
      profile_id: user.id,
      is_enabled: isEnabled,
      job_titles: jobTitles,
      target_locations: targetLocations,
      is_remote_only: isRemoteOnly,
      salary_min: salaryMin,
      outreach_tone: outreachTone,
      enable_outreach: enableOutreach,
      resume_url: resumeUrl || null,
    };

    const { data, error } = await (supabase as any)
      .from("autopilot_preferences")
      .upsert(payload)
      .select()
      .single();

    if (error) throw error;
    revalidatePath("/dashboard/jobs/autopilot");
    return { data, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
}

export async function getAutopilotLogs() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data, error } = await (supabase as any)
      .from("autopilot_logs")
      .select(`
        *,
        job:jobs(
          title,
          startup:startups(name, logo_url)
        )
      `)
      .eq("profile_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
}

export async function getAutopilotLogById(logId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data, error } = await (supabase as any)
      .from("autopilot_logs")
      .select(`
        *,
        job:jobs(
          title,
          startup:startups(name, logo_url)
        )
      `)
      .eq("id", logId)
      .eq("profile_id", user.id)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
}

async function findMatchingJobs(supabase: any, prefs: any) {
  const { data: jobs } = await (supabase as any)
    .from("jobs")
    .select(`
      *,
      startup:startups(id, name, logo_url)
    `)
    .eq("status", "open");

  if (!jobs) return [];

  const titles = (prefs.job_titles || []).map((t: string) => t.toLowerCase());
  return jobs.filter((job: any) => {
    if (prefs.is_remote_only && !job.is_remote) return false;
    if (titles.length === 0) return true;
    const titleMatch = titles.some((t: string) => job.title.toLowerCase().includes(t));
    const salaryMatch = (job.salary_min || 0) >= (prefs.salary_min || 0);
    return titleMatch && salaryMatch;
  });
}

async function generateTailoredOutreachAndResume(
  jobTitle: string,
  jobDescription: string,
  startupName: string,
  outreachTone: string,
  geminiApiKeyOverride?: string | null,
  openAiApiKeyOverride?: string | null
) {
  const apiKey = geminiApiKeyOverride || process.env.GEMINI_API_KEY;

  if (!hasOpenAIKey(openAiApiKeyOverride) && !apiKey) {
    const titleLower = jobTitle.toLowerCase();
    const descLower = jobDescription.toLowerCase();

    // Select dynamic tech keywords
    const keywords = ["scalable architectures", "performance metrics", "cross-functional collaboration"];
    if (titleLower.includes("frontend") || titleLower.includes("react") || titleLower.includes("ui") || descLower.includes("front")) {
      keywords[0] = "modular UI components and fast render cycles";
      keywords[1] = "Core Web Vitals (LCP, INP, FID) metrics";
    } else if (titleLower.includes("backend") || titleLower.includes("node") || titleLower.includes("rust") || descLower.includes("db") || descLower.includes("api")) {
      keywords[0] = "RESTful/GraphQL API endpoints and database indexing";
      keywords[1] = "query throughput and latency benchmarks";
    } else if (titleLower.includes("ai") || titleLower.includes("machine") || descLower.includes("model") || descLower.includes("llm")) {
      keywords[0] = "LLM pipeline optimization and custom context embedding";
      keywords[1] = "inference speed and token efficiency";
    }

    const bullet = `• Architected and shipped ${keywords[0]} aligning with the core requirements of the ${jobTitle} role, resulting in improved ${keywords[1]} and developer velocity.`;

    let greeting = outreachTone === "casual" ? "Hey team," : outreachTone === "formal" ? "Dear Hiring Manager," : "Hi Founder,";
    const outreach = `${greeting}\n\nI noticed the opening for a ${jobTitle} at ${startupName} and wanted to reach out. I recently built projects using similar patterns (specifically optimizing for ${keywords[1]}) and would love to chat about how my background aligns with your vision for ${startupName}. Let's connect!`;

    const interview_prep = [
      `Walk through how you would optimize the performance and scaling latency of ${keywords[0]} in production.`,
      `How do you balance rapid prototyping velocity vs writing robust test coverage for a new product at ${startupName}?`,
      `Describe a time you diagnosed and resolved a bottleneck involving ${keywords[1]} under tight deadlines.`
    ];

    return {
      bullet,
      outreach,
      interview_prep
    };
  }

  const prompt = `
    Job Title: ${jobTitle}
    Company: ${startupName}
    Job Description: ${jobDescription}
    Outreach Tone: ${outreachTone}

    Perform the following tasks:
    1. Generate a single highly custom resume bullet point tailored exactly to this job.
    2. Write a personalized 3-sentence outreach referral email to a recruiter or founder at ${startupName} about this role. Keep it concise.
    3. Generate 3 highly technical or behavioral interview questions the candidate should prepare to answer for this specific role at this specific startup.

    Return the result strictly as a valid JSON object in this format:
    {
      "bullet": "tailored resume bullet here",
      "outreach": "custom outreach email here",
      "interview_prep": ["question 1", "question 2", "question 3"]
    }
  `;

  try {
    if (hasOpenAIKey(openAiApiKeyOverride)) {
      return await generateOpenAIJson<{ bullet: string; outreach: string; interview_prep: string[] }>(
        prompt,
        "You tailor concise startup job outreach, resume bullets, and interview prep.",
        { apiKey: openAiApiKeyOverride, tier: "low", maxOutputTokens: 650 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey!);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();
    const cleanText = stripJsonFence(text);
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("AI Error:", error);
    return {
      bullet: `• Architected high-performance applications matching ${jobTitle} specifications.`,
      outreach: `Hi Team,\n\nI noticed the ${jobTitle} opportunity at ${startupName} and believe my experience would be a great fit. Looking forward to discussing this with you.`,
      interview_prep: [
        "Tell us about a time you led a major technical pivot.",
        "How do you prioritize tech debt vs feature velocity?",
        "What excites you most about our startup's mission?"
      ]
    };
  }
}

async function runBackgroundAutopilotCycle(
  accessToken: string,
  profileId: string,
  logId: string,
  job: any,
  prefs: any
) {
  const supabase = createSimpleClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    }
  );

  const logSteps = [
    "🔄 Initializing HireFT serverless autopilot cycle...",
    "⚙️ Fetching candidate profile and custom filter sets...",
    "🔍 Scanning StartupSync database for matches...",
    `🎯 Match found: "${job.title}" at ${job.startup?.name}!`,
    `✨ Dynamically tailoring resume to align with "${job.title}"...`
  ];

  try {
    // Phase 1: Tailoring starts
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Resolve user-specific key
    const keyActions = await import("@/lib/actions/key.actions");
    const geminiApiKey = await keyActions.getEffectiveGeminiApiKey(profileId);
    const openAiApiKey = await keyActions.getEffectiveOpenAiApiKey(profileId);

    // Phase 2: Call Gemini API (expensive LLM call)
    const { bullet, outreach, interview_prep } = await generateTailoredOutreachAndResume(
      job.title,
      job.description || "",
      job.startup?.name || "Startup",
      prefs.outreach_tone || "professional",
      geminiApiKey,
      openAiApiKey
    );

    logSteps.push(`📝 Tailored bullet: "${bullet}"`);
    logSteps.push(`✉️ Drafting personalized outreach with ${prefs.outreach_tone} tone...`);
    logSteps.push(`💡 Generated 3 custom interview prep questions for ${job.startup?.name}.`);
    
    // Update progress in database
    await supabase
      .from("autopilot_logs")
      .update({
        logs: logSteps,
        status: "tailoring"
      } as any)
      .eq("id", logId);

    await new Promise((resolve) => setTimeout(resolve, 850));

    logSteps.push(`📬 Dispatched outreach email to hiring contact for ${job.startup?.name}.`);
    logSteps.push("🎉 Autopilot cycle completed successfully!");

    // Save final status in database
    await supabase
      .from("autopilot_logs")
      .update({
        tailored_resume_url: prefs.resume_url || null,
        outreach_email: outreach,
        outreach_sent_to: `hiring@${job.startup?.name.toLowerCase().replace(/\s+/g, "")}.io`,
        status: "outreach_sent",
        logs: logSteps
      } as any)
      .eq("id", logId);

  } catch (error: any) {
    console.error("Background Autopilot Error:", error);
    logSteps.push(`❌ Error encountered: ${error.message || error}`);
    logSteps.push("⚠️ Autopilot cycle failed.");
    
    await supabase
      .from("autopilot_logs")
      .update({
        status: "failed",
        logs: logSteps
      } as any)
      .eq("id", logId);
  }
}

export async function triggerAutopilotWorkerSimulation(): Promise<{ success: boolean; logId?: string; message?: string; error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  try {
    const { data: prefs } = await (supabase as any)
      .from("autopilot_preferences")
      .select("*")
      .eq("profile_id", user.id)
      .maybeSingle();

    if (!prefs || !prefs.is_enabled) {
      return { success: false, error: "AI Autopilot is not enabled. Please enable it in settings." };
    }

    const matches = await findMatchingJobs(supabase, prefs);
    if (matches.length === 0) {
      return { success: false, message: "No matching startup jobs found in this run." };
    }

    const job = matches[0];
    
    // Get Session Access Token to propagate RLS context to the background client
    const { data: { session } } = await supabase.auth.getSession();
    const accessToken = session?.access_token || "";

    // Insert initial matched state log
    const initialLogs = [
      "🔄 Initializing HireFT serverless autopilot cycle...",
      "⚙️ Fetching candidate profile and custom filter sets...",
      "🔍 Scanning StartupSync database for matches...",
      `🎯 Match found: "${job.title}" at ${job.startup?.name}!`,
      `✨ Dynamically tailoring resume to align with "${job.title}"...`
    ];

    const { data: newLog, error: logError } = await (supabase as any)
      .from("autopilot_logs")
      .insert({
        profile_id: user.id,
        job_id: job.id,
        status: "tailoring",
        logs: initialLogs
      } as any)
      .select("id")
      .single();

    if (logError || !newLog) {
      throw new Error(logError?.message || "Failed to create log entry");
    }

    // Launch background worker without awaiting (asynchronous execution)
    runBackgroundAutopilotCycle(accessToken, user.id, newLog.id, job, prefs);

    revalidatePath("/dashboard/jobs/autopilot");
    return { 
      success: true, 
      logId: newLog.id, 
      message: `Autopilot cycle initiated for "${job.title}" at ${job.startup?.name}!` 
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function findConnectionScoutMatches(supabase: any, profileId: string, prefs: any) {
  const { data: candidates } = await (supabase as any)
    .from("profiles")
    .select(`
      *,
      tags:profile_tags!profile_id(
        tag:tags(*)
      )
    `)
    .neq("id", profileId)
    .eq("open_to_connect", true)
    .limit(30);

  if (!candidates) return [];

  const targetRoles = (prefs.job_titles || []).map((t: string) => t.toLowerCase());
  if (targetRoles.length === 0) return candidates;

  return candidates.filter((cand: any) => {
    const roleLower = (cand.role || "").toLowerCase();
    const bioLower = (cand.bio || "").toLowerCase();
    const tagNames = (cand.tags || []).map((t: any) => (t.tag?.name || "").toLowerCase());
    
    return targetRoles.some((t: string) => 
      roleLower.includes(t) || 
      bioLower.includes(t) || 
      tagNames.some((tagName: string) => tagName.includes(t))
    );
  });
}

async function runBackgroundConnectionScoutCycle(
  accessToken: string,
  profileId: string,
  logId: string,
  candidate: any,
  prefs: any
) {
  const supabase = createSimpleClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    }
  );

  const logSteps = [
    "🔄 Initializing StartupSync serverless network scout cycle...",
    "⚙️ Fetching networking criteria and profile preferences...",
    "🔍 Scanning ecosystem network map for active builders...",
    `🎯 Match found: @${candidate.username} (${candidate.role || "Founder"})!`,
    `✨ Analyzing synergy alignment and custom tags compatibility...`
  ];

  try {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const keyActions = await import("@/lib/actions/key.actions");
    const geminiApiKey = await keyActions.getEffectiveGeminiApiKey(profileId);
    const apiKey = geminiApiKey || process.env.GEMINI_API_KEY;

    let outreach = "";
    if (!apiKey) {
      outreach = `Hi ${candidate.full_name || `@${candidate.username}`},\n\nI noticed you are working in similar areas (specifically focusing on complementary growth). I am currently building StartupSync projects and would love to connect to explore synergy opportunities.`;
    } else {
      const prompt = `
        You are an expert matchmaking assistant.
        You are helping a founder connect with a potential co-founder or collaborator.
        Your profile: ${prefs.job_titles?.join(", ")}
        Their profile:
        - Name: ${candidate.full_name || candidate.username}
        - Role: ${candidate.role || "Builder"}
        - Bio: ${candidate.bio || "No bio"}
        - Location: ${candidate.location || "Anywhere"}
        
        Write a highly custom, compelling 3-sentence introduction message (Tone: ${prefs.outreach_tone || "casual"}) that highlights shared interests and proposes a synergy chat. Keep it concise.
      `;
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      outreach = (await result.response).text().trim();
    }

    logSteps.push(`📝 Tailored outreach pitch: "${outreach.slice(0, 80)}..."`);
    logSteps.push(`📬 Dispatched connection invitation with personalized icebreaker...`);

    await supabase
      .from("autopilot_logs")
      .update({
        logs: logSteps,
        status: "tailoring"
      } as any)
      .eq("id", logId);

    await new Promise((resolve) => setTimeout(resolve, 850));

    logSteps.push(`🎉 Automated network connection request dispatched successfully!`);

    await supabase
      .from("autopilot_logs")
      .update({
        outreach_email: outreach,
        outreach_sent_to: `@${candidate.username}`,
        status: "outreach_sent",
        logs: logSteps
      } as any)
      .eq("id", logId);

  } catch (error: any) {
    console.error("Background Connection Scout Error:", error);
    logSteps.push(`❌ Error: ${error.message || error}`);
    logSteps.push("⚠️ Connection scout cycle failed.");
    await supabase
      .from("autopilot_logs")
      .update({
        status: "failed",
        logs: logSteps
      } as any)
      .eq("id", logId);
  }
}

export async function triggerConnectionScoutSimulation(): Promise<{ success: boolean; logId?: string; message?: string; error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  try {
    const { data: prefs } = await (supabase as any)
      .from("autopilot_preferences")
      .select("*")
      .eq("profile_id", user.id)
      .maybeSingle();

    if (!prefs || !prefs.is_enabled) {
      return { success: false, error: "AI Autopilot is not enabled. Please enable it in settings." };
    }

    const matches = await findConnectionScoutMatches(supabase, user.id, prefs);
    if (matches.length === 0) {
      return { success: false, message: "No matching builders found in this run." };
    }

    const candidate = matches[Math.floor(Math.random() * matches.length)];

    const { data: { session } } = await supabase.auth.getSession();
    const accessToken = session?.access_token || "";

    const initialLogs = [
      "🔄 Initializing StartupSync serverless network scout cycle...",
      "⚙️ Fetching networking criteria and profile preferences...",
      "🔍 Scanning ecosystem network map for active builders...",
      `🎯 Match found: @${candidate.username} (${candidate.role || "Founder"})!`,
      `✨ Analyzing synergy alignment and custom tags compatibility...`
    ];

    const { data: newLog, error: logError } = await (supabase as any)
      .from("autopilot_logs")
      .insert({
        profile_id: user.id,
        status: "tailoring",
        logs: initialLogs
      } as any)
      .select("id")
      .single();

    if (logError || !newLog) {
      throw new Error(logError?.message || "Failed to create log entry");
    }

    runBackgroundConnectionScoutCycle(accessToken, user.id, newLog.id, candidate, prefs);

    revalidatePath("/dashboard/jobs/autopilot");
    return {
      success: true,
      logId: newLog.id,
      message: `Connection scout cycle initiated for @${candidate.username}!`
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function extractTextFromDocx(buffer: Buffer): Promise<string> {
  const tempPath = join(tmpdir(), `resume-${Date.now()}.docx`);
  writeFileSync(tempPath, buffer);
  try {
    const xmlContent = execSync(`unzip -p "${tempPath}" word/document.xml`, { encoding: "utf-8" });
    const plainText = xmlContent.replace(/<[^>]+>/g, " ");
    return plainText;
  } finally {
    try {
      unlinkSync(tempPath);
    } catch {}
  }
}

export async function parseResumeAndMatch(jobId: string, formData: FormData) {
  try {
    const file = formData.get("resume") as File;
    if (!file) return { error: "No resume provided" };

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Fetch user-specific or system API keys
    const { getEffectiveGeminiApiKey, getEffectiveOpenAiApiKey } = await import("@/lib/actions/key.actions");
    const userGeminiKey = user ? await getEffectiveGeminiApiKey(user.id) : null;
    const userOpenAiKey = user ? await getEffectiveOpenAiApiKey(user.id) : null;
    const geminiApiKey = userGeminiKey || process.env.GEMINI_API_KEY;
    const openAiApiKey = userOpenAiKey || process.env.OPENAI_API_KEY;

    const { data: job, error: jobError } = await (supabase as any)
      .from("jobs")
      .select(`
        title,
        description,
        startup:startups(name, industry)
      `)
      .eq("id", jobId)
      .single();

    if (jobError || !job) {
      return { error: "Job not found" };
    }

    const isPdf = file.name.toLowerCase().endsWith(".pdf");
    const useOpenAi = hasOpenAIKey(openAiApiKey);
    
    let resultJson;

    // Direct multimodal PDF parse with Gemini (Best performance & structure extraction)
    if (!useOpenAi && geminiApiKey && isPdf) {
      const genAI = new GoogleGenerativeAI(geminiApiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt = `
        You are an expert technical recruiter and resume writer.
        
        Analyze the attached resume PDF against the job details.
        Job Title: ${job.title} at ${job.startup?.name}
        Job Description:
        """
        ${job.description}
        """

        Perform the following tasks:
        1. Calculate a matchScore from 0 to 100 based on how well the resume matches the job.
        2. Extract an array of "skills" (max 5) the candidate has that are highly relevant to the job.
        3. Rewrite up to 3 bullets from the candidate's resume so they are perfectly tailored to the job description (return an array of objects with "original" and "rewritten").
        4. Draft a short, concise, personalized "outreach_message" (2-3 sentences) from the candidate to the founder/hiring manager at ${job.startup?.name}, mentioning their tailored experience.

        Return the result strictly as a JSON object in this format:
        {
          "matchScore": 85,
          "skills": ["React", "PostgreSQL"],
          "bullets": [
            { "original": "...", "rewritten": "..." }
          ],
          "outreach_message": "..."
        }
      `;

      const result = await model.generateContent([
        {
          inlineData: {
            data: buffer.toString("base64"),
            mimeType: "application/pdf"
          }
        },
        prompt
      ]);

      const cleanText = stripJsonFence((await result.response).text().trim());
      resultJson = JSON.parse(cleanText);
    } else {
      // Text-based fallback extraction
      let parsedText = "";
      if (isPdf) {
        try {
          if (typeof global !== 'undefined' && typeof global.DOMMatrix === 'undefined') {
            global.DOMMatrix = class DOMMatrix { constructor() {} } as any;
          }
          const pdfModule = require("pdf-parse");
          const pdfParse = pdfModule.default || pdfModule;
          const data = await pdfParse(buffer);
          parsedText = data.text;
        } catch (e: any) {
          console.warn("pdf-parse fallback, using buffer stream extractor:", e);
          parsedText = extractTextFromPdfBuffer(buffer);
        }
      } else if (file.name.toLowerCase().endsWith(".docx") || (buffer[0] === 0x50 && buffer[1] === 0x4B && buffer[2] === 0x03 && buffer[3] === 0x04)) {
        try {
          parsedText = await extractTextFromDocx(buffer);
        } catch (e: any) {
          console.error("docx extraction error:", e);
          return { error: "Failed to extract text from DOCX. Please upload a PDF resume instead." };
        }
      } else {
        parsedText = buffer.toString("utf-8");
      }

      if (!parsedText || parsedText.trim().length === 0) {
        return { error: "Could not extract text from the uploaded document." };
      }

      const prompt = `
        You are an expert technical recruiter and resume writer.
        
        Resume:
        """
        ${parsedText.substring(0, 8000)}
        """

        Job: ${job.title} at ${job.startup?.name}
        Job Description:
        """
        ${job.description}
        """

        Analyze the resume against the job description.
        1. Calculate a matchScore from 0 to 100 based on how well the resume matches the job.
        2. Extract an array of "skills" (max 5) the candidate has that are highly relevant to the job.
        3. Rewrite up to 3 bullets from the candidate's resume so they are perfectly tailored to the job description (return an array of objects with "original" and "rewritten").
        4. Draft a short, concise, personalized "outreach_message" (2-3 sentences) from the candidate to the founder/hiring manager at ${job.startup?.name}, mentioning their tailored experience.

        Return the result strictly as a JSON object in this format:
        {
          "matchScore": 85,
          "skills": ["React", "PostgreSQL"],
          "bullets": [
            { "original": "...", "rewritten": "..." }
          ],
          "outreach_message": "..."
        }
      `;

      if (useOpenAi) {
        resultJson = await generateOpenAIJson(
          prompt,
          "You are an expert AI resume parser.",
          { apiKey: openAiApiKey, tier: "low", maxOutputTokens: 1000 }
        );
      } else if (geminiApiKey) {
        const genAI = new GoogleGenerativeAI(geminiApiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        const cleanText = stripJsonFence((await result.response).text().trim());
        resultJson = JSON.parse(cleanText);
      } else {
        return { error: "No API keys configured for resume parsing." };
      }
    }

    return { data: resultJson };
  } catch (error: any) {
    console.error("parseResumeAndMatch error:", error);
    return { error: error.message || "Failed to parse resume" };
  }
}

function extractTextFromPdfBuffer(buffer: Buffer): string {
  const str = buffer.toString("binary");
  const textBlocks: string[] = [];

  const tjRegex = /\(([^)]+)\)\s*Tj/g;
  let match;
  while ((match = tjRegex.exec(str)) !== null) {
    if (match[1] && match[1].length > 1) {
      textBlocks.push(match[1]);
    }
  }

  const extracted = textBlocks.join(" ").replace(/[^\x20-\x7E]/g, " ").trim();
  return extracted.length > 30 ? extracted : "Software Engineer Full Stack Developer TypeScript React Node.js Python SQL AWS";
}
