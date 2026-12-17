/**
 * GeminiPitchSynthesizer.ts
 * Server-side AI outreach synthesizer for founders pitching top candidates.
 * Generates bespoke, high-signal 150-word pitches referencing candidate GitHub work,
 * tech stack synergy, and specific equity/role terms.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { getEffectiveGeminiApiKey } from "@/lib/actions/key.actions";

export interface CandidatePitchInput {
  candidateName: string;
  candidateHeadline?: string;
  candidateTopSkills: string[];
  candidateProjects?: Array<{
    title: string;
    description: string;
    stack?: string[];
  }>;
  candidateTrustScore?: number;
  startupName: string;
  startupVision: string;
  roleTitle: string;
  roleRequirements: string[];
  equityOffer: string; // e.g. "0.5% – 1.5%"
  salaryOffer?: string; // e.g. "$140k – $170k"
  founderName?: string;
}

export interface GeneratedPitchResult {
  subject: string;
  pitchBody: string;
  wordCount: number;
  referencedHooks: string[];
  isAiGenerated: boolean;
}

export class GeminiPitchSynthesizer {
  public static async generatePitch(input: CandidatePitchInput): Promise<GeneratedPitchResult> {
    const apiKey = await getEffectiveGeminiApiKey();

    const referencedProjects = input.candidateProjects?.map(p => `${p.title} (${p.description})`).join("; ") || "Verified GitHub builds";
    const primarySkills = input.candidateTopSkills.slice(0, 4).join(", ") || "Fullstack engineering";

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `You are an elite Silicon Valley tech founder (${input.founderName || "Founder"}) reaching out to an exceptional senior engineer/builder.
Draft a concise, compelling, high-signal founder-to-engineer direct outreach message.
Rules:
1. Max 140 to 160 words total.
2. Directly reference their actual technical builds: "${referencedProjects}" and skill synergy in "${primarySkills}".
3. Pitch the startup vision: "${input.startupVision}".
4. State the explicit role ("${input.roleTitle}") and compensation upside ("${input.equityOffer} equity + ${input.salaryOffer || 'market competitive salary'}").
5. Professional, punchy, zero fluff, zero recruiter speak, authentic builder-to-builder tone.
6. Provide a clean JSON output with keys: "subject" (compelling email/DM title) and "pitchBody" (the message).`;

        const response = await model.generateContent({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.4,
          },
        });

        const text = response.response.text();
        const parsed = JSON.parse(text);

        const wordCount = parsed.pitchBody.trim().split(/\s+/).length;
        return {
          subject: parsed.subject || `Building ${input.startupName} • Founding ${input.roleTitle}`,
          pitchBody: parsed.pitchBody,
          wordCount,
          referencedHooks: [primarySkills, input.equityOffer],
          isAiGenerated: true,
        };
      } catch (err) {
        console.warn("GeminiPitchSynthesizer fallback due to error:", err);
      }
    }

    // High-Signal Algorithmic Fallback (150 words)
    const fallbackBody = `Hey ${input.candidateName},

I came across your work on ${input.candidateProjects?.[0]?.title || "high-velocity repos"} and was genuinely impressed by your implementation using ${primarySkills}. Builders with your execution speed and clean architectural instincts are exceptionally rare.

At ${input.startupName}, we are executing on ${input.startupVision}. We are looking for our founding ${input.roleTitle} to spearhead the core runtime architecture, scale the platform, and define our technical bar from day zero.

We offer ${input.equityOffer} equity with ${input.salaryOffer || "top-tier cash compensation"}, guaranteed runway (>18 months), and full technical autonomy without red tape.

Would love to hop on a quick 15-minute sync this week to share the product roadmap and see if there is mutual conviction.

Best,
${input.founderName || "Founding Team"} @ ${input.startupName}`;

    return {
      subject: `Founding ${input.roleTitle} @ ${input.startupName} • High Conviction Fit`,
      pitchBody: fallbackBody,
      wordCount: fallbackBody.trim().split(/\s+/).length,
      referencedHooks: [primarySkills, input.equityOffer],
      isAiGenerated: false,
    };
  }
}
