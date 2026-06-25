"use server";

import { createClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getEffectiveGeminiApiKey } from "@/lib/actions/key.actions";
import type { ActionResult } from "@/types/app.types";

function extractGithubRepoPath(url: string): { owner: string; repo: string } | null {
  try {
    const match = url.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) return null;
    const owner = match[1];
    let repo = match[2];
    if (repo.endsWith(".git")) repo = repo.slice(0, -4);
    return { owner, repo };
  } catch {
    return null;
  }
}

async function fetchRawPackageJson(owner: string, repo: string): Promise<string | null> {
  const branches = ["main", "master"];
  for (const branch of branches) {
    try {
      const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/package.json`;
      const res = await fetch(url, { headers: { "User-Agent": "StartupSync-Agent" } });
      if (res.ok) {
        return await res.text();
      }
    } catch {
      // Fallback to next branch
    }
  }
  return null;
}

export async function generateBuildFeedback(postId: string): Promise<ActionResult<{ feedback: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const { data: post } = await supabase
      .from("posts")
      .select("content, ai_tool_name, ai_use_case, ai_stack_tags, ai_repo_url")
      .eq("id", postId)
      .single();

    if (!post) return { data: null, error: "Post not found" };

    let packageJsonContent = "";
    if (post.ai_repo_url) {
      const githubInfo = extractGithubRepoPath(post.ai_repo_url);
      if (githubInfo) {
        const rawJson = await fetchRawPackageJson(githubInfo.owner, githubInfo.repo);
        if (rawJson) {
          packageJsonContent = `\n[package.json details from GitHub]:\n${rawJson.slice(0, 1500)}`;
        }
      }
    }

    const prompt = `
      You are an expert AI software architect and technical VC partner.
      Analyze this AI build shipped in public by a developer:
      Tool Name: ${post.ai_tool_name || "Unknown"}
      Use Case: ${post.ai_use_case || "Unknown"}
      Stack Tags: ${(post.ai_stack_tags || []).join(", ")}
      Project Description/Log: "${post.content}"
      ${packageJsonContent}

      Provide a technical critique of this project. Be practical and constructive:
      1. Critique the choice of technology stack. If the package.json details are provided, comment on specific dependencies (e.g. outdated libs, excessive weight, missing production utilities).
      2. Suggest 2-3 specific architectural or feature extensions (e.g. adding caching, vector database indexing, edge routing, model fallbacks).
      3. Rate the "Ship-ability" or market viability from 1 to 10.
      4. Suggest a "Fork This Stack" shell script. Provide a ready-to-run bash script block (inside a markdown code block) that bootstraps a project with the key dependencies and configuration (e.g., npx create-next-app startupsync-fork --use-npm --ts && npm install ...).

      Format the response in structured, clean markdown. Keep it concise (around 250 words).
    `;

    const userGeminiKey = await getEffectiveGeminiApiKey(user.id);
    const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      const stack = post.ai_stack_tags || [];
      const mockFeedback = `### 🛠️ Heuristic Stack Review
- **Architecture Goodness**: Utilizing \`${stack.join(", ") || "custom stack"}\` is a solid foundation for rapid validation.
- **Optimization Suggestions**: Consider adding client-side state caching (e.g., Zustand) and setting up edge middleware redirects to minimize response latencies.
- **Architectural Scaling**:
  1. Add composite database indexes on frequently queried fields.
  2. Implement request pooling to handle concurrency during traffic peaks.
  3. Integrate local/cookie-based session keys fallback.

**Market Viability rating**: 7.5/10 (Highly executable with a clear user value prop)

### 🚀 Fork This Stack Bootstrap
\`\`\`bash
# Create standard boilerplate template
npx create-next-app startupsync-fork --use-npm --typescript --tailwind --eslint
cd startupsync-fork
npm install @supabase/ssr @supabase/supabase-js lucide-react framer-motion zustand
\`\`\``;
      return { data: { feedback: mockFeedback }, error: null };
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return { data: { feedback: text }, error: null };
  } catch (error: any) {
    console.error("Failed to generate build feedback:", error);
    return { data: null, error: error.message || "Failed to generate feedback" };
  }
}

export async function estimateStackCost(stackTags: string[], projectContext: string): Promise<ActionResult<{ costReport: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  try {
    const prompt = `
      You are an expert cloud cost estimator and devops engineer.
      Estimate the monthly cloud hosting and third-party API costs for a startup with the following tech stack:
      Stack Tags: ${stackTags.join(", ")}
      Project context: "${projectContext}"

      Break down the estimated monthly cost for:
      - Hosting (e.g. Vercel, AWS)
      - Database & Auth (e.g. Supabase, Firebase)
      - AI API (e.g. OpenAI tokens, Gemini API)
      - Observability / DB backups (e.g. Logflare, Argus)

      Suggest a "Bootstrapped Free Tier" configuration vs a "Scaling Production" (10k MAU) configuration.
      Format the output in a clean markdown table. Keep it concise.
    `;

    const userGeminiKey = await getEffectiveGeminiApiKey(user.id);
    const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      const mockReport = `### 💰 Monthly Cloud Cost Projections

| Service Category | Bootstrapped Free Tier | Scaling Prod (10k MAU) |
| --- | --- | --- |
| **Hosting & CDN** (Vercel/Netlify) | $0.00 (Hobby Plan) | $20.00 (Pro Plan) |
| **Database & Auth** (Supabase) | $0.00 (Free Tier) | $25.00 (Pro Plan) |
| **AI LLM API** (Gemini/OpenAI) | $5.00 (Pay-as-you-go) | $120.00 (Based on usage) |
| **Telemetry & Log** (Sentry) | $0.00 (Developer) | $29.00 (Team Plan) |
| **Total Estimated** | **$5.00 / month** | **$194.00 / month** |

> **Cost Optimization Tip**: Use local edge caching and response streaming to cut LLM latency and token costs by up to 35%.`;
      return { data: { costReport: mockReport }, error: null };
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return { data: { costReport: text }, error: null };
  } catch (error: any) {
    console.error("Failed to estimate cost:", error);
    return { data: null, error: error.message || "Failed to estimate stack cost" };
  }
}
