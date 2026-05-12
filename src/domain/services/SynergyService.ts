import { Profile } from "../entities/Profile";
import { Startup } from "../entities/Startup";
import { Job } from "../entities/Job";
import { ISynergyAdapter, MatchScore } from "../ports/ISynergyAdapter";

export class SynergyService {
  constructor(private aiAdapter: ISynergyAdapter) {}

  async matchStartupsForUser(user: Profile, startups: Startup[]): Promise<MatchScore[]> {
    if (startups.length === 0) return [];
    return this.aiAdapter.calculateStartupMatches(user, startups);
  }

  async matchJobsForUser(user: Profile, jobs: Job[]): Promise<MatchScore[]> {
    if (jobs.length === 0) return [];
    return this.aiAdapter.calculateJobMatches(user, jobs);
  }
}
