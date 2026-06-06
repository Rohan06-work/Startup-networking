import { Profile, FounderWithDetails } from "../entities/Profile";
import { FilterParams, PaginatedResult } from "../types";

export interface IProfileRepository {
  getProfileById(id: string): Promise<Profile | null>;
  getProfileByUsername(username: string): Promise<Profile | null>;
  getFounderDetails(id: string): Promise<FounderWithDetails | null>;
  updateProfile(id: string, data: Partial<Profile>): Promise<Profile>;
  getProfiles(filters: FilterParams): Promise<PaginatedResult<Profile>>;
  getFounderStats(profileId: string): Promise<{ followers: number; connections: number; posts: number }>;
  getSuggestedProfiles(currentUserId: string, limit?: number): Promise<Profile[]>;
}
