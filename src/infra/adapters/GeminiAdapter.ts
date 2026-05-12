import { GoogleGenerativeAI } from "@google/generative-ai";
import { Profile } from "../../domain/entities/Profile";
import { Startup } from "../../domain/entities/Startup";
import { Job } from "../../domain/entities/Job";
import { ISynergyAdapter, MatchScore } from "../../domain/ports/ISynergyAdapter";

export class GeminiAdapter implements ISynergyAdapter {
  private genAI: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async calculateStartupMatches(user: Profile, startups: Startup[]): Promise<MatchScore[]> {
    if (startups.length === 0) return [];

    const model = this.genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });
    
    const prompt = `
      As a high-end startup networking matchmaker, analyze the synergy between the user and these startups.
      
      USER PROFILE:
      Role: ${user.role}
      Bio: ${user.bio || "No bio provided"}
      Location: ${user.location || "Remote"}
      
      STARTUPS TO ANALYZE:
      ${startups.map(s => `ID: ${s.id} | Name: ${s.name} | Stage: ${s.stage} | Industry: ${s.industry} | Tagline: ${s.tagline}`).join('\n')}
      
      CRITERIA:
      1. Role Alignment: Does the user's role match the startup's needs?
      2. Industry Fit: Does the user have relevant background?
      3. Stage Preference: Is the user suited for this stage?
      
      OUTPUT FORMAT (JSON ONLY):
      [
        {
          "id": "startup-uuid",
          "score": 0.95,
          "reasons": ["Expertise in AI aligns with their core product", "Early stage fits founder's background"]
        }
      ]
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return JSON.parse(response.text());
    } catch (error) {
      console.error("SynergyEngine Error:", error);
      return startups.map(s => ({ id: s.id, score: 0.5, reasons: ["Matching unavailable"] }));
    }
  }

  async calculateJobMatches(user: Profile, jobs: Job[]): Promise<MatchScore[]> {
    if (jobs.length === 0) return [];
    
    const model = this.genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
      Analyze the fit between this user and these job openings.
      
      USER:
      Bio: ${user.bio || "N/A"}
      
      JOBS:
      ${jobs.map(j => `ID: ${j.id} | Title: ${j.title} | Type: ${j.type} | Remote: ${j.is_remote}`).join('\n')}
      
      OUTPUT FORMAT: JSON array of {id, score, reasons}.
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return JSON.parse(response.text());
    } catch (error) {
      return jobs.map(j => ({ id: j.id, score: 0.5, reasons: [] }));
    }
  }
}
