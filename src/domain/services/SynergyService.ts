import { Profile } from "../entities/Profile";
import { Startup } from "../entities/Startup";
import { Job } from "../entities/Job";
import { ISynergyAdapter, MatchScore } from "../ports/ISynergyAdapter";
import { PlatformIntelligenceService } from "./PlatformIntelligenceService";

export class SynergyService {
  constructor(
    private aiAdapter: ISynergyAdapter,
    private intelligence = new PlatformIntelligenceService()
  ) {}

  async matchStartupsForUser(user: Profile, startups: Startup[]): Promise<MatchScore[]> {
    if (startups.length === 0) return [];
    try {
      const matches = await this.aiAdapter.calculateStartupMatches(user, startups);
      return this.hasUsefulMatches(matches) ? matches : this.fallbackStartupMatches(user, startups);
    } catch {
      return this.fallbackStartupMatches(user, startups);
    }
  }

  async matchJobsForUser(user: Profile, jobs: Job[]): Promise<MatchScore[]> {
    if (jobs.length === 0) return [];
    try {
      const matches = await this.aiAdapter.calculateJobMatches(user, jobs);
      return this.hasUsefulMatches(matches) ? matches : this.fallbackJobMatches(user, jobs);
    } catch {
      return this.fallbackJobMatches(user, jobs);
    }
  }

  private fallbackStartupMatches(user: Profile, startups: Startup[]): MatchScore[] {
    return this.intelligence.rankStartupMatches(user, startups);
  }

  private fallbackJobMatches(user: Profile, jobs: Job[]): MatchScore[] {
    return this.intelligence.rankJobMatches(user, jobs);
  }

  private hasUsefulMatches(matches: MatchScore[]): boolean {
    return matches.length > 0 && matches.some((match) => match.score !== 0.5 || match.reasons.length > 0);
  }
}
