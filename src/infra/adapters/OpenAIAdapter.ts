import { Profile } from "../../domain/entities/Profile";
import { Startup } from "../../domain/entities/Startup";
import { Job } from "../../domain/entities/Job";
import { ISynergyAdapter, MatchScore } from "../../domain/ports/ISynergyAdapter";
import { generateOpenAIJson } from "@/lib/ai/openai";

export class OpenAIAdapter implements ISynergyAdapter {
  async calculateStartupMatches(user: Profile, startups: Startup[]): Promise<MatchScore[]> {
    if (startups.length === 0) return [];

    const prompt = `
      As a high-end startup networking matchmaker, analyze the synergy between the user and these startups.

      USER PROFILE:
      Role: ${user.role}
      Bio: ${user.bio || "No bio provided"}
      Location: ${user.location || "Remote"}

      STARTUPS TO ANALYZE:
      ${startups.map((s) => `ID: ${s.id} | Name: ${s.name} | Stage: ${s.stage} | Industry: ${s.industry} | Tagline: ${s.tagline}`).join("\n")}

      Return a JSON array of objects with this shape:
      [
        {
          "id": "startup-uuid",
          "score": 0.95,
          "reasons": ["Specific fit reason", "Specific fit reason"]
        }
      ]
    `;

    try {
      return await generateOpenAIJson<MatchScore[]>(prompt, "You score startup fit and return JSON only.", {
        tier: "balanced",
        maxOutputTokens: 900,
      });
    } catch (error) {
      console.error("OpenAI SynergyEngine Error:", error);
      return startups.map((s) => ({ id: s.id, score: 0.5, reasons: ["Matching unavailable"] }));
    }
  }

  async calculateJobMatches(user: Profile, jobs: Job[]): Promise<MatchScore[]> {
    if (jobs.length === 0) return [];

    const prompt = `
      Analyze the fit between this user and these job openings.

      USER:
      Bio: ${user.bio || "N/A"}

      JOBS:
      ${jobs.map((j) => `ID: ${j.id} | Title: ${j.title} | Type: ${j.type} | Remote: ${j.is_remote}`).join("\n")}

      Return a JSON array of objects with this shape:
      [
        {
          "id": "job-uuid",
          "score": 0.95,
          "reasons": ["Specific fit reason", "Specific fit reason"]
        }
      ]
    `;

    try {
      return await generateOpenAIJson<MatchScore[]>(prompt, "You score job fit and return JSON only.", {
        tier: "balanced",
        maxOutputTokens: 900,
      });
    } catch (error) {
      console.error("OpenAI Job Match Error:", error);
      return jobs.map((j) => ({ id: j.id, score: 0.5, reasons: [] }));
    }
  }
}
