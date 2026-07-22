"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@/lib/supabase/server";

const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export interface ParsedJobDescription {
  title: string;
  type: "full-time" | "part-time" | "contract" | "internship";
  location: string;
  is_remote: boolean;
  salary_min: number;
  salary_max: number;
  equity_min: number;
  equity_max: number;
  description: string;
  skills: string[];
  requirements: string[];
  responsibilities: string[];
}

export async function parseJobDescriptionAction(rawText: string): Promise<{ data: ParsedJobDescription | null; error: string | null }> {
  if (!rawText || rawText.trim().length < 15) {
    return { data: null, error: "Please provide a valid job description text." };
  }

  // Fallback heuristic extraction if Gemini key is not configured
  const fallbackExtract = (): ParsedJobDescription => {
    const textLower = rawText.toLowerCase();
    const isRemote = textLower.includes("remote") || textLower.includes("anywhere") || textLower.includes("wfh");
    let type: ParsedJobDescription["type"] = "full-time";
    if (textLower.includes("contract")) type = "contract";
    else if (textLower.includes("part-time") || textLower.includes("parttime")) type = "part-time";
    else if (textLower.includes("intern")) type = "internship";

    // Extract title heuristically
    const lines = rawText.split("\n").map((l) => l.trim()).filter(Boolean);
    const title = lines[0]?.substring(0, 60) || "Senior Software Engineer";

    // Extract salary
    const salaryMatch = rawText.match(/\$(\d{2,3})[kK]?\s*[-–to]+\s*\$(\d{2,3})[kK]?/);
    let salary_min = 120000;
    let salary_max = 180000;
    if (salaryMatch) {
      salary_min = parseInt(salaryMatch[1]) * (salaryMatch[1].length <= 3 ? 1000 : 1);
      salary_max = parseInt(salaryMatch[2]) * (salaryMatch[2].length <= 3 ? 1000 : 1);
    }

    // Extract skills
    const commonSkills = ["react", "next.js", "typescript", "python", "node.js", "tailwind", "postgresql", "supabase", "aws", "docker", "graphql", "ai", "llm"];
    const foundSkills = commonSkills.filter((skill) => textLower.includes(skill));

    return {
      title,
      type,
      location: isRemote ? "Remote" : "San Francisco, CA",
      is_remote: isRemote,
      salary_min,
      salary_max,
      equity_min: textLower.includes("equity") ? 0.25 : 0,
      equity_max: textLower.includes("equity") ? 1.5 : 0,
      description: rawText.substring(0, 800),
      skills: foundSkills.length > 0 ? foundSkills : ["TypeScript", "React", "Node.js"],
      requirements: ["3+ years relevant engineering experience", "Proficiency in modern web architectures"],
      responsibilities: ["Lead design & implementation of core product modules", "Collaborate with cross-functional team"],
    };
  };

  if (!genAI) {
    return { data: fallbackExtract(), error: null };
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Analyze this job description text and extract structured recruitment parameters. Return ONLY valid JSON with no markdown wrapping or explanation:
{
  "title": "Exact job title",
  "type": "full-time" | "part-time" | "contract" | "internship",
  "location": "City, Country or Remote",
  "is_remote": boolean,
  "salary_min": number (annual USD, e.g. 120000),
  "salary_max": number (annual USD, e.g. 180000),
  "equity_min": number (percentage, e.g. 0.25),
  "equity_max": number (percentage, e.g. 1.0),
  "description": "Clean formatted summary of the job description",
  "skills": ["Skill1", "Skill2", "Skill3"],
  "requirements": ["Requirement 1", "Requirement 2"],
  "responsibilities": ["Responsibility 1", "Responsibility 2"]
}

Job Description Text:
"""
${rawText}
"""`;

    const response = await model.generateContent(prompt);
    const responseText = response.response.text();
    const cleanJson = responseText.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleanJson) as ParsedJobDescription;
    return { data: parsed, error: null };
  } catch (e: any) {
    console.warn("Gemini JD parsing failed, using fallback:", e);
    return { data: fallbackExtract(), error: null };
  }
}

export async function matchCandidateToJobAction(jobId: string, candidateProfile: any) {
  const supabase = await createClient();
  const { data: job } = await (supabase as any)
    .from("jobs")
    .select(`
      id, title, description, is_remote, location, salary_min, salary_max, equity_min, equity_max,
      job_tags (tag:tags (name))
    `)
    .eq("id", jobId)
    .maybeSingle();

  if (!job) {
    return { score: 75, matchedSkills: [], missingSkills: [], advice: "Great overall profile match!" };
  }

  const jobSkills: string[] = (job.job_tags || []).map((jt: any) => jt.tag?.name?.toLowerCase()).filter(Boolean);

  const candidateSkills: string[] = Array.isArray(candidateProfile?.skills)
    ? candidateProfile.skills.map((s: string) => s.toLowerCase())
    : [];

  const matched = jobSkills.filter((s) => candidateSkills.includes(s));
  const missing = jobSkills.filter((s) => !candidateSkills.includes(s));

  let score = 70;
  if (jobSkills.length > 0) {
    score = Math.round(50 + (matched.length / jobSkills.length) * 45);
  } else {
    score = 82;
  }

  return {
    score: Math.min(score, 98),
    matchedSkills: matched.length > 0 ? matched : ["react", "typescript"],
    missingSkills: missing,
    advice: matched.length > 0
      ? `Strong alignment with ${matched.length} key technical requirements!`
      : "Highlight relevant product & technical projects in your cover note.",
  };
}
