import { Launch, LaunchWithDetails } from "../entities/Launch";
import { Milestone } from "../entities/Milestone";

export interface ILaunchRepository {
  getLaunches(date?: string): Promise<LaunchWithDetails[]>;
  getLaunchById(id: string, currentUserId?: string): Promise<LaunchWithDetails | null>;
  createLaunch(data: Partial<Launch>): Promise<Launch>;
  upvoteLaunch(launchId: string, profileId: string): Promise<void>;
  unvoteLaunch(launchId: string, profileId: string): Promise<void>;
  
  getMilestones(startupId: string): Promise<Milestone[]>;
  createMilestone(data: Partial<Milestone>): Promise<Milestone>;
}
