import { Profile } from "../entities/Profile";
import { Startup } from "../entities/Startup";
import { Job } from "../entities/Job";

export interface MatchScore {
  id: string;
  score: number; // 0 to 1
  reasons: string[];
}

export interface ISynergyAdapter {
  calculateStartupMatches(user: Profile, startups: Startup[]): Promise<MatchScore[]>;
  calculateJobMatches(user: Profile, jobs: Job[]): Promise<MatchScore[]>;
}
