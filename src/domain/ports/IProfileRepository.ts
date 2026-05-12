import { Profile, FounderWithDetails } from "../entities/Profile";

export interface IProfileRepository {
  getProfileById(id: string): Promise<Profile | null>;
  getProfileByUsername(username: string): Promise<Profile | null>;
  getFounderDetails(id: string): Promise<FounderWithDetails | null>;
  updateProfile(id: string, data: Partial<Profile>): Promise<Profile>;
}
